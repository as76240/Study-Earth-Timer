// ------------------------------------------
// 画面とCanvasを取得する
// ------------------------------------------

// ホーム画面の背景用Canvas
const homeCanvas = document.getElementById("space");
const homeCtx = homeCanvas ? homeCanvas.getContext("2d") : null;

// 勉強中の宇宙を描くCanvas
const universeCanvas = document.getElementById("universeCanvas");
const universeCtx = universeCanvas ? universeCanvas.getContext("2d") : null;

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
    if(randomButton) {
        randomButton.classList.add("active");
    }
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
// タイマーと勉強記録のデータ
// ------------------------------------------

// 一時停止中も含めた、これまでの勉強時間
let elapsedTime = 0;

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

// ------------------------------------------
// 宇宙に生成したオブジェクトを保存する配列
// ------------------------------------------

// 星の情報を保存する配列
let universeStars = [];

// 惑星の情報を保存する配列
let universePlanets = [];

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

// ------------------------------------------
// 共通の便利な関数
// ------------------------------------------

// 指定した範囲からランダムな数を返す
function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

// ランダムな配列要素を1つ返す
function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

// ------------------------------------------
// ホーム画面の星空
// ------------------------------------------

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

  homeAnimationId = requestAnimationFrame(drawHomeSpace);
}

// ホーム画面の星空を開始する
function startHomeSpace() {
  if (!homeCanvas) return;

  isHomeVisible = true;
  homeCanvas.style.display = "block";

  if (homeAnimationId !== null) {
    cancelAnimationFrame(homeAnimationId);
  }

  homeShootingStarInterval = setInterval(() => {
    if(isHomeVisible && Math.random() < 0.75) {
        createHomeShootingStar();
    }
  },700);

  setTimeout(() => {
    if(isHomeVisible) {
        createHomeShootingStar();
    }
   },1200);  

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

// ------------------------------------------
// 勉強中の宇宙を作る・描く
// ------------------------------------------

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
  if (!universeCanvas) return;

  universeStars.push({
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
        
        //軌道の大きさ
        orbitScale: orbitScale,
        
        //公転を始める角度
        orbitAngle: Math.random() * Math.PI * 2,
        
        //公転の速さ
        orbitSpeed: randomBetween(0.00000008,0.00000016),
        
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


// ===================================
// リアルな惑星を描く関数
// ===================================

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


// 勉強中の宇宙を描く
function drawUniverse() {
  if (!universeCtx || !universeCanvas) return;

  const width = universeCanvas.width;
  const height = universeCanvas.height;

  // 前の描画を消す
  universeCtx.clearRect(0, 0, width, height);

  // 勉強時間に応じて背景に淡い色を加える
  const glowAlpha = universeBackgroundAlpha * 0.16;
  const backgroundGlow = universeCtx.createRadialGradient(
    width * 0.5, height * 0.5, 0,
    width * 0.5, height * 0.5, Math.max(width, height) * 0.7
  );
  backgroundGlow.addColorStop(0, `rgba(70, 75, 150, ${glowAlpha})`);
  backgroundGlow.addColorStop(1, "rgba(5, 7, 17, 0)");

  universeCtx.fillStyle = backgroundGlow;
  universeCtx.fillRect(0, 0, width, height);

  // 星雲を星より先に描く
  universeNebulae.forEach(nebula => {
    const gradient = universeCtx.createRadialGradient(
      nebula.x, nebula.y, 0,
      nebula.x, nebula.y, nebula.radius
    );
    gradient.addColorStop(0, nebula.color);
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");

    universeCtx.fillStyle = gradient;
    universeCtx.beginPath();
    universeCtx.arc(nebula.x, nebula.y, nebula.radius, 0, Math.PI * 2);
    universeCtx.fill();
  });

  // 星を描いて点滅させる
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

    universeCtx.globalAlpha = star.alpha;
    universeCtx.fillStyle = star.color;
    universeCtx.shadowBlur = 8;
    universeCtx.shadowColor = star.color;
    universeCtx.beginPath();
    universeCtx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    universeCtx.fill();
  });

  //星の透明度リセット
  universeCtx.globalAlpha = 1;
  universeCtx.shadowBlur = 0;
  universeCtx.shadowColor = "transoarent";

  // 惑星の軌道を描いて、惑星の位置を計算する
  universePlanets.forEach((planet, index) => {

    // 画面の中央を軌道の中心にする
    const centerX = width / 2;
    const centerY = height / 2;

    // 第1惑星は画面のど真ん中に配置する
    if (index === 0) {
        planet.x = centerX;
        planet.y = centerY;

        // 第1惑星には軌道を描かない
        return;
    }

    // 画面サイズに合わせて軌道の大きさを決める
    const baseSize = Math.min(width, height);

    // 古い保存データに軌道情報がない場合の補完
    if (
        typeof planet.orbitScale !== "number" ||
        typeof planet.orbitAngle !== "number" ||
        typeof planet.orbitSpeed !== "number" ||
        typeof planet.orbitStartTime !== "number"
    ) {
          planet.orbitScale = 0.20 + (index - 1) * 0.075;
          planet.orbitAngle = Math.random() * Math.PI * 2;
          planet.orbitSpeed = randomBetween(0.00000008, 0.00000016);
          planet.orbitStartTime = Date.now();
      }

    // 楕円形の軌道の大きさ
    const orbitX = Math.min(
        baseSize * (0.20 + (index - 1) * 0.075),
        width * 0.43
    );

    const orbitY = Math.min(
          orbitX * 0.62,
          height * 0.38
    );

    // 軌道の傾き
    const orbitRotation = -0.60;

    // 時間に合わせて惑星をゆっくり公転させる
    const angle = planet.orbitAngle +
        (Date.now() - planet.orbitStartTime) * planet.orbitSpeed;

    // 楕円軌道上の位置を計算する
    const localX = Math.cos(angle) * orbitX;
    const localY = Math.sin(angle) * orbitY;

     planet.x = centerX
        + localX * Math.cos(orbitRotation)
        - localY * Math.sin(orbitRotation);

    planet.y = centerY
        + localX * Math.sin(orbitRotation)
        + localY * Math.cos(orbitRotation);

    // 軌道を描く
    universeCtx.beginPath();

    universeCtx.ellipse(
        centerX,
        centerY,
        orbitX,
        orbitY,
        orbitRotation,
        0,
        Math.PI * 2
    );

    universeCtx.strokeStyle = "rgba(170,190,255,0.28)";
    universeCtx.lineWidth = 1.3;
    universeCtx.shadowBlur = 8;
    universeCtx.shadowColor = "rgba(140,160,255,0.40)";
    universeCtx.stroke();
  });

  // 軌道を描いた後は光の設定を戻す
  universeCtx.shadowBlur = 0;
  universeCtx.shadowColor = "transparent";

  //惑星をリアルな球体として描く
  universePlanets.forEach(planet => {
    drawRealisticPlanet(planet,universeCtx);
  });

  // 流れ星を描く
  universeShootingStars.forEach((star, index) => {
    const oldX = star.x;
    const oldY = star.y;

    star.x += star.speed;
    star.y += star.speed * 0.5;
    star.alpha -= 0.012;

    universeCtx.globalAlpha = Math.max(star.alpha, 0);
    universeCtx.strokeStyle = "#D8E5FF";
    universeCtx.lineWidth = 2;
    universeCtx.shadowBlur = 12;
    universeCtx.shadowColor = "#A9C9FF";
    universeCtx.beginPath();
    universeCtx.moveTo(oldX, oldY);
    universeCtx.lineTo(star.x - star.length, star.y - star.length * 0.5);
    universeCtx.stroke();

    if (star.alpha <= 0) {
      universeShootingStars.splice(index, 1);
    }
  });

  // 描画設定をリセットする
  universeCtx.globalAlpha = 1;
  universeCtx.shadowBlur = 0;
  universeCtx.shadowColor = "transparent";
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

// ------------------------------------------
// タイマー表示
// ------------------------------------------

// ミリ秒を「時:分:秒」に変換して表示する
function displayTime(milliseconds) {
  const totalSeconds = Math.floor(milliseconds / 1000);

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const h = String(hours).padStart(2, "0");
  const m = String(minutes).padStart(2, "0");
  const s = String(seconds).padStart(2, "0");

  if (timerDisplay) {
    timerDisplay.textContent = `${h}:${m}:${s}`;
  }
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

  // 12時間に到達したら自動で停止する
  if (totalTime >= MAX_STUDY_TIME) {
    recordSubjectTime(now);
    elapsedTime = MAX_STUDY_TIME;
    isRunning = false;
    startTime = 0;
    subjectStartTime = 0;

    clearInterval(timerInterval);
    timerInterval = null;

    displayTime(MAX_STUDY_TIME);
    drawUniverse();

    // 上限到達時点の記録を自動保存する
    saveStudyData();
  }
}

// ------------------------------------------
// 勉強データの初期化・保存
// ------------------------------------------

// 新しい勉強を始める前にデータを初期化する
function resetStudyData() {
  //前回の途中経過の削除
  localStorage.removeItem(STUDY_DRAFT_KEY);
  
  isRunning = false;

  clearInterval(timerInterval);
  timerInterval = null;

  elapsedTime = 0;
  startTime = 0;
  subjectStartTime = 0;
  subjectTimes = {};

  selectedMode = "";
  selectedSubject = "";

  if (timerDisplay) {
    timerDisplay.textContent = "00:00:00";
  }

  const nameInput = document.getElementById("universeName");
  if (nameInput) nameInput.value = "";

  if (subjectButton) {
    subjectButton.textContent = "教科選択";
    subjectButton.classList.remove("active");
  }

  if (randomButton) {
    randomButton.classList.remove("active");
  }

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

// 勉強を終了してホーム画面へ戻る
function finishStudy(shouldSave) {
  const now = Date.now();

  // 勉強中なら終了時点までの時間を加算する
  if (isRunning) {
    const sessionTime = Math.min(now - startTime, MAX_STUDY_TIME - elapsedTime);
    elapsedTime += Math.max(0, sessionTime);
    recordSubjectTime(now);
  }

  isRunning = false;
  startTime = 0;
  subjectStartTime = 0;

  clearInterval(timerInterval);
  timerInterval = null;

  // 終了時刻までの宇宙の生成を反映する
  updateUniverseGrowth(elapsedTime);
  displayTime(elapsedTime);

  if (shouldSave && elapsedTime > 0) {
    saveStudyData();
  } else if(!shouldSave) {
    //保存せずに終了した場合は途中経過も削除
    localStorage.removeItem(STUDY_DRAFT_KEY);
  }

  if (confirmPopup) confirmPopup.style.display = "none";
  if (studyScreen) studyScreen.style.display = "none";
  if (homeScreen) homeScreen.style.display = "flex";

  stopUniverseAnimation();
  startHomeSpace();
}

// ------------------------------------------
// 画面の切り替え
// ------------------------------------------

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

// ------------------------------------------
// タイマー操作
// ------------------------------------------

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

// ------------------------------------------
// 教科・ランダムモードの選択
// ------------------------------------------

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

// ===================================
// My Universe機能
// ===================================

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

const deleteUniverseButton = 
  document.getElementById("deleteUniverseButton")

// 現在選択している宇宙
let selectedUniverse = null;


// ===================================
// 保存済み宇宙を取得
// ===================================

function getSavedUniverses() {

  // 保存データを読み込む
  const records = JSON.parse(
    localStorage.getItem("studyRecords") || "[]"
  );

  return records;
}


// ===================================
// My Universe画面を開く
// ===================================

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


// ===================================
// 宇宙一覧を表示
// ===================================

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

    // 名前を表示
    const name = document.createElement("p");

    name.textContent =
      universe.universeName || `Universe${index + 1}`;

    // カードに追加
    card.appendChild(thumbnail);
    card.appendChild(name);

    // カードを一覧に追加
    universeList.appendChild(card);

    //保存された宇宙をサムネイルに描く
    drawSavedUniverse(universe,thumbnailCanvas);

    // カードを押すと詳細画面へ
    card.addEventListener("click", () => {
      openUniverseDetail(universe);
    });

  });
}

// ===================================
// 保存した宇宙を個別に削除
// ===================================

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

// ===================================
// 宇宙の詳細画面
// ===================================

function openUniverseDetail(universe) {

  // 選択した宇宙を記録
  selectedUniverse = universe;

  // 一覧画面を隠す
  myUniverseScreen.style.display = "none";

  // 名前を表示
  detailUniverseName.textContent =
    universe.universeName || "Unnamed Universe";

  // 詳細画面を表示
  universeDetailScreen.style.display = "block";

  // 宇宙を描画
  drawSavedUniverse(universe);
}


// ===================================
// 保存した宇宙を描画
// ===================================
// 保存した宇宙を描画する
function drawSavedUniverse(universe) {

  // 詳細画面のCanvasを取得
  const canvas = detailUniverseCanvas;
  const ctx = canvas.getContext("2d");

  // Canvasの表示サイズを設定
  canvas.width = 650;
  canvas.height = 650;

  // 保存した宇宙データを取得
  const data = universe.universeData || {};

  // 保存時のCanvasサイズを取得
  const sourceWidth = data.canvasWidth || 650;
  const sourceHeight = data.canvasHeight || 650;

  // 元の宇宙全体が650×650に収まる倍率を計算
  const scale = Math.min(
    650 / sourceWidth,
    650 / sourceHeight
  );

  // 宇宙を中央に配置するための余白を計算
  const offsetX = (650 - sourceWidth * scale) / 2;
  const offsetY = (650 - sourceHeight * scale) / 2;

  // 背景を描画
  ctx.fillStyle = "#03040b";
  ctx.fillRect(0, 0, 650, 650);

  // 元の宇宙の座標に合わせて描画する
  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  //星の光の設定
  ctx.shadowBlur = 8;
  ctx.shadowColor = star.color || "white";

  //光が影響しないように
  ctx.shadowBlur = 0;
  ctx.shadowColor = "transparent";

  // 星を描画
  (data.stars || []).forEach(star => {

    ctx.beginPath();
    ctx.arc(
      star.x,
      star.y,
      star.size || 2,
      0,
      Math.PI * 2
    );

    ctx.fillStyle = star.color || "white";
    ctx.fill();
  });

  // 惑星を描画
  (data.planets || []).forEach(planet => {
    drawRealisticPlanet(planet,ctx);
  })

  // 星雲を描画
  (data.nebulae || []).forEach(nebula => {

    const radius = nebula.radius || 50;

    const gradient = ctx.createRadialGradient(
      nebula.x,
      nebula.y,
      0,
      nebula.x,
      nebula.y,
      radius
    );

    gradient.addColorStop(
      0,
      nebula.color || "rgba(100, 80, 255, 0.5)"
    );

    gradient.addColorStop(1, "transparent");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(
      nebula.x,
      nebula.y,
      radius,
      0,
      Math.PI * 2
    );
    ctx.fill();
  });

  // 描画設定を元に戻す
  ctx.restore();
}

// ===================================
// MyUniverseボタン
// ==================================
myUniverseButton.addEventListener("click", openMyUniverse);

// 一覧からホームに戻る
universeBackButton.addEventListener("click", () => {

  myUniverseScreen.style.display = "none";

  homeScreen.style.display = "flex";

  startHomeSpace();

});

// 詳細画面から一覧に戻る
detailBackButton.addEventListener("click", () => {

  universeDetailScreen.style.display = "none";

  myUniverseScreen.style.display = "block";

});

// ------------------------------------------
// 初期化
// ------------------------------------------

// ウィンドウサイズが変わったらCanvasを調整する
window.addEventListener("resize", () => {
  resizeHomeCanvas();
  resizeUniverseCanvas();
});

// 最初にホーム画面の星空を準備する
resizeHomeCanvas();
startHomeSpace();

// ページを閉じる・再読み込みする前に保存する
window.addEventListener("beforeunload", () => {
  if (elapsedTime > 0 || isRunning) {
    saveStudyDraft();
  }
});

// 勉強用Canvasも初期化する
resizeUniverseCanvas();
resetUniverse();
displayTime(0);