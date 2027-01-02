// ------------------------------------------
// 画面とCanvasを取得する
// ------------------------------------------
// ホーム画面の背景用Canvas
const homeCanvas = document.getElementById("space");
const homeCtx = homeCanvas ? homeCanvas.getContext("2d") : null;

// 勉強中の宇宙を描くCanvas
const universeCanvas = document.getElementById("universeCanvas");
const universeCtx = universeCanvas ? universeCanvas.getContext("2d") : null;

//==============
//惑星の拡大表示
//==============
//惑星の拡大表示ポップアップ
const planetDetailPopup = document.getElementById("planetDetailPopup");
//拡大した惑星を描く
const planetDetailCanvas = document.getElementById("planetDetailCanvas");
const planetDetailCtx = planetDetailCanvas ? planetDetailCanvas.getContext("2d") : null;
//拡大表示を閉じる
const closePlanetDetailButton = document.getElementById("closePlanetDetailButton");

// 画面切り替えに使うHTML要素
const homeScreen = document.querySelector(".home-screen");
const studyScreen = document.getElementById("studyScreen");
const studyButton = document.getElementById("studyButton");
const myUniverseButton = document.getElementById("universeButton");

// Study選択ポップアップ
const studyMenuPopup = document.getElementById("studyMenuPopup");
const newButton = document.getElementById("newButton");
const continueButton = document.getElementById("continueButton");
const studyMenuCancelButton = document.getElementById("studyMenuCancelButton");

// タイマー表示と操作ボタン
const timerDisplay = document.getElementById("timer");
const startButton = document.getElementById("startButton");
const pauseButton = document.getElementById("pauseButton");
const stopButton = document.getElementById("stopButton");

// 終了確認ポップアップ
const confirmPopup = document.getElementById("confirmPopup");
const saveEndButton = document.getElementById("saveEndButton");
const noSaveButton = document.getElementById("noSaveButton");
const cancelButton = document.getElementById("cancelButton");

//計測完了ポップアップ
const completionPopup = document.getElementById("completionPopup");
const completionHomeButton = document.getElementById("completionHomeButton");
const completionViewButton = document.getElementById("completionViewButton");
let completedUniverse = null;

// 教科選択に使うHTML要素
const subjectButton = document.getElementById("subjectButton");
const randomButton = document.getElementById("randomButton");
const subjectPopup = document.getElementById("subjectPopup");
const subjectCancelButton = document.getElementById("subjectCancelButton");
const subjectOptions = document.querySelectorAll(".subject-option");

// ===================================
// 開発者テストモード
// ===================================
// テスト専用の宇宙名
const TEST_UNIVERSE_NAME = "STELLARIA_TEST";
// テスト時に経過させる時間（11時間）
const TEST_ELAPSED_TIME = 11 * 60 * 60 * 1000;
//テストモードか判定
let isTestMode = false;
//テストモードの開始
function activateTestMode() {
    isTestMode = true;
    //11時間経過状態
    elapsedTime = TEST_ELAPSED_TIME;
    selectedMode = "random";
    selectedSubject = "";
    subjectTimes = {};
    resetUniverse();
    updateUniverseGrowth(elapsedTime);
    displayTime(elapsedTime);
    drawUniverse();

    //ランダムボタンを選択状態に
    if(randomButton) {randomButton.classList.add("active");}
}

// ------------------------------------------
// アプリの設定値
// ------------------------------------------
// 勉強時間の上限：12時間（ミリ秒）
const MAX_STUDY_TIME = 12 * 60 * 60 * 1000;

// 星：勉強時間2分ごとに1個
const STAR_INTERVAL = 2 * 60 * 1000;

// 惑星：勉強時間90分ごとに1個
const PLANET_INTERVAL = 90 * 60 * 1000;

// 星雲：星が60個増えるごとに1個
const NEBULA_STAR_INTERVAL = 60;

// 流れ星：勉強時間1時間ごとに20%の確率
const SHOOTING_STAR_INTERVAL = 60 * 60 * 1000;
const SHOOTING_STAR_CHANCE = 0.20;

// 惑星の色（教科別モードで使用）
const SUBJECT_COLORS = {
  "国語": "#E88B9C",
  "数学": "#78A9FF",
  "英語": "#A98BFF",
  "理科": "#65D6C3",
  "社会": "#E8B66D",
  "その他": "#C5C9D8"
};

// ------------------------------------------
// アプリの設定
// ------------------------------------------
// 設定を保存キー
const APP_SETTINGS_KEY = "studyEarthTimerSettings";

// 保存済み設定を読み込む
function loadAppSettings() {
  try {
    return {bgm: true,animation: true,vibration: true,
      ...JSON.parse(localStorage.getItem(APP_SETTINGS_KEY) || "{}")
    };
  } catch (error) {return {bgm: true,animation: true,vibration: true};}
}

// 現在の設定
let appSettings = loadAppSettings();

// 設定が変更されたら保存する
function saveAppSettings() {
  localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify(appSettings));
}

// ------------------------------------------
// タイマーと勉強記録のデータ
// ------------------------------------------
// 一時停止中も含めた、これまでの勉強時間
let elapsedTime = 0
// 現在の計測を開始した時刻
let startTime = 0;
// タイマーが動いているかどうか
let isRunning = false;
// タイマー表示を更新する処理のID
let timerInterval = null;
// 教科ごとの勉強時間
let subjectTimes = {};
// 現在選択しているモードと教科
let selectedMode = "";
let selectedSubject = "";
// 現在選択している教科の計測開始時刻
let subjectStartTime = 0;
const STUDY_DRAFT_KEY = "studyDraft";
let lastDraftSaveAt = 0;
//12時間の計測完了処理を二重に実行しないように
let isCompletionHandled = false;

// ------------------------------------------
// 宇宙に生成したオブジェクトを保存する配列
// ------------------------------------------
// 星の情報を保存する配列
let universeStars = [];

// 惑星の情報を保存する配列
let universePlanets = [];

// 惑星の表面模様を一度だけ生成して保存する
const planetTextureCache = new Map();

//ガス惑星用
const gasCloudOverlay = new Image();
gasCloudOverlay.src = "images/planets/gas/gas-cloud-overlay.png";
//画像読み込み
gasCloudOverlay.onload = () => {console.log("ガス画像読み込み成功");};
gasCloudOverlay.onerror = () => {console.error("ガス画像読み込み失敗");};

//氷惑星用
const iceOverlay = new Image();
iceOverlay.src = "images/planets/ice/iceoverlay.png";
//画像読み込み
iceOverlay.onload = () => {console.log("氷画像読み込み成功");};
iceOverlay.onerror = () => {console.log("氷画像読み込み失敗");};

//岩石惑星用
const rockOverlay = new Image();
rockOverlay.src = "images/planets/rock/rockoverlay.png";
//画像読み込み
rockOverlay.onload = () => {console.log("岩石画像読み込み成功");};
rockOverlay.onerror = () => {console.log("岩石画像読み込み失敗");};

// 星雲の情報を保存する配列
let universeNebulae = [];

// 流れ星の情報を保存する配列
let universeShootingStars = [];

// 最後に生成済みの数を記録する
let generatedStarCount = 0;
let generatedPlanetCount = 0;
let checkedShootingStarHours = 0;

// 勉強中の宇宙の背景色
let universeBackgroundAlpha = 0;

// ---------------
// 共通関数
// ---------------
// 指定した範囲からランダムな数を返す
function randomBetween(min, max) {return Math.random() * (max - min) + min;}

// ランダムな配列要素を1つ返す
function randomItem(items) {return items[Math.floor(Math.random() * items.length)];}

// --------------
// ホーム画面の星空
// --------------
// ホーム画面に表示する星
let homeStars = [];

// ホーム画面に流れる流れ星
let homeShootingStars = [];
let homeShootingStarInterval = null;

// ホーム画面のアニメーションID
let homeAnimationId = null;

// ホーム画面が表示中かどうか
let isHomeVisible = true;

// ホーム画面の星を作る
function createHomeStars() {
  if (!homeCanvas) return;
  homeStars = [];
  // ホーム画面には背景用の星を100個配置する
  for (let i = 0; i < 100; i++) {
    homeStars.push({
      x: Math.random() * homeCanvas.width,
      y: Math.random() * homeCanvas.height,
      size: randomBetween(0.4, 2.2),
      alpha: randomBetween(0.3, 1),
      speed: randomBetween(0.002, 0.012),
      direction: Math.random() < 0.5 ? 1 : -1,
      color: randomItem(["#FFFFFF", "#A9C9FF", "#668CFF", "#B69AFF"])
    });
  }
}

// ホーム画面用のCanvasサイズを調整する
function resizeHomeCanvas() {
  if (!homeCanvas) return;
  homeCanvas.width = window.innerWidth;
  homeCanvas.height = window.innerHeight;
  createHomeStars();
}

// ホーム画面に流れ星を追加する
function createHomeShootingStar() {
  if (!homeCanvas) return;
  homeShootingStars.push({
    x: Math.random() * homeCanvas.width,
    y: Math.random() * homeCanvas.height * 0.5,
    speed: randomBetween(4, 8),
    length: randomBetween(30, 80),
    alpha: 1
  });
}

// ホーム画面の星空を描く
function drawHomeSpace() {
  if (!homeCtx || !isHomeVisible) return;
  homeCtx.clearRect(0, 0, homeCanvas.width, homeCanvas.height);

  // 星を点滅させながら描く
  homeStars.forEach(star => {
    star.alpha += star.speed * star.direction;

    if (star.alpha >= 1) {
      star.alpha = 1;
      star.direction = -1;
    }

    if (star.alpha <= 0.2) {
      star.alpha = 0.2;
      star.direction = 1;
    }

    homeCtx.globalAlpha = star.alpha;
    homeCtx.fillStyle = star.color;
    homeCtx.shadowBlur = 10;
    homeCtx.shadowColor = star.color;
    homeCtx.beginPath();
    homeCtx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    homeCtx.fill();
  });

  // 流れ星を描く
  homeShootingStars.forEach((star, index) => {
    const oldX = star.x;
    const oldY = star.y;

    star.x += star.speed;
    star.y += star.speed * 0.5;
    star.alpha -= 0.012;

    homeCtx.globalAlpha = Math.max(star.alpha, 0);
    homeCtx.strokeStyle = "#C9D8FF";
    homeCtx.lineWidth = 2;
    homeCtx.shadowBlur = 12;
    homeCtx.shadowColor = "#A9C9FF";
    homeCtx.beginPath();
    homeCtx.moveTo(oldX, oldY);
    homeCtx.lineTo(star.x - star.length, star.y - star.length * 0.5);
    homeCtx.stroke();

    if (star.alpha <= 0) {
      homeShootingStars.splice(index, 1);
    }
  });

  // 描画設定を初期状態に戻す
  homeCtx.globalAlpha = 1;
  homeCtx.shadowBlur = 0;

  //アニメーションがONの場合に次の描画を予約する
  if (appSettings.animation) {homeAnimationId = requestAnimationFrame(drawHomeSpace);}
   else {homeAnimationId = null};
}

// ホーム画面の星空を開始する
function startHomeSpace() {
  if (!homeCanvas) return;
  isHomeVisible = true;
  homeCanvas.style.display = "block";

  if (homeAnimationId !== null) {cancelAnimationFrame(homeAnimationId);}

  if (appSettings.animation) {
    homeShootingStarInterval = setInterval(() => {
      if (isHomeVisible && Math.random() < 0.75) {
        createHomeShootingStar();
      }
    }, 700);

    // 最初の流れ星
    setTimeout(() => {
      if (isHomeVisible && appSettings.animation) {
        createHomeShootingStar();
      }
    }, 1200);
  }

  drawHomeSpace();
}

// ホーム画面の星空を停止する
function stopHomeSpace() {
  isHomeVisible = false;
  if (homeShootingStarInterval !== null) {
    clearInterval(homeShootingStarInterval);
    homeShootingStarInterval= null;
  }
  if (homeAnimationId !== null) {
    cancelAnimationFrame(homeAnimationId);
    homeAnimationId = null;
  }
  if (homeCanvas) {
    homeCanvas.style.display = "none";
  }
}

// ----------------------
// 勉強中の宇宙を作る・描く
// ----------------------
// 勉強用Canvasのサイズを調整する
function resizeUniverseCanvas() {
  if (!universeCanvas) return;
  // Canvasの実際の描画サイズを表示領域に合わせる
  const rect = universeCanvas.getBoundingClientRect();
  const width = Math.max(1, Math.floor(rect.width));
  const height = Math.max(1, Math.floor(rect.height));

  // サイズが変わったときだけ再設定する
  if (universeCanvas.width !== width || universeCanvas.height !== height) {
    universeCanvas.width = width;
    universeCanvas.height = height;
    drawUniverse();
  }
}

// 星を1個生成する
function createUniverseStar() {
  if (!universeCanvas) return;universeStars.push({
    // 宇宙の固定範囲内にランダムに配置する
    x: Math.random() * universeCanvas.width,
    y: Math.random() * universeCanvas.height,

    // 星の大きさをランダムにする
    size: randomBetween(0.5, 2.1),

    // 星の色をランダムにする
    color: randomItem(["#FFFFFF", "#B9D7FF", "#829BFF", "#C5A5FF", "#8CE7E5"]),

    // 点滅の状態
    alpha: randomBetween(0.35, 1),
    direction: Math.random() < 0.5 ? 1 : -1,
    twinkleSpeed: randomBetween(0.002, 0.012)
  });
}

//惑星を1個生成する
function createUniversePlanet() {
    if (!universeCanvas)return;
    //教科別モード、ランダムモードの色
    const planetColor = selectedMode === "subject" && selectedSubject
     ? SUBJECT_COLORS[selectedSubject] || "#c5c9d8"
     :randomItem(Object.values(SUBJECT_COLORS));
    //惑星が増えるほど外側の軌道に配置
    const orbitScale = generatedPlanetCount === 0
        ? 0 : 0.20 + (generatedPlanetCount - 1) * 0.075;

    universePlanets.push({
        //惑星の現在位置
        x: universeCanvas.width / 2,
        y:universeCanvas.height / 2,

        //惑星の大きさ
        radius: randomBetween(7,15),
        
        //惑星の色
        color: planetColor,

        //惑星の種類をランダムにする
        type: randomItem(["gas","rocky","ice"]),

        //表面模様を識別するための番号
        textureSeed: Math.floor(Math.random() * 1000000000),
        
        //軌道の大きさ
        orbitScale: orbitScale,
        
        //公転を始める角度
        orbitAngle: Math.random() * Math.PI * 2,
        
        //公転の速さ
        orbitSpeed: randomBetween(0.000015,0.00003),
        
        //公転開始時刻
        orbitStartTime: Date.now(),
        
        //惑星の装飾は独立して抽選する
        sparkle:Math.random() < 0.40,
        rings: Math.random() < 0.15,
        marble: Math.random() < 0.20,
        
        //マーブル模様の向きをランダムにする
        marbleAngle: Math.random() * Math.PI * 2
    });
}

// 星雲を1個生成する
function createUniverseNebula() {
  if (!universeCanvas) return;
  universeNebulae.push({
    x: Math.random() * universeCanvas.width,
    y: Math.random() * universeCanvas.height,
    radius: randomBetween(35, 75),
    color: randomItem([
      "rgba(132, 83, 255, 0.18)",
      "rgba(54, 142, 255, 0.18)",
      "rgba(54, 220, 205, 0.15)",
      "rgba(232, 105, 176, 0.15)"
    ])
  });
}

// 流れ星を1個生成する
function createUniverseShootingStar() {
  if (!universeCanvas) return;
  universeShootingStars.push({
    x: Math.random() * universeCanvas.width,
    y: Math.random() * universeCanvas.height * 0.5,
    speed: randomBetween(4, 7),
    length: randomBetween(30, 65),
    alpha: 1
  });
}

// 勉強時間に応じて必要な数の星・惑星を生成する
function updateUniverseGrowth(totalStudyTime) {
  // 星の生成数を計算する
  const targetStarCount = Math.floor(totalStudyTime / STAR_INTERVAL);
  // まだ生成していない星だけを追加する
  while (generatedStarCount < targetStarCount) {
    createUniverseStar();
    generatedStarCount++;

    // 星が60個増えるごとに星雲を1個生成する
    if (generatedStarCount % NEBULA_STAR_INTERVAL === 0) {
      createUniverseNebula();
    }
  }

  // 惑星の生成数を計算する
  const targetPlanetCount = Math.floor(totalStudyTime / PLANET_INTERVAL);

  // まだ生成していない惑星だけを追加する
  while (generatedPlanetCount < targetPlanetCount) {
    createUniversePlanet();
    generatedPlanetCount++;
  }

  // 1時間ごとに1回、20%の確率で流れ星を抽選する
  const targetShootingStarHours = Math.floor(
    totalStudyTime / SHOOTING_STAR_INTERVAL
  );

  while (checkedShootingStarHours < targetShootingStarHours) {
    checkedShootingStarHours++;

    if (Math.random() < SHOOTING_STAR_CHANCE) {
      createUniverseShootingStar();
    }
  }
  // 勉強時間が増えるにつれて宇宙の背景を少しずつ明るくする
  universeBackgroundAlpha = Math.min(totalStudyTime / MAX_STUDY_TIME, 1);
}

