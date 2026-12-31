/* =========================================================
   トップの仕かけ
   1) 開演の演出（約2.5秒）：幕が開く → シスターズ3人が飛び出す → 「なんでやねん！」のハンコ → 紙吹雪 → AI SCORE 98点
   2) シスターズが話しかける：話題が画面に入るたびに、横からカットイン（BGM が ON なら声も）
   3) 残り時間：週間ランキングのリセット（毎週月曜0時・日本時間）まで あと○日○時間○分
   4) 数字のカウントアップ：数字の欄が画面に入るたびに、0から勢いよく数える
   ========================================================= */
(() => {
  if (window.__owWow) return;
  window.__owWow = true;
  const $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bgmOn = () => !window.owBgm || (owBgm.isOn && owBgm.isOn());
  const voice = (k, v, vol = 0.8) => {
    if (!bgmOn()) return;
    try {
      const a = new Audio(`assets/vo/${k}_${v}.mp3`);
      a.volume = vol;
      a.play().catch(() => {});
    } catch {
      /* 音が出せなくても続ける */
    }
  };
  const sfx = (n) => {
    try {
      window.owSfx && owSfx(n);
    } catch {
      /* 音が出せなくても続ける */
    }
  };

  /* ---------- 1 開演の演出 ---------- */
  /* 効果音（その場で音を作る。タップのあとでないと鳴らせないので、開演ボタンのタップで鳴らす） */
  let AC = null;
  const ac = () => {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === "suspended") AC.resume();
    } catch {
      /* 音が出せなくても続ける */
    }
    return AC;
  };
  const vol = () => (window.owVol ? Math.min(1.4, owVol() * 2) : 1);
  function tone(f, t, d, type = "triangle", g = 0.25, f2) {
    const a = ac();
    if (!a) return;
    const o = a.createOscillator(),
      v = a.createGain(),
      T = a.currentTime + t;
    o.type = type;
    o.frequency.setValueAtTime(f, T);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, T + d);
    v.gain.setValueAtTime(g * vol(), T);
    v.gain.exponentialRampToValueAtTime(0.001, T + d);
    o.connect(v);
    v.connect(a.destination);
    o.start(T);
    o.stop(T + d + 0.05);
  }
  function noise(t, d, g = 0.3, lp = 1800) {
    const a = ac();
    if (!a) return;
    const n = a.sampleRate * d,
      buf = a.createBuffer(1, n, a.sampleRate),
      ch = buf.getChannelData(0);
    for (let k = 0; k < n; k++) ch[k] = (Math.random() * 2 - 1) * (1 - k / n);
    const src = a.createBufferSource(),
      f = a.createBiquadFilter(),
      v = a.createGain(),
      T = a.currentTime + t;
    src.buffer = buf;
    f.type = "lowpass";
    f.frequency.value = lp;
    v.gain.value = g * vol();
    src.connect(f);
    f.connect(v);
    v.connect(a.destination);
    src.start(T);
  }
  const taiko = (t, g = 0.9) => {
    tone(120, t, 0.5, "sine", g, 45);
    noise(t, 0.08, g * 0.5, 900);
  };
  const SND = {
    roll: () => {
      for (let k = 0; k < 18; k++) taiko(k * 0.045, 0.25 + k * 0.025);
    } /* ドラムロール */,
    don: () => {
      taiko(0, 1.1);
      taiko(0.02, 0.8);
      noise(0, 0.35, 0.45, 3000);
      tone(880, 0, 0.12, "square", 0.12);
    } /* ハンコの「ドン！」 */,
    clap: () => {
      for (let k = 0; k < 26; k++) noise(Math.random() * 1.1, 0.06, 0.22, 4500);
    } /* 拍手 */,
    fan: () => {
      [523, 659, 784, 1047].forEach((f, k) => tone(f, k * 0.09, 0.32, "square", 0.14));
      tone(1047, 0.4, 0.7, "triangle", 0.2);
      tone(1319, 0.4, 0.7, "triangle", 0.16);
    } /* ファンファーレ */,
    up: () => {
      tone(300, 0, 0.8, "sawtooth", 0.08, 1500);
    } /* 点数がかけ上がる音 */,
  };

  /* ---------- 1 開演の演出（はじめは幕が閉じていて「タップで開演！」。タップすると開く） ---------- */
  function opening() {
    if (document.body.dataset.page !== "home" || $(".wow-open")) return;
    const ov = document.createElement("div");
    ov.className = "wow-open ready";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-label", "開演");
    ov.innerHTML = `<i class="wo-rays"></i><i class="wo-cur l"></i><i class="wo-cur r"></i>
      <div class="wo-ready"><img src="assets/img/logo.webp" alt="お笑い道場 なんでやねん"><button type="button" class="wo-go">▶ タップで開演！</button><small>音が出ます</small></div>
      <div class="wo-sis wo-bust"><img src="assets/img/sis_bust.webp?v=11251056" alt=""></div>
      <div class="wo-stamp"><b>なんでやねん！</b></div>
      <div class="wo-score"><small>AI SCORE</small><b><i>0</i>点</b></div>
      <canvas class="wo-cf"></canvas>`;
    document.body.append(ov);
    document.documentElement.classList.add("wow-lock");
    let started = false,
      done = false,
      sound = false;
    const end = () => {
      if (done) return;
      done = true;
      try {
        window.owHeroPlay && owHeroPlay();
      } catch {
        /* 映像が流せなくても続ける */
      }
      const bgmGo = () => {
        try {
          if (window.owBgm) sound ? owBgm.play() : owBgm.start();
        } catch {
          /* 音が出せなくても続ける */
        }
      };
      /* 背景の映像（YouTube）が実際に動き出してから BGM を鳴らす（来なければ3秒で鳴らす） */
      if (document.querySelector(".hero-yt")) {
        let gone = false;
        const once = () => {
          if (gone) return;
          gone = true;
          bgmGo();
        };
        window.__owYtPlaying = once;
        setTimeout(once, 3000);
      } else bgmGo();
      /* 幕が終わってから鳴らす */ ov.classList.add("out");
      document.documentElement.classList.remove("wow-lock");
      setTimeout(() => ov.remove(), 500);
    };
    const run = (withSound) => {
      if (started) return;
      started = true;
      sound = withSound;
      ov.classList.remove("ready");
      if (sound) {
        ac();
        try {
          window.owBgm && owBgm.prime && owBgm.prime();
        } catch {
          /* 音が出せなくても続ける */
        }
      } /* タップのときは音の準備だけ（鳴らすのは「なんでやねん！」のあと） */
      if (reduce) {
        ov.classList.add("go", "stamp", "score");
        $(".wo-score i", ov).textContent = 98;
        setTimeout(end, 1200);
        return;
      }
      requestAnimationFrame(() => ov.classList.add("go"));
      if (sound) SND.roll();
      const stampPos = () => {
        const bu = $(".wo-bust", ov),
          im = bu && $("img", bu),
          st = $(".wo-stamp", ov);
        if (!im || !st) return;
        const sh = $("b", st).offsetHeight || 80,
          room = Math.round(sh * 1.45) + 70; /* なんでやねんの高さ（ななめの分も）＋上下に余白 */
        im.style.setProperty("max-height", Math.max(200, ov.clientHeight - room) + "px", "important");
        const top = bu.offsetTop + im.offsetTop;
        st.style.setProperty("top", Math.round(Math.max(top, room) / 2) + "px", "important");
      }; /* 画面の上とシスターズの頭のあいだの、まん中に置く */
      stampPos();
      addEventListener("resize", stampPos);
      setTimeout(() => {
        stampPos();
        ov.classList.add("stamp");
        if (sound) {
          SND.don();
          SND.clap();
        }
        confetti($(".wo-cf", ov));
      }, 900);
      setTimeout(() => {
        ov.classList.add("score");
        if (sound) SND.up();
        const el = $(".wo-score i", ov),
          t0 = performance.now();
        const f = (t) => {
          const k = Math.min(1, (t - t0) / 800);
          el.textContent = Math.round(98 * (1 - (1 - k) ** 3));
          if (k < 1) requestAnimationFrame(f);
          else if (sound) SND.fan();
        };
        requestAnimationFrame(f);
      }, 1300);
      setTimeout(end, 3300);
    };
    $(".wo-go", ov).addEventListener("click", (e) => {
      e.stopPropagation();
      run(true);
    });
    ov.addEventListener("click", () => {
      if (!started) run(true);
    });
    /* 自動では始めず、タップを待つ */
  }
  function confetti(cv) {
    const ctx = cv.getContext("2d"),
      W = (cv.width = innerWidth),
      H = (cv.height = innerHeight),
      C = ["#ffc61a", "#ff3b2f", "#ff7fb0", "#2f6fd6", "#fff"];
    const P = Array.from({ length: 140 }, () => ({
      x: W / 2,
      y: H * 0.42,
      vx: (Math.random() - 0.5) * 16,
      vy: -Math.random() * 15 - 4,
      r: Math.random() * 7 + 4,
      c: C[(Math.random() * 5) | 0],
      a: Math.random() * 6,
      va: (Math.random() - 0.5) * 0.4,
    }));
    const t0 = performance.now();
    const f = (t) => {
      ctx.clearRect(0, 0, W, H);
      P.forEach((p) => {
        p.vy += 0.45;
        p.x += p.vx;
        p.y += p.vy;
        p.a += p.va;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.a);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
        ctx.restore();
      });
      if (t - t0 < 2200 && cv.isConnected) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }

  /* ---------- 3 シスターズのカットイン ---------- */
  const CUT = {
    news: ["kineko", "smile", "intro", "最新情報、見ていってな〜！"],
    fit: ["momoe", "smile", "pass1", "1つでも当てはまったら、もう仲間やね〜"],
    point: ["aoi", "smile", "attack", "ここがアツい！見逃したらあかんで"],
    odai: ["momoe", "laugh", "high1", "お題は12種類！毎日ちがうよ〜"],
    gassen: ["aoi", "angry", "attack", "お題合戦、受けて立つで！"],
    ranking: ["kineko", "laugh", "win", "ランキング1位、狙ってこ！"],
    minigame: ["momoe", "smile", "pass1", "ミニゲームでひと休みしよ〜"],
  };
  let cutT = 0,
    lastCut = 0;
  function cutIn(id) {
    const c = CUT[id];
    if (!c || Date.now() - lastCut < 1800) return;
    lastCut = Date.now();
    let el = $(".wow-cut");
    if (!el) {
      el = document.createElement("div");
      el.className = "wow-cut";
      el.setAttribute("aria-hidden", "true");
      document.body.append(el);
    }
    const side = ["aoi", "momoe"].includes(c[0]) ? "r" : "l";
    el.className = `wow-cut ${side} k-${c[0]}`;
    el.innerHTML = `<img src="assets/img/ex/${c[0]}_${c[1]}0.webp?v=11221818" alt=""><p>${c[3]}</p>`;
    void el.offsetWidth;
    el.classList.add("on");
    voice(c[0], c[2], 0.22); /* 話しかける声は、少し小さめにする */
    clearTimeout(cutT);
    cutT = setTimeout(() => el.classList.remove("on"), 2300);
  }
  let cutIO = null;
  function cutWatch() {
    if (document.body.dataset.page !== "home") return;
    cutIO && cutIO.disconnect();
    cutIO = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting && e.intersectionRatio > 0.55) cutIn(e.target.id);
        }),
      { threshold: [0.55] },
    );
    Object.keys(CUT).forEach((id) => {
      const s = document.getElementById(id);
      if (s) cutIO.observe(s);
    });
  }

  /* ---------- 4 残り時間（週間ランキングのリセットまで） ---------- */
  function nextMonday() {
    const now = Date.now(),
      j = new Date(now + 9 * 36e5),
      d = j.getUTCDay(),
      add = (8 - d) % 7 || 7;
    return Date.UTC(j.getUTCFullYear(), j.getUTCMonth(), j.getUTCDate() + add) - 9 * 36e5;
  }
  function countdown() {
    $$("[data-reset]").forEach((el) => {
      const ms = Math.max(0, nextMonday() - Date.now()),
        d = Math.floor(ms / 864e5),
        h = Math.floor(ms / 36e5) % 24,
        m = Math.floor(ms / 6e4) % 60,
        s = Math.floor(ms / 1e3) % 60;
      el.innerHTML = `週間ランキング リセットまで <b>${d}</b>日<b>${String(h).padStart(2, "0")}</b>時間<b>${String(m).padStart(2, "0")}</b>分<b>${String(s).padStart(2, "0")}</b>秒`;
    });
  }

  /* ---------- 5 数字のカウントアップ（毎回） ---------- */
  let numIO = null;
  function numWatch() {
    numIO && numIO.disconnect();
    numIO = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target,
            n = +el.dataset.count,
            t0 = performance.now();
          el.classList.remove("pop");
          const f = (t) => {
            const k = Math.min(1, (t - t0) / 1200);
            el.textContent = Math.round(n * (1 - (1 - k) ** 4));
            if (k < 1) requestAnimationFrame(f);
            else el.classList.add("pop");
          };
          requestAnimationFrame(f);
        }),
      { threshold: 0.6 },
    );
    $$(".facts [data-count]").forEach((el) => numIO.observe(el));
  }

  /* ---------- 6 見出しの横からシスターズがのぞく・話題ごとの小さな仕かけ ---------- */
  const PEEK = {
    news: ["kineko", "smile", "l"],
    fit: ["momoe", "laugh", "r"],
    point: ["aoi", "smile", "r"],
    odai: ["kineko", "laugh", "r"],
    gassen: ["aoi", "angry", "l"],
    ranking: ["momoe", "surprise", "r"],
    minigame: ["kineko", "smile", "l"],
  };
  function peeks() {
    if (document.body.dataset.page !== "home") return;
    Object.entries(PEEK).forEach(([id, [k, f, side]]) => {
      const hd = document.querySelector(`#${id} .sec-hd`);
      if (!hd || hd.querySelector(".sec-sis")) return;
      const im = document.createElement("img");
      im.className = `sec-sis ${side}`;
      im.src = `assets/img/ex/${k}_${f}0.webp?v=11221818`;
      im.alt = "";
      im.setAttribute("aria-hidden", "true");
      ((matchMedia("(min-width:1024px)").matches && hd.querySelector(".en")) || hd).prepend(im);
    }); /* パソコンは、英語の見出しのすぐ横に、いつも同じすき間で置く */
    /* お知らせのいちばん上に NEW */
    const n1 = $("#news .news-item");
    if (n1 && !n1.querySelector(".wow-new")) {
      const b = document.createElement("span");
      b.className = "wow-new";
      b.textContent = "NEW";
      n1.append(b);
    }
    /* 「こんな人ほど」：画面に入ったら、チェックが1つずつ入る（自分ごとにする） */
    const fl = $("#fit .fit-list");
    if (fl && !fl.dataset.tick) {
      fl.dataset.tick = "1";
      fl.classList.add("wow-tick");
      new IntersectionObserver(
        (es, o) =>
          es.forEach((e) => {
            if (!e.isIntersecting) return;
            o.disconnect();
            $$("li", fl).forEach((li, i) =>
              setTimeout(
                () => {
                  li.classList.add("ticked");
                  sfx("pop");
                },
                250 + i * 280,
              ),
            );
          }),
        { threshold: 0.4 },
      ).observe(fl);
    }
    /* お題：画面に入ったら、カードが1枚ずつ飛び出す */
    const om = $("#odai .odai-mini");
    if (om && !om.dataset.pop) {
      om.dataset.pop = "1";
      om.classList.add("wow-cards");
      new IntersectionObserver(
        (es, o) =>
          es.forEach((e) => {
            if (!e.isIntersecting) return;
            o.disconnect();
            $$("li", om).forEach((li, i) => setTimeout(() => li.classList.add("in"), i * 70));
          }),
        { threshold: 0.3 },
      ).observe(om);
    }
  }

  const init = () => {
    opening();
    peeks();
    cutWatch();
    numWatch();
    countdown();
  };
  init();
  setInterval(countdown, 1000);
  addEventListener("ow:page", () => {
    peeks();
    cutWatch();
    numWatch();
    countdown();
  });
})();