// ======================
// 惑星の表面模様を生成する
// ======================
function createPlanetTexture(planet) {
    // すでに模様が作られていれば再利用する
    if (planetTextureCache.has(planet.textureSeed)) {
        return planetTextureCache.get(planet.textureSeed);
    }

    // 表面模様を描くためのCanvasを作る
    const textureCanvas = document.createElement("canvas");
    textureCanvas.width = 512;
    textureCanvas.height = 256;

    const textureCtx = textureCanvas.getContext("2d");

    // 惑星ごとに異なる乱数を使う
    let seed = planet.textureSeed;

    function seededRandom() {
        seed = (seed * 9301 + 49297) % 233280;
        return seed / 233280;
    }

    // 惑星の基本色を塗る
    textureCtx.fillStyle = planet.color;
    textureCtx.fillRect(0, 0, 512, 256);

    // 作った模様を保存する
    planetTextureCache.set(planet.textureSeed, textureCanvas);
    return textureCanvas;
}

// ======================
// リアルな惑星を描く関数
// ======================
function drawRealisticPlanet(planet,ctx = universeCtx) {
    const x = planet.x;
    const y = planet.y;
    const r = planet.radius;

    ctx.save();

    // 惑星の表面から少し外側に大気の光を描く
    ctx.shadowBlur = 12;
    ctx.shadowColor = planet.color;

    // リングがある場合は、先に惑星の後ろ側を描く
    if (planet.rings) {
        ctx.beginPath();
        ctx.ellipse(
            x, y,
            r * 1.9, r * 0.55,
            -0.25, 0, Math.PI * 2
        );

        ctx.strokeStyle = "rgba(190, 205, 255, 0.65)";
        ctx.lineWidth = 2.5;
        ctx.stroke();
    }
    // 惑星の輪郭を描く
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);

    // 球体の立体感を作るグラデーション
    const surface = ctx.createRadialGradient(
        x - r * 0.38,
        y - r * 0.42,
        r * 0.03,
        x + r * 0.15,
        y + r * 0.15,
        r * 1.2
    );

    surface.addColorStop(0, "#FFFFFF");
    surface.addColorStop(0.15, planet.color);
    surface.addColorStop(0.58, planet.color);
    surface.addColorStop(1, "#050713");

    ctx.fillStyle = surface;
    ctx.fill();

    // 惑星の表面から外にはみ出さないようにする
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.clip();

    //惑星の種類にあった表面模様
    const texture = createPlanetTexture(planet);

    //球体の内側に表面模様を描く
    ctx.globalAlpha = 0.9;
    ctx.drawImage(
        texture,
        x - r,
        y - r,
        r * 2,
        r * 2
    );
    //透明度をもとに戻す
    ctx.globalAlpha = 1;

    //ガス惑星
    if (
        planet.type === "gas" &&
        gasCloudOverlay.complete &&
        gasCloudOverlay.naturalWidth >0
    ){
      const imageSize = Math.min(gasCloudOverlay.naturalWidth,gasCloudOverlay.naturalHeight);
      //中央部分を切り取る
      const cropX = (gasCloudOverlay.naturalWidth - imageSize) / 2;
      const cropY = (gasCloudOverlay.naturalHeight - imageSize) / 2;
      ctx.globalAlpha = 0.8;
      ctx.drawImage(gasCloudOverlay,cropX,cropY,imageSize,imageSize,x - r,y - r,r * 2,r * 2);
    }

    //===============
    //氷惑星・岩石惑星
    //==============
    //氷惑星
    if (planet.type === "ice" && iceOverlay.complete && iceOverlay.naturalWidth > 0)
    {
      ctx.save();
      //惑星の円から画像がはみ出さないようにする
      ctx.beginPath();
      ctx.arc(x,y,r,0,Math.PI * 2);
      ctx.clip();

      //惑星の上に画像を重ねる
      ctx.globalAlpha = 0.8;
      ctx.drawImage(iceOverlay,planet.x - planet.radius,planet.y - planet.radius,planet.radius * 2,planet.radius * 2);     
      ctx.restore();
    }

    //岩石惑星
    if (planet.type === "rocky" && rockOverlay.complete && rockOverlay.naturalWidth > 0)
    {
      ctx.save();
      //惑星の円から画像がはみ出さないようにする
      ctx.beginPath();
      ctx.arc(x,y,r,0,Math.PI * 2);
      ctx.clip();

      ctx.globalAlpha = 0.8;
      ctx.drawImage(rockOverlay,planet.x - planet.radius,planet.y - planet.radius,planet.radius * 2,planet.radius * 2);
      ctx.restore();
    } 

    // マーブル模様がある惑星
    if (planet.marble) {
        ctx.save();       
        ctx.translate(x, y);
        ctx.rotate(planet.marbleAngle);

        for (let i = -2; i <= 2; i++) {
            ctx.beginPath();
            ctx.ellipse(
                0,
                i * r * 0.38,
                r * 1.2,
                r * 0.12,
                0,
                0,
                Math.PI * 2
            );

            ctx.strokeStyle = "rgba(255,255,255,0.22)";
            ctx.lineWidth = r * 0.12;
            ctx.stroke();
        }
        //座標をもとに戻す
        ctx.restore();
    }
    // 光が当たる側に柔らかな反射光を追加
    ctx.resetTransform();

    const light = ctx.createRadialGradient(
        x - r * 0.42,
        y - r * 0.45,
        0,
        x - r * 0.35,
        y - r * 0.35,
        r * 0.9
    );

    light.addColorStop(0, "rgba(255,255,255,0.45)");
    light.addColorStop(0.45, "rgba(255,255,255,0.12)");
    light.addColorStop(1, "rgba(255,255,255,0)");

    ctx.fillStyle = light;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);

    // 暗い側に自然な影を追加
    const shadow = ctx.createRadialGradient(
        x + r * 0.55,
        y + r * 0.35,
        0,
        x + r * 0.4,
        y + r * 0.3,
        r * 1.1
    );

    shadow.addColorStop(0, "rgba(0,0,15,0.65)");
    shadow.addColorStop(1, "rgba(0,0,15,0)");

    ctx.fillStyle = shadow;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);

    ctx.restore();

    // 惑星の輪郭に薄い大気の光を追加
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(190,220,255,0.35)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // リングの手前側を描く
    if (planet.rings) {
        ctx.save();

        ctx.beginPath();
        ctx.rect(x - r * 2, y, r * 4, r * 0.8);
        ctx.clip();

        ctx.beginPath();
        ctx.ellipse(
            x, y,
            r * 1.9, r * 0.55,
            -0.25, 0, Math.PI * 2
        );

        ctx.strokeStyle = "rgba(220,225,255,0.8)";
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.restore();
    }

    // きらめきの装飾
    if (planet.sparkle) {
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#FFFFFF";
        ctx.fillStyle = "#FFFFFF";

        ctx.beginPath();
        ctx.arc(
            x - r * 0.3,
            y - r * 0.35,
            Math.max(1, r * 0.12),
            0,
            Math.PI * 2
        );
        ctx.fill();
    }

    ctx.restore();
}

// ===================
// 勉強画面の宇宙を描画
// ===================
function drawUniverse() {
    if (!universeCtx || !universeCanvas) return;

    const ctx = universeCtx;
    const width = universeCanvas.width;
    const height = universeCanvas.height;

    // Canvas全体を消去する
    ctx.clearRect(0, 0, width, height);

    // 宇宙の背景色を描く
    ctx.fillStyle = "#03040b";
    ctx.fillRect(0, 0, width, height);

    // 勉強時間に応じて背景の光を強くする
    const glow = ctx.createRadialGradient(
        width / 2, height / 2, 0,
        width / 2, height / 2, Math.max(width, height) * 0.7
    );

    glow.addColorStop(
        0,
        `rgba(70, 75, 150, ${universeBackgroundAlpha * 0.16})`
    );
    glow.addColorStop(1, "rgba(5, 7, 17, 0)");

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // 星雲を描く
    universeNebulae.forEach(nebula => {
        const gradient = ctx.createRadialGradient(
            nebula.x, nebula.y, 0,
            nebula.x, nebula.y, nebula.radius
        );

        gradient.addColorStop(0, nebula.color);
        gradient.addColorStop(1, "rgba(0, 0, 0, 0)");

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(nebula.x, nebula.y, nebula.radius, 0, Math.PI * 2);
        ctx.fill();
    });

    // 星を点滅させながら描く
    universeStars.forEach(star => {
        star.alpha += star.twinkleSpeed * star.direction;

        if (star.alpha >= 1) {
            star.alpha = 1;
            star.direction = -1;
        }

        if (star.alpha <= 0.2) {
            star.alpha = 0.2;
            star.direction = 1;
        }

        ctx.globalAlpha = star.alpha;
        ctx.fillStyle = star.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = star.color;

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
    });

    // 星の描画設定を元に戻す
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    ctx.shadowColor = "transparent";

    // 惑星の軌道を描く
    const centerX = width / 2;
    const centerY = height / 2;
    const baseSize = Math.min(width, height);
    const orbitRotation = -0.60;

    universePlanets.forEach(planet => {
        // 最初の惑星には軌道を描かない
        if (planet.orbitScale <= 0) return;

        const orbitX = Math.min(
            baseSize * planet.orbitScale,
            width * 0.43
        );

        const orbitY = Math.min(orbitX * 0.62, height * 0.38);

        // 惑星の公転位置を計算する
        const angle =
            planet.orbitAngle +
            (Date.now() - planet.orbitStartTime) * planet.orbitSpeed;

        const localX = Math.cos(angle) * orbitX;
        const localY = Math.sin(angle) * orbitY;

        planet.x =
            centerX +
            localX * Math.cos(orbitRotation) -
            localY * Math.sin(orbitRotation);

        planet.y =
            centerY +
            localX * Math.sin(orbitRotation) +
            localY * Math.cos(orbitRotation);

        // 楕円の軌道を描く
        ctx.beginPath();
        ctx.ellipse(
            centerX,
            centerY,
            orbitX,
            orbitY,
            orbitRotation,
            0,
            Math.PI * 2
        );

        ctx.strokeStyle = "rgba(170, 190, 255, 0.28)";
        ctx.lineWidth = 1.3;
        ctx.shadowBlur = 8;
        ctx.shadowColor = "rgba(140, 160, 255, 0.40)";
        ctx.stroke();
    });

    // 軌道の光をリセットする
    ctx.shadowBlur = 0;
    ctx.shadowColor = "transparent";

    // 惑星を描く
    universePlanets.forEach(planet => {
        drawRealisticPlanet(planet, ctx);
    });

    // 流れ星を動かしながら描く
    universeShootingStars.forEach((star, index) => {
        const oldX = star.x;
        const oldY = star.y;

        star.x += star.speed;
        star.y += star.speed * 0.5;
        star.alpha -= 0.012;

        ctx.globalAlpha = Math.max(star.alpha, 0);
        ctx.strokeStyle = "#D8E5FF";
        ctx.lineWidth = 2;
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#A9C9FF";

        ctx.beginPath();
        ctx.moveTo(oldX, oldY);
        ctx.lineTo(
            star.x - star.length,
            star.y - star.length * 0.5
        );
        ctx.stroke();

        // 消えた流れ星を配列から削除する
        if (star.alpha <= 0) {
            universeShootingStars.splice(index, 1);
        }
    });

    // 描画設定を初期状態に戻す
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    ctx.shadowColor = "transparent";
}

// ============================
// 惑星をクリックして拡大表示する
// ============================
// 拡大表示する惑星を描く
function showPlanetDetail(planet) {
    if (!planetDetailPopup || !planetDetailCtx) return;

    const ctx = planetDetailCtx;
    const width = planetDetailCanvas.width;
    const height = planetDetailCanvas.height;

    // 背景を宇宙らしい暗い色にする
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#03040b";
    ctx.fillRect(0, 0, width, height);

    // 背景に小さな星を散らす
    for (let i = 0; i < 70; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;

        ctx.fillStyle = "rgba(220, 230, 255, 0.65)";
        ctx.beginPath();
        ctx.arc(x, y, Math.random() * 1.2 + 0.3, 0, Math.PI * 2);
        ctx.fill();
    }
    // 拡大表示用に惑星の位置と大きさを変更する
    const enlargedPlanet = {
        ...planet,
        x: width / 2,
        y: height / 2,
        radius: 105
    };
    // 既存のリアルな惑星描画関数を使って描く
    drawRealisticPlanet(enlargedPlanet, ctx);

    // ポップアップを表示する
    planetDetailPopup.style.display = "flex";
}

// 宇宙画面でクリックされた場所を調べる
const universeDisplay = document.querySelector(".universe-display");

if (universeDisplay && universeCanvas) {
    universeDisplay.addEventListener("click", (event) => {
        // Canvas上のクリック位置を取得する
        const rect = universeCanvas.getBoundingClientRect();

        // CSS上の大きさとCanvas内部の大きさの差を補正する
        const scaleX = universeCanvas.width / rect.width;
        const scaleY = universeCanvas.height / rect.height;

        const clickX = (event.clientX - rect.left) * scaleX;
        const clickY = (event.clientY - rect.top) * scaleY;

        // クリック位置に惑星があるか調べる
        const clickedPlanet = [...universePlanets].reverse().find(planet => {
            const distance = Math.hypot(
                clickX - planet.x,
                clickY - planet.y
            );

            // 小さな惑星も押しやすいように判定範囲を広げる
            const hitRadius = Math.max(planet.radius * 1.8, 20);

            return distance <= hitRadius;
        });

        // 惑星が見つかったら拡大表示する
        if (clickedPlanet) {
            showPlanetDetail(clickedPlanet);
        }
    });
}

// 戻るボタンで拡大表示を閉じる
if (closePlanetDetailButton && planetDetailPopup) {
    closePlanetDetailButton.addEventListener("click", () => {
        planetDetailPopup.style.display = "none";
    });
}

// 保存した宇宙を描画する
function drawSavedUniverse(universe, targetCanvas = detailUniverseCanvas) {
  // 保存した宇宙データを取得
  const data = universe.universeData || {};

  // 保存時のCanvasサイズを取得
  const sourceWidth = data.canvasWidth || 650;
  const sourceHeight = data.canvasHeight || 650;

  // 元の宇宙と同じサイズの一時Canvasを作成
  const renderCanvas = document.createElement("canvas");
  renderCanvas.width = sourceWidth;
  renderCanvas.height = sourceHeight;

  const ctx = renderCanvas.getContext("2d");

  // 背景を描画
  const glowAlpha = (data.backgroundAlpha || 0) * 0.16;

  const backgroundGlow = ctx.createRadialGradient(
    sourceWidth * 0.5,
    sourceHeight * 0.5,
    0,
    sourceWidth * 0.5,
    sourceHeight * 0.5,
    Math.max(sourceWidth, sourceHeight) * 0.7
  );

  backgroundGlow.addColorStop(0, `rgba(70, 75, 150, ${glowAlpha})`);
  backgroundGlow.addColorStop(1, "rgba(5, 7, 17, 0)");

  ctx.fillStyle = backgroundGlow;
  ctx.fillRect(0, 0, sourceWidth, sourceHeight);

  // 星雲を描画
  (data.nebulae || []).forEach(nebula => {

    const gradient = ctx.createRadialGradient(
      nebula.x, nebula.y, 0,
      nebula.x, nebula.y, nebula.radius
    );

    gradient.addColorStop(0, nebula.color);
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(nebula.x, nebula.y, nebula.radius, 0, Math.PI * 2);
    ctx.fill();
  });

  // 星を描画
  (data.stars || []).forEach(star => {
    ctx.globalAlpha = star.alpha ?? 1;
    ctx.fillStyle = star.color;
    ctx.shadowBlur = 8;
    ctx.shadowColor = star.color;

    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
  });

  // 星の描画設定をリセット
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
  ctx.shadowColor = "transparent";

  // 惑星の軌道を描画
  const planets = data.planets || [];

  planets.forEach((planet, index) => {
    // 最初の惑星には軌道を描かない
    if (index === 0) return;

    // 勉強画面と同じ軌道サイズを計算
    const baseSize = Math.min(sourceWidth, sourceHeight);

    const orbitX = Math.min(
      baseSize * (0.20 + (index - 1) * 0.075),
      sourceWidth * 0.43
    );

    const orbitY = Math.min(
      orbitX * 0.62,
      sourceHeight * 0.38
    );

    // 軌道の傾き
    const orbitRotation = -0.60;

    // 画面中央を軌道の中心にする
    const centerX = sourceWidth / 2;
    const centerY = sourceHeight / 2;

    // 楕円軌道を描画
    ctx.beginPath();
    ctx.ellipse(
      centerX,centerY,
      orbitX,orbitY,
      orbitRotation,
      0,Math.PI * 2
    );

    ctx.strokeStyle = "rgba(170,190,255,0.28)";
    ctx.lineWidth = 1.3;
    ctx.shadowBlur = 8;
    ctx.shadowColor = "rgba(140,160,255,0.40)";
    ctx.stroke();
  });

  // 軌道の光をリセット
  ctx.shadowBlur = 0;
  ctx.shadowColor = "transparent";

  // 惑星をリアルに描画
  planets.forEach(planet => {
    drawRealisticPlanet(planet, ctx);
  });

  // 保存されている流れ星を描画
  (data.shootingStars || []).forEach(star => {
    ctx.globalAlpha = Math.max(star.alpha, 0);
    ctx.strokeStyle = "#D8E5FF";
    ctx.lineWidth = 2;
    ctx.shadowBlur = 12;
    ctx.shadowColor = "#A9C9FF";

    ctx.beginPath();
    ctx.moveTo(star.x, star.y);
    ctx.lineTo(
      star.x - star.length,
      star.y - star.length * 0.5
    );
    ctx.stroke();
  });

  // 描画設定をリセット
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
  ctx.shadowColor = "transparent";

  // 表示先Canvasのサイズを設定
  targetCanvas.width = 650;
  targetCanvas.height = Math.round(
    650 * sourceHeight / sourceWidth
  );

  // 元の宇宙全体を表示先に描画
  const targetCtx = targetCanvas.getContext("2d");

  targetCtx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);

  targetCtx.drawImage(
    renderCanvas,0, 0,
    targetCanvas.width,
    targetCanvas.height
  );
}

// ==================
// 保存した宇宙を動かす
// ==================
function startSavedUniverseAnimation(universe) {
    // 前のアニメーションを停止
    if (savedUniverseAnimationId !== null) {
        cancelAnimationFrame(savedUniverseAnimationId);
    }

    // 保存データをコピーする
    // 元の保存記録は変更しない
    savedAnimatedData = JSON.parse(
        JSON.stringify(universe.universeData || {})
    );

    // アニメーション用の宇宙データ
    const animatedUniverse = {
        ...universe,universeData: savedAnimatedData
    };

    // 毎フレーム実行する処理
    function animateSavedUniverse() {
        const data = savedAnimatedData;
        const now = Date.now();

        // 星を点滅させる
        (data.stars || []).forEach(star => {

            if (star.direction === undefined) {star.direction = 1;}

            if (star.twinkleSpeed === undefined) {star.twinkleSpeed = 0.004;}

            star.alpha += star.twinkleSpeed * star.direction;

            if (star.alpha >= 1) {star.alpha = 1;star.direction = -1}

            if (star.alpha <= 0.2) {star.alpha = 0.2;star.direction = 1;}
        });
        // 惑星を公転させる
        const width = data.canvasWidth || 500;
        const height = data.canvasHeight || 350;

        const centerX = width / 2;
        const centerY = height / 2;

        const baseSize = Math.min(width, height);
        const rotation = -0.60;

        (data.planets || []).forEach((planet, index) => {
            // 最初の惑星は中心に配置
            if (index === 0 || !planet.orbitScale) {
                planet.x = centerX;
                planet.y = centerY;
                return;}

            // 軌道の大きさ
            const orbitX = Math.min(baseSize * planet.orbitScale,width * 0.43);

            const orbitY = Math.min(orbitX * 0.62,height * 0.38);

            // 保存された角度と速度から現在位置を計算
            const angle =
                (planet.orbitAngle || 0) +
                (now - (planet.orbitStartTime || now)) *
                (planet.orbitSpeed || 0);

            const localX = Math.cos(angle) * orbitX;
            const localY = Math.sin(angle) * orbitY;

            planet.x =
                centerX +
                localX * Math.cos(rotation) -
                localY * Math.sin(rotation);
            planet.y =
                centerY +
                localX * Math.sin(rotation) +
                localY * Math.cos(rotation);
        });
        // 流れ星を動かす
        (data.shootingStars || []).forEach(star => {
            star.x += star.speed;
            star.y += star.speed * 0.5;
            star.alpha -= 0.012;
        });

        // 消えた流れ星を削除
        data.shootingStars = (data.shootingStars || [])
            .filter(star => star.alpha > 0);

        // 宇宙全体を描き直す
        drawSavedUniverse(animatedUniverse);

        // 次のフレームを予約
        savedUniverseAnimationId =
            requestAnimationFrame(animateSavedUniverse);
    }
    animateSavedUniverse();
}

// 保存宇宙のアニメーションを停止
function stopSavedUniverseAnimation() {
    if (savedUniverseAnimationId !== null) {
        cancelAnimationFrame(savedUniverseAnimationId);
        savedUniverseAnimationId = null;
    }
}

// =============================
// My Universeの惑星を拡大表示する
// =============================
// 選択した惑星を大きく描く
function showSavedPlanetDetail(planet) {
    if (!planetDetailPopup || !planetDetailCtx) return;

    const ctx = planetDetailCtx;
    const width = planetDetailCanvas.width;
    const height = planetDetailCanvas.height;

    // 背景を暗い宇宙色にする
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#03040b";
    ctx.fillRect(0, 0, width, height);

    // 背景に小さな星を描く
    for (let i = 0; i < 70; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;

        ctx.fillStyle = "rgba(220,230,255,0.65)";
        ctx.beginPath();
        ctx.arc(x, y, Math.random() * 1.2 + 0.3, 0, Math.PI * 2);
        ctx.fill();
    }

    // 拡大表示用の惑星データを作る
    const enlargedPlanet = {
        ...planet,
        x: width / 2,
        y: height / 2,
        radius: 105
    };

    // 既存のリアルな惑星描画関数で描く
    drawRealisticPlanet(enlargedPlanet, ctx);

    //ポップアップ要素の取得ができているか
    console.log("ポップアップ要素:",planetDetailPopup);
    console.log("拡大Canvas:",planetDetailCanvas);

    // ポップアップ表示
    planetDetailPopup.style.display = "flex";
}
// 戻るボタンでポップアップを閉じる
if (closePlanetDetailButton && planetDetailPopup) {
    closePlanetDetailButton.addEventListener("click", () => {
        planetDetailPopup.style.display = "none";
    });
}

// 宇宙の点滅アニメーションを続ける
let universeAnimationId = null;

function animateUniverse() {
  drawUniverse();
  universeAnimationId = requestAnimationFrame(animateUniverse);
}

// 勉強画面で宇宙アニメーションを開始する
function startUniverseAnimation() {
  if (!universeCanvas) return;

  resizeUniverseCanvas();

  if (universeAnimationId !== null) {
    cancelAnimationFrame(universeAnimationId);
  }
  animateUniverse();
}

// 勉強画面で宇宙アニメーションを停止する
function stopUniverseAnimation() {
  if (universeAnimationId !== null) {
    cancelAnimationFrame(universeAnimationId);
    universeAnimationId = null;
  }
}

// 宇宙のデータを初期状態に戻す
function resetUniverse() {
  universeStars = [];
  universePlanets = [];
  universeNebulae = [];
  universeShootingStars = [];

  generatedStarCount = 0;
  generatedPlanetCount = 0;
  checkedShootingStarHours = 0;
  universeBackgroundAlpha = 0;

  drawUniverse();
}

// -----------
// タイマー表示
// -----------
// ミリ秒を「時:分:秒」に変換して表示する
function displayTime(milliseconds) {
  const totalSeconds = Math.floor(milliseconds / 1000);

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const h = String(hours).padStart(2, "0");
  const m = String(minutes).padStart(2, "0");
  const s = String(seconds).padStart(2, "0");

  if (timerDisplay) {timerDisplay.textContent = `${h}:${m}:${s}`;}
}

// 現在までの勉強時間を取得する
function getCurrentStudyTime() {
  if (isRunning) {
    return Math.min(elapsedTime + (Date.now() - startTime), MAX_STUDY_TIME);
  }
  return Math.min(elapsedTime, MAX_STUDY_TIME);
}

// 教科ごとの勉強時間を記録する
function recordSubjectTime(now = Date.now()) {
  if (!isRunning || !subjectStartTime) return;

  const subject = selectedMode === "random"
    ? "ランダム"
    : selectedSubject;

  // 教科が未選択なら、その時間は教科別記録に追加しない
  if (!subject) {
    subjectStartTime = now;
    return;
  }
  // 12時間の上限を超えないように記録する
  const segmentTime = Math.max(0, now - subjectStartTime);
  const remainingTime = Math.max(0, MAX_STUDY_TIME - elapsedTime);
  const recordedTime = Math.min(segmentTime, remainingTime);

  subjectTimes[subject] = (subjectTimes[subject] || 0) + recordedTime;
  subjectStartTime = now;
}

// タイマーと宇宙を更新する
function updateTimer() {
  const now = Date.now();
  const totalTime = Math.min(
    elapsedTime + (now - startTime),
    MAX_STUDY_TIME
  );

  // 経過時間に合わせて星・惑星などを追加する
  updateUniverseGrowth(totalTime);

  // タイマーを更新する
  displayTime(totalTime);

  //10秒ごとに途中経過保存
  if (Date.now() - lastDraftSaveAt >= 10000) {
    saveStudyDraft();
  }
  //12時間に到達したら完成処理の実行
  if (totalTime >= MAX_STUDY_TIME) {completeStudy();}
}

// ===================
// 12時間の計測完了処理
// ===================
function completeStudy() {
  // すでに完了処理を実行していたら何もしない
  if (isCompletionHandled) return;

  // 二重保存を防ぐ
  isCompletionHandled = true;

  const now = Date.now();

  // 最後の教科の勉強時間を記録
  recordSubjectTime(now);

  // 12時間で固定
  elapsedTime = MAX_STUDY_TIME;

  // タイマーを停止
  isRunning = false;
  startTime = 0;
  subjectStartTime = 0;

  clearInterval(timerInterval);
  timerInterval = null;

  // 最後の宇宙の成長を反映
  updateUniverseGrowth(MAX_STUDY_TIME);

  // タイマーと宇宙を更新
  displayTime(MAX_STUDY_TIME);
  drawUniverse();

  // 完成した宇宙をMyUniverseに一度だけ保存
  saveStudyData();

  //保存された宇宙の中から今回の宇宙を取得
  const savedUniverses = getSavedUniverses();
  completedUniverse = savedUniverses[savedUniverses.length - 1] || null;

  // 勉強画面のアニメーションを停止
  stopUniverseAnimation();

  // 終了確認ポップアップを閉じる
  if (confirmPopup) {confirmPopup.style.display = "none";}

  // 計測完了ポップアップを表示
  if (completionPopup) {completionPopup.style.display = "flex";}
}

// ======================
// 計測完了後の画面切り替え
// ======================
// ホームに戻るボタン
if (completionHomeButton) {
  completionHomeButton.addEventListener("click", () => {
    // ポップアップを閉じる
    completionPopup.style.display = "none";

    // 勉強画面を閉じる
    if (studyScreen) {studyScreen.style.display = "none";}

    // ホーム画面を表示
    if (homeScreen) {homeScreen.style.display = "flex";}
    // ホーム画面の星空を再開
    startHomeSpace();
  });
}

// 作成した宇宙を見るボタン
if (completionViewButton) {
  completionViewButton.addEventListener("click", () => {
    // 完成した宇宙が取得できていない場合は終了
    if (!completedUniverse) {
      console.error("完成した宇宙を取得できませんでした。");
      return;}

    // ポップアップを閉じる
    completionPopup.style.display = "none";

    // 勉強画面を閉じる
    if (studyScreen) {studyScreen.style.display = "none";}

    // ホーム画面を閉じる
    if (homeScreen) {homeScreen.style.display = "none";}

    // MyUniverseの一覧を表示
    if (myUniverseScreen) {myUniverseScreen.style.display = "block";}

    // 保存済み宇宙の一覧を更新
    displayUniverses();

    // 今回完成した宇宙の詳細画面を直接開く
    openUniverseDetail(completedUniverse);
  });
}

// ----------------------
// 勉強データの初期化・保存
// ----------------------
// 新しい勉強を始める前にデータを初期化する
function resetStudyData() {
  //前回の途中経過の削除
  localStorage.removeItem(STUDY_DRAFT_KEY);
  //新しい勉強を始めるので完了状態リセット
  isCompletionHandled = false;

  isRunning = false;

  clearInterval(timerInterval);
  timerInterval = null;

  elapsedTime = 0;
  startTime = 0;
  subjectStartTime = 0;
  subjectTimes = {};

  selectedMode = "";
  selectedSubject = "";

  if (timerDisplay) {timerDisplay.textContent = "00:00:00";}

  const nameInput = document.getElementById("universeName");
  if (nameInput) nameInput.value = "";

  if (subjectButton) {
    subjectButton.textContent = "教科選択";
    subjectButton.classList.remove("active");
  }

  if (randomButton) {randomButton.classList.remove("active");}

  resetUniverse();
}

//現在の勉強データを途中経過として保存
function saveStudyDraft() {
    const now = Date.now();
    //現在までの勉強時間計測
    const currentElapsed = isRunning
    ? Math.min(elapsedTime + (now - startTime),MAX_STUDY_TIME)
    : elapsedTime;

    //教科別時間をコピー
    const draftSubjectTimes = {...subjectTimes};

    //計測中の教科の時間も保存
    if (isRunning && subjectStartTime) {
        const currentSubject = selectedMode === "random"
        ? "ランダム" : selectedSubject;

        if (currentSubject) {
            const segmentTime = now - subjectStartTime;
            const allowedTime = Math.min(
                segmentTime,Math.max(0,MAX_STUDY_TIME - elapsedTime)
            );
            draftSubjectTimes[currentSubject] = (draftSubjectTimes[currentSubject] || 0) + allowedTime;
        }
    }
    const nameInput = document.getElementById("universeName");

    //保存する途中経過をまとめる
    const draft = {
        elapsedTime : currentElapsed,
        universeName : nameInput ? nameInput.value : "",
        subjectTimes : draftSubjectTimes,

        selectedMode : selectedMode,
        selectedSubject : selectedSubject,

        universeData : {
            stars : universeStars,
            planets : universePlanets,
            nebulae : universeNebulae,
            shootingStars : universeShootingStars
        },
        generatedStarCount : generatedStarCount,
        generatedPlanetCount : generatedPlanetCount,
        checkedShootingStarHours : checkedShootingStarHours,
        universeBackgroundAlpha : universeBackgroundAlpha,

        savedAt : now
    };
    //ブラウザ内への保存
    localStorage.setItem(STUDY_DRAFT_KEY,JSON.stringify(draft));
    lastDraftSaveAt = now;
}

//保存した途中経過を読み込む
function loadStudyDraft() {
    const saveDraft = localStorage.getItem(STUDY_DRAFT_KEY);
    if(!saveDraft)return false;
    try {
        const draft = JSON.parse(saveDraft);
        //勉強時間の復元
        elapsedTime = Math.min(
            Number(draft.elapsedTime) || 0,MAX_STUDY_TIME
        );
        subjectTimes = draft.subjectTimes || {};
        selectedMode = draft.selectedMode || "";
        selectedSubject = draft.selectedSubject || "";

        //宇宙の名前を復元
        const nameInput = document.getElementById("universeName");
        if (nameInput) {
            nameInput.value = draft.universeName || "";
        }

        //宇宙のデータを復元
        const data = draft.universeData || {};
        universeStars = data.stars || [];
        universePlanets = data.planets || [];
        universeNebulae = data.nebulae || [];
        universeShootingStars = data.shootingStars || [];

        //生成済みの数を復元
        generatedStarCount = Number(draft.generatedStarCount) || universeStars.length;
        generatedPlanetCount = Number(draft.generatedPlanetCount) || universePlanets.length;
        checkedShootingStarHours = Number(draft.checkedShootingStarHours) || 0;
        universeBackgroundAlpha = Number(draft.universeBackgroundAlpha) || 0;

        //一時停止状態で復元
        isRunning = false;
        startTime = 0;
        subjectStartTime = 0;

        //教科ボタン表示も復元
        if (subjectButton) {
            subjectButton.textContent = selectedMode === "subject" && selectedSubject
            ? selectedSubject : "教科選択";
            subjectButton.classList.toggle("active",
                selectedMode === "subject" && Boolean(selectedSubject)
            );
        }
        if (randomButton) {
            randomButton.classList.toggle("active",selectedMode === "random");
        }
        displayTime(elapsedTime);
        drawUniverse();

        return true;
    }catch(error) {
        console.error("途中経過読み込みに失敗",error);
        return false;
    }
}

// 勉強記録を配列に追加して保存する
function saveStudyData() {
  const nameInput = document.getElementById("universeName");
  // 名前が空欄なら、保存済み記録の数を使って自動命名する
  const oldRecords = JSON.parse(localStorage.getItem("studyRecords") || "[]");
  const universeName = nameInput && nameInput.value.trim()
    ? nameInput.value.trim()
    : `Universe${oldRecords.length + 1}`;

  // 実際に勉強した教科だけを保存する
  const filteredSubjectTimes = Object.fromEntries(
    Object.entries(subjectTimes).filter(entry => entry[1] > 0)
  );

  const studyRecord = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    elapsedTime: elapsedTime,
    universeName: universeName,
    subjectTimes: filteredSubjectTimes,
    savedAt: Date.now(),

    // 生成した宇宙オブジェクトも一緒に保存する
    universeData: {
      stars: universeStars,
      planets: universePlanets,
      nebulae: universeNebulae,
      shootingStars: universeShootingStars,

      //保存時のCanvasサイズ
      canvasWidth: universeCanvas.width,
      canvasHeight: universeCanvas.height,

      //背景の明るさ
      backgroundAlpha: universeBackgroundAlpha
    }
  };
  // 過去の記録を残したまま、新しい記録を追加する
  oldRecords.push(studyRecord);
  localStorage.setItem("studyRecords", JSON.stringify(oldRecords));
  localStorage.removeItem(STUDY_DRAFT_KEY);
  console.log("保存した勉強記録:", studyRecord);
}

// ====================
// 勉強を途中終了する処理
// ====================
function finishStudy(shouldSave) {
  const now = Date.now();
  // 勉強中なら終了時点までの時間を加算
  if (isRunning) {
    const sessionTime = Math.min(
      now - startTime,
      MAX_STUDY_TIME - elapsedTime
    );

    elapsedTime += Math.max(0, sessionTime);

    // 教科ごとの時間を記録
    recordSubjectTime(now);
  }

  // タイマーを停止
  isRunning = false;
  startTime = 0;
  subjectStartTime = 0;

  clearInterval(timerInterval);
  timerInterval = null;

  // 終了時点までの宇宙の成長を反映
  updateUniverseGrowth(elapsedTime);

  // タイマーと宇宙を更新
  displayTime(elapsedTime);
  drawUniverse();

  // ちょうど12時間に到達していた場合は完成処理へ
  if (elapsedTime >= MAX_STUDY_TIME) {completeStudy();return;}

  if (shouldSave) {
    // Continue用の途中経過だけ保存
    saveStudyDraft();
  } else {
    // 保存せずに終了した場合は途中経過を削除
    localStorage.removeItem(STUDY_DRAFT_KEY);
  }

  // 終了確認ポップアップを閉じる
  if (confirmPopup) {confirmPopup.style.display = "none";}

  // 勉強画面を閉じる
  if (studyScreen) {studyScreen.style.display = "none";}

  // ホーム画面に戻る
  if (homeScreen) {homeScreen.style.display = "flex";}

  // 宇宙のアニメーションを停止
  stopUniverseAnimation();

  // ホーム画面の星空を再開
  startHomeSpace();
}

// -------------
// 画面の切り替え
// ------------
// Studyボタンを押すとNew / Continueの選択を表示する
if (studyButton && studyMenuPopup) {
  studyButton.addEventListener("click", () => {
    studyMenuPopup.style.display = "flex";
  });
}

// 選択をキャンセルする
if (studyMenuCancelButton) {
  studyMenuCancelButton.addEventListener("click", () => {
    studyMenuPopup.style.display = "none";
  });
}

// New：新しい宇宙を作る
if (newButton) {
  newButton.addEventListener("click", () => {
    resetStudyData();

    if (studyMenuPopup) studyMenuPopup.style.display = "none";
    if (homeScreen) homeScreen.style.display = "none";

    stopHomeSpace();

    if (studyScreen) studyScreen.style.display = "flex";
    startUniverseAnimation();
  });
}

// Continueボタン
if (continueButton) {
  continueButton.addEventListener("click", () => {

    // 保存データが存在するか確認する
    if (!localStorage.getItem(STUDY_DRAFT_KEY)) {
      alert("再開できる途中経過がありません。");
      return;
    }

    // 保存データを読み込む
    if (!loadStudyDraft()) {
      alert("途中経過を読み込めませんでした。");
      return;
    }

    // 画面を切り替える
    studyMenuPopup.style.display = "none";
    homeScreen.style.display = "none";

    stopHomeSpace();

    studyScreen.style.display = "flex";

    // 宇宙を描き直す
    resizeUniverseCanvas();
    drawUniverse();

    // 宇宙のアニメーションを開始
    startUniverseAnimation();
  });
}

// -----------
// タイマー操作
// -----------
// 開始ボタン
if (startButton) {
  startButton.addEventListener("click", () => {
    if (isRunning || elapsedTime >= MAX_STUDY_TIME) return;
    //宇宙名からテストモード判定
    const nameInput = document.getElementById("universeName");
    if (
        !isTestMode && nameInput && nameInput.value.trim() === TEST_UNIVERSE_NAME
    ) {
        activateTestMode();
    }

    //タイマーを開始
    startTime = Date.now();
    subjectStartTime = startTime;
    isRunning = true;

    //自動保存の時間リセット
    lastDraftSaveAt = Date.now();

    //開始直後の状態を保存
    saveStudyDraft();

    // 1秒ごとに時間と宇宙の成長を更新する
    timerInterval = setInterval(updateTimer, 1000);
  });
}

// 一時停止ボタン
if (pauseButton) {
  pauseButton.addEventListener("click", () => {
    if (!isRunning) return;

    const now = Date.now();
    //経過時間の保存
    elapsedTime = Math.min(
      elapsedTime + (now - startTime),MAX_STUDY_TIME
    );

    //教科ごとの時間を記録
    recordSubjectTime(now);

    //タイマーの停止
    isRunning = false;
    startTime = 0;
    subjectStartTime = 0;

    clearInterval(timerInterval);
    timerInterval = null;

    //宇宙とタイマーを更新
    updateUniverseGrowth(elapsedTime);
    displayTime(elapsedTime);
    drawUniverse();

    //一時停止した状態を保存
    saveStudyDraft();
  });
}

// 終了ボタン
if (stopButton && confirmPopup) {
  stopButton.addEventListener("click", () => {
    confirmPopup.style.display = "flex";
  });
}

// 終了確認をキャンセル
if (cancelButton) {
  cancelButton.addEventListener("click", () => {
    if (confirmPopup) confirmPopup.style.display = "none";
  });
}

// 保存して終了
if (saveEndButton) {
  saveEndButton.addEventListener("click", () => {
    finishStudy(true);
  });
}

// 保存せずに終了
if (noSaveButton) {
  noSaveButton.addEventListener("click", () => {
    finishStudy(false);
  });
}

// ------------------------
// 教科・ランダムモードの選択
// ------------------------
// 教科選択ポップアップを開く
if (subjectButton && subjectPopup) {
  subjectButton.addEventListener("click", () => {
    subjectPopup.style.display = "flex";
  });
}

// 教科を選択する
subjectOptions.forEach(option => {
  option.addEventListener("click", () => {
    const now = Date.now();
    // 計測中なら、切り替え前の教科の時間を記録する
    if (isRunning) {
      recordSubjectTime(now);
      subjectStartTime = now;
    }

    selectedSubject = option.dataset.subject;
    selectedMode = "subject";

    if (subjectButton) {
      subjectButton.textContent = selectedSubject;
      subjectButton.classList.add("active");
    }

    if (randomButton) {
      randomButton.classList.remove("active");
    }

    if (subjectPopup) subjectPopup.style.display = "none";
  });
});

// ランダムモードを選択する
if (randomButton) {
  randomButton.addEventListener("click", () => {
    const now = Date.now();

    // 計測中なら、切り替え前の教科の時間を記録する
    if (isRunning) {
      recordSubjectTime(now);
      subjectStartTime = now;
    }

    selectedMode = "random";
    selectedSubject = "";

    if (subjectButton) {
      subjectButton.textContent = "教科選択";
      subjectButton.classList.remove("active");
    }

    randomButton.classList.add("active");

    if (subjectPopup) subjectPopup.style.display = "none";
  });
}

// 教科選択をキャンセルする
if (subjectCancelButton) {
  subjectCancelButton.addEventListener("click", () => {
    if (subjectPopup) subjectPopup.style.display = "none";
  });
}

// ===============
// My Universe機能
// ===============
// HTML要素を取得
const myUniverseScreen =
  document.getElementById("myUniverseScreen");

const universeList =
  document.getElementById("universeList");

const universeBackButton =
  document.getElementById("universeBackButton");

const universeDetailScreen =
  document.getElementById("universeDetailScreen");

const detailUniverseName =
  document.getElementById("detailUniverseName");

const detailBackButton =
  document.getElementById("detailBackButton");

const detailUniverseCanvas =
    document.getElementById("detailUniverseCanvas");

// ===========================
// My Universeの惑星クリック処理
// ===========================
if (detailUniverseCanvas) {
    detailUniverseCanvas.addEventListener("click", (event) => {
        // 選択中の宇宙がなければ終了
        if (!selectedUniverse) return;

        // 保存した宇宙データを取得
        const data = savedAnimatedData ||
            selectedUniverse.universeData || {};

        const planets = data.planets || [];

        // 保存時のCanvasサイズ
        const sourceWidth = data.canvasWidth || 650;
        const sourceHeight = data.canvasHeight || 650;

        // Canvasの表示位置を取得
        const rect = detailUniverseCanvas.getBoundingClientRect();

        // クリック位置を保存時の座標に変換
        const clickX = (event.clientX - rect.left) * sourceWidth / rect.width;

        const clickY = (event.clientY - rect.top) * sourceHeight / rect.height;

        // クリックされた惑星を探す
        const clickedPlanet = [...planets].reverse().find(planet => {

            const distance = Math.hypot(clickX - planet.x,clickY - planet.y);

            // 惑星のクリック判定範囲
            const hitRadius = Math.max(
                (planet.radius || 10) * 2,
                25
            );
            return distance <= hitRadius;
        });
        // 惑星が見つかったら拡大表示
        if (clickedPlanet) {
            console.log("クリックした惑星:", clickedPlanet);
            showSavedPlanetDetail(clickedPlanet);
        }
    });
}

const deleteUniverseButton = 
  document.getElementById("deleteUniverseButton")

// 現在選択している宇宙
let selectedUniverse = null;

// =============================
// 保存した宇宙のアニメーション管理
// ==============================
// アニメーション中の宇宙データ
let savedAnimatedData = null;

// アニメーションの実行ID
let savedUniverseAnimationId = null;

// =================
// 保存済み宇宙を取得
// =================
function getSavedUniverses() {
  // 保存データを読み込む
  const records = JSON.parse(
    localStorage.getItem("studyRecords") || "[]"
  );

  return records;
}


// ====================
// My Universe画面を開く
// ====================
function openMyUniverse() {
  // ホーム画面を隠す
  homeScreen.style.display = "none";

  // ホームの星空を停止
  stopHomeSpace();

  // My Universe画面を表示
  myUniverseScreen.style.display = "block";

  // 保存された宇宙を表示
  displayUniverses();
}


// =============
// 宇宙一覧を表示
// =============
function displayUniverses() {
  // 一覧を一度空にする
  universeList.innerHTML = "";

  // 保存データを取得
  const records = getSavedUniverses();

  // 保存データがない場合
  if (records.length === 0) {
    universeList.innerHTML =
      "<p>まだ宇宙がありません。</p>";
    return;
  }

  // 保存された宇宙を一つずつ表示
  records.forEach((universe, index) => {
    // カードを作成
    const card = document.createElement("div");

    card.className = "universe-card";

    // サムネイルを作成
    const thumbnail = document.createElement("div");

    thumbnail.className = "universe-thumbnail";

    //宇宙を描くCanvas作成
    const thumbnailCanvas = document.createElement("canvas");

    //Canvasをサムネイルに追加
    thumbnail.appendChild(thumbnailCanvas);

    //保存した宇宙の縦横比を取得
    const savedData = universe.universeData || {};
    const savedWidth = savedData.canvasWidth || 650;
    const savedHeight = savedData.canvasHeight || 650;

    //サムネイルを元の宇宙と同じ縦横比にする
    thumbnail.style.aspectRatio = `${savedWidth} / ${savedHeight}`;

    // 名前を表示
    const name = document.createElement("p");

    name.textContent =
      universe.universeName || `Universe${index + 1}`;

    // カードに追加
    card.appendChild(thumbnail);
    card.appendChild(name);

    // カードを一覧に追加
    universeList.appendChild(card);

    // カードを押すと詳細画面へ
    card.addEventListener("click", () => {
      openUniverseDetail(universe);
    });
    //保存された宇宙をサムネイルに
    drawSavedUniverse(universe,thumbnailCanvas);
  });
}

// ======================
// 保存した宇宙を個別に削除
// ======================
if (deleteUniverseButton) {
  deleteUniverseButton.addEventListener("click", () => {
    // 削除対象が選択されていない場合は終了
    if (!selectedUniverse) return;

    // 削除前に確認する
    const confirmed = confirm(
      `「${selectedUniverse.universeName}」を削除しますか？\nこの操作は取り消せません。`
    );

    if (!confirmed) return;

    // 保存済みの宇宙一覧を取得
    const records = getSavedUniverses();

    // 選択した宇宙以外を残す
    const updatedRecords = records.filter(record => {
      return record.id !== selectedUniverse.id;
    });

    // 更新した一覧を保存
    localStorage.setItem(
      "studyRecords",
      JSON.stringify(updatedRecords)
    );

    // 選択状態を解除
    selectedUniverse = null;

    // 詳細画面を閉じる
    universeDetailScreen.style.display = "none";

    // 一覧画面に戻る
    myUniverseScreen.style.display = "block";

    // 一覧を更新
    displayUniverses();
  });
}

// =============
// 宇宙の詳細画面
// =============
function openUniverseDetail(universe) {
    // 選択した宇宙を記録
    selectedUniverse = universe;

    // 一覧画面を隠す
    myUniverseScreen.style.display = "none";

    // 宇宙の名前を表示
    detailUniverseName.textContent =
        universe.universeName || "Unnamed Universe";

    // 詳細画面を表示
    universeDetailScreen.style.display = "block";

    // 保存した宇宙のアニメーションを開始
    startSavedUniverseAnimation(universe);
}
//詳細画面から一覧へ戻る
detailBackButton.addEventListener("click",() => {
    //アニメーションを停止
    stopSavedUniverseAnimation();
    //拡大ポップアップも閉じる
    planetDetailPopup.style.display = "none";
    universeDetailScreen.style.display = "none";
    myUniverseScreen.style.display = "block";
});

// ================
// MyUniverseボタン
// ================
myUniverseButton.addEventListener("click", openMyUniverse);
// 一覧からホームに戻る
universeBackButton.addEventListener("click", () => {

  myUniverseScreen.style.display = "none";

  homeScreen.style.display = "flex";

  startHomeSpace();
});

// ------
// 初期化
// ------
// ウィンドウサイズが変わったらCanvasを調整する
window.addEventListener("resize", () => {
  resizeHomeCanvas();
  resizeUniverseCanvas();
});

// 最初にホーム画面の星空を準備する
resizeHomeCanvas();
startHomeSpace();

// ========================
// ページを閉じる前の途中保存
// ========================
window.addEventListener("beforeunload", () => {

  // 完成済みの宇宙はContinueに保存しない
  if (!isCompletionHandled && (elapsedTime > 0 || isRunning)) {
    saveStudyDraft();
  }

});

// 勉強用Canvasも初期化する
resizeUniverseCanvas();
resetUniverse();
displayTime(0);