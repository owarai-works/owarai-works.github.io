/* =========================================================
   漫画プレーヤー（第1話）
   ゲームの漫画（index.html の comicRead）と同じコマ送り。ゲームの漫画を直したら、下の4つをいっしょに入れかえる
   （声の秒数とコマのデータが対になっているため）
   ・絵 assets/comic/e01.webp（4ページ縦並び 688×4096）
   ・声 k01.mp3、音楽 bgm01.mp3、効果音 se/
   ・コマのデータ e01.json（ゲームの COMIC_KOMA[1]）
       [x, y, 幅, 高さ, [[声の始まりの秒, 長さ, ナレーション枠の x, y, 幅, 高さ], …], 演出の字, カメラ, [[x, y, 幅, 高さ, 効果音], …], 消す演出]
   読んでいるあいだはホームページの BGM を止め、閉じたら続きから流す
   ========================================================= */
(() => {
  if (window.__owComic) return;
  window.__owComic = true;
  const V = "?v=2912",
    PH = 1024,
    SRC = "assets/comic/e01.webp" + V,
    TITLE = "第1話「跡継ぎ宣言」";
  const COLORS = ["#ff5d8f", "#ffd34d", "#5ec8ff", "#7be0a8", "#c58bff"];
  const $ = (s, r = document) => r.querySelector(s);
  let data = null,
    ov = null,
    bgm = null,
    bgmG = null,
    bgmOn = true,
    bgmWas = false,
    isOpen = false,
    ready = false,
    session = 0;
  let pg = 0,
    ki = 0,
    paused = false,
    ended = false,
    gen = 0,
    timer = 0,
    voSrc = null,
    ts = [],
    se = [],
    seK = [],
    G = null,
    lastLaugh = 0;
  let El, Im, Sp, Lay, Tint, Sl, FxL, Fl, Turn, Nx, Stamp;

  /* ---------- 音（ゲームと同じ作り：声と効果音 → 音の天井 → スピーカー） ---------- */
  let AC = null,
    master = null,
    NB = null,
    voBuf = null;
  const SB = {};
  const ac = () => {
    if (!AC) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      AC = new C();
      const c = AC.createDynamicsCompressor();
      c.threshold.value = -14;
      c.ratio.value = 6;
      c.attack.value = 0.002;
      c.release.value = 0.12;
      master = AC.createGain();
      master.connect(c);
      c.connect(AC.destination);
    }
    if (AC.state !== "running") AC.resume().catch(() => {});
    return AC;
  };
  const load = (u) =>
    fetch(u)
      .then((r) => {
        if (!r.ok) throw 0;
        return r.arrayBuffer();
      })
      .then((x) => new Promise((ok, ng) => AC.decodeAudioData(x, ok, ng)));
  const tone = (f, d, type = "sine", vol = 0.3, at = 0, to = 0) => {
    if (!ac()) return;
    const t = AC.currentTime + at,
      o = AC.createOscillator(),
      g = AC.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + d + 0.02);
  };
  const noise = (d, freq, q = 1, vol = 0.5, at = 0, type = "bandpass") => {
    if (!ac()) return;
    if (!NB) {
      NB = AC.createBuffer(1, AC.sampleRate * 1.2, AC.sampleRate);
      const c = NB.getChannelData(0);
      for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1;
    }
    const t = AC.currentTime + at,
      s = AC.createBufferSource(),
      f = AC.createBiquadFilter(),
      g = AC.createGain();
    s.buffer = NB;
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f);
    f.connect(g);
    g.connect(master);
    s.start(t, Math.random() * 0.5);
    s.stop(t + d + 0.02);
  };
  const seLoad = (n) =>
    SB[n] ||
    (SB[n] = load(`assets/comic/se/${n}.mp3${V}`).catch((e) => {
      delete SB[n];
      throw e;
    }));
  const file = (n, vol = 1, keep = false) => {
    if (!ac()) return;
    const H = {
      stop() {
        H.off = true;
        try {
          H.src && H.src.stop();
        } catch {
          /* 音が出せなくても続ける */
        }
      },
    };
    (keep ? seK : se).push(H);
    seLoad(n)
      .then((b) => {
        if (H.off || !isOpen) return;
        const s = AC.createBufferSource(),
          g = AC.createGain();
        s.buffer = b;
        g.gain.value = vol * 0.6;
        s.connect(g);
        g.connect(master);
        s.start();
        H.src = s;
      })
      .catch(() => {});
  };
  const hyoshigi = () => {
    tone(1900, 0.09, "triangle", 0.5);
    tone(2850, 0.05, "sine", 0.25);
    noise(0.04, 3200, 2, 0.45);
  };
  const SND = {
    don: () => {
      file("taiko");
      tone(70, 0.6, "sine", 0.5, 0, 38);
    },
    pan: () => {
      hyoshigi();
      noise(0.06, 3000, 1, 0.45);
    },
    bishi: () => {
      noise(0.13, 4200, 0.8, 0.5, 0, "highpass");
      tone(1900, 0.09, "triangle", 0.2, 0, 600);
    },
    zuko: () => {
      tone(620, 0.5, "triangle", 0.26, 0, 110);
      noise(0.18, 420, 1, 0.5, 0.48);
    },
    gaan: () => {
      tone(98, 1.3, "sawtooth", 0.16);
      tone(104, 1.3, "sawtooth", 0.14);
      tone(147, 1.3, "square", 0.07);
    },
    doki: () => file("heart1"),
    bachi: () => {
      noise(0.7, 1800, 4, 0.22);
      noise(0.7, 150, 1, 0.3, 0, "lowpass");
    },
    dash: () => [0, 0.08, 0.16, 0.24, 0.32, 0.4].forEach((d) => noise(0.05, 900, 2, 0.35, d)),
    pin: () => [0, 0.15, 0.3, 0.45].forEach((d) => tone(2000, 0.08, "square", 0.1, d)),
    clap: () => file("clap", 0.55, true),
    laugh: () => {
      if (Date.now() - lastLaugh < 3500) return;
      lastLaugh = Date.now();
      file("laugh" + (1 + Math.floor(Math.random() * 4)), 0.5, true);
    },
    tiny: () => noise(0.05, 2500, 2, 0.3),
    kira: () => file("kira1"),
    rumble: () => {
      file("taiko", 0.7);
      noise(0.9, 110, 1, 0.55, 0, "lowpass");
    },
  };
  const snd0 = (k) => {
    try {
      (SND[k] || (() => {}))();
    } catch {
      /* 音が出せなくても続ける */
    }
  };
  /* 音楽：声のあいだは半分にする（ゲームの duck） */
  const bgmLv = (d) => {
    const v = bgmOn ? (window.owVol ? owVol() : 0.5) * (d ? 0.5 : 1) : 0;
    if (bgmG) bgmG.gain.setTargetAtTime(v, AC.currentTime, 0.15);
    else if (bgm) bgm.volume = Math.min(1, v);
  };

  /* ---------- 絵の動き（ゲームの kmTf・kmPaint・kmFx） ---------- */
  const later = (ms, f) => {
    const g = gen;
    ts.push(
      setTimeout(() => {
        if (g === gen && isOpen) f();
      }, ms),
    );
  };
  const re = (el, c) => {
    el.classList.remove(c);
    void el.offsetWidth;
    el.classList.add(c);
  };
  const tf = (sc, cx, cy, dur) => {
    if (!G) return;
    const T = `translate(${G.sw / 2 - cx * sc}px,${G.sh / 2 - cy * sc}px) scale(${sc})`;
    [Im, Lay].forEach((e) => {
      e.style.transition = dur == null ? "" : `transform ${dur}s cubic-bezier(.4,0,.3,1)`;
      e.style.transform = T;
    });
  };
  const box = (l, t, w, h) =>
    Object.assign(Sp.style, { left: l + "px", top: t + "px", width: w + "px", height: h + "px" });
  const part = (cls, x, y, css = {}) => {
    const d = document.createElement("i");
    d.className = cls;
    d.style.left = x + "px";
    d.style.top = y + "px";
    Object.entries(css).forEach(([k, v]) =>
      d.style.setProperty(
        k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase()),
        v,
      ),
    );
    FxL.appendChild(d);
    setTimeout(() => d.remove(), 2600);
  };
  const clean = () => {
    ts.forEach(clearTimeout);
    ts = [];
    se.forEach((h) => h.stop());
    se = [];
    Lay.textContent = "";
    FxL.textContent = "";
    Nx.hidden = true;
    Tint.className = "cmk-tint";
    Fl.classList.remove("dk");
    Im.style.filter = "";
    El.classList.remove("shz", "shk", "shi", "sht", "shu", "shl");
    Stamp.classList.remove("on");
  };
  const stop = () => {
    clearTimeout(timer);
    timer = 0;
    gen++;
    clean();
    if (voSrc) {
      try {
        voSrc.onended = null;
        voSrc.stop();
      } catch {
        /* 音が出せなくても続ける */
      }
      voSrc = null;
    }
    bgmLv(false);
  };
  const isLast = () => pg === data.length - 1 && ki === data[pg].length - 1;
  function paint(anim) {
    const [x, y, w, h] = data[pg][ki],
      sw = El.clientWidth,
      sh = El.clientHeight;
    if (!sw || !sh) return;
    const s = Math.min((sw * 0.94) / w, (sh * 0.94) / h, 3.2),
      Y = pg * PH + y;
    El.classList.toggle("now", !anim);
    G = { s, x, y: Y, w, h, sw, sh };
    tf(s, x + w / 2, Y + h / 2);
    box(sw / 2 - (w * s) / 2, sh / 2 - (h * s) / 2, w * s, h * s);
    if (!anim) {
      void El.offsetWidth;
      El.classList.remove("now");
    }
    $(".cmp-no", ov).textContent = `${pg + 1} / ${data.length}`;
    $(".cmp-back", ov).disabled = !pg && !ki;
    $(".cmp-go", ov).textContent = isLast() ? "つづきへ" : "次へ";
  }
  function fxRun(K, turned) {
    const { s, x, y, w, h, sw, sh } = G,
      fx = K[5] || "",
      cam = K[6] || "",
      sf = K[7] || [],
      mu = K[8] || "",
      R = { l: sw / 2 - (w * s) / 2, t: sh / 2 - (h * s) / 2, w: w * s, h: h * s },
      noSf = !sf.some((q) => q[4]);
    /* コマごとに消す演出：C 拍手・K キラーン（音と星）・F 紙吹雪・L 笑い声・T 太鼓。小文字は足す（c 拍手・h 笑い声） */
    const snd = (k) => {
      if (
        (mu.includes("C") && k === "clap") ||
        (mu.includes("K") && k === "kira") ||
        (mu.includes("L") && k === "laugh") ||
        (mu.includes("T") && (k === "don" || k === "rumble"))
      )
        return;
      snd0(k);
    };
    const confetti = (n, d0, d1) => {
      if (!mu.includes("F"))
        for (let i = 0; i < n; i++)
          part("kp-cf", R.l + R.w * Math.random(), R.t - 20, {
            animationDelay: d0 + Math.random() * d1 + "s",
            "--c": COLORS[i % 5],
            "--fall": R.h + 40 + "px",
          });
    };
    if (turned) {
      re(Turn, "on");
      noise(0.09, 2600, 0.6, 0.2);
      noise(0.05, 5200, 1, 0.1, 0.05, "highpass");
    }
    if (fx.includes("f")) Im.style.filter = "sepia(.85) contrast(.95) brightness(1.03)";
    if (cam === "p") later(560, () => tf(s * 1.08, x + w / 2, y + h / 2, 3.4)); /* 顔のアップ＝ゆっくり寄る */
    if (cam === "t" && h > w * 1.15) {
      const s2 = Math.min(s * 1.6, (sw * 0.96) / w),
        vh = sh / s2; /* 縦長＝足もとから顔へ */
      later(520, () => {
        tf(s2, x + w / 2, y + h - vh / 2, 0.45);
        box(sw / 2 - (w * s2) / 2, 0, w * s2, sh);
        later(520, () => {
          tf(s2, x + w / 2, y + vh / 2, 1.8);
          later(2000, () => {
            tf(s, x + w / 2, y + h / 2, 0.7);
            box(R.l, R.t, R.w, R.h);
          });
        });
      });
    }
    later(480, () => {
      sf.forEach((q, i) =>
        later(i * 260, () => {
          if (q[4]) snd(q[4]);
        }),
      );
      const one = (c, f) => {
        if (fx.includes(c)) f();
      };
      one("z", () => {
        re(El, "shz");
        if (noSf) snd("zuko");
      });
      one("k", () => {
        re(Fl, "on");
        re(El, "shk");
        if (noSf) snd("bishi");
      });
      one("i", () => {
        re(Fl, "on");
        re(El, "shi");
        if (noSf) snd("don");
      });
      one("s", () => {
        Tint.classList.add("s");
        re(El, "sht");
        if (noSf) snd("gaan");
      });
      one("a", () => {
        Tint.classList.add("a");
        for (let i = 0; i < 2; i++)
          part("kp-ag", R.l + R.w * (0.15 + 0.6 * Math.random()), R.t + R.h * (0.08 + 0.25 * Math.random()), {
            animationDelay: i * 0.25 + "s",
          });
      });
      one("w", () => {
        snd("kira");
        if (!fx.includes("l")) snd("clap");
        if (!mu.includes("K"))
          for (let i = 0; i < 10; i++)
            part("kp-st", R.l + R.w * Math.random(), R.t + R.h * Math.random(), {
              animationDelay: Math.random() * 0.6 + "s",
            });
        confetti(26, 0, 0.7);
      });
      one("u", () => {
        re(Sl, "on");
        re(El, "shu");
      });
      one("d", () => {
        for (let i = 0; i < 3; i++)
          part("kp-sw", R.l + R.w * (0.2 + 0.6 * Math.random()), R.t + R.h * (0.1 + 0.3 * Math.random()), {
            animationDelay: i * 0.3 + "s",
          });
      });
      one("r", () => {
        Fl.classList.add("dk");
        re(Fl, "on");
        later(400, () => Fl.classList.remove("dk"));
        part("kp-bolt", R.l + R.w * (0.1 + 0.7 * Math.random()), R.t);
        snd("rumble");
      });
      one("t", () => re(El, "sht"));
      one("g", () => {
        snd("clap");
        part("kp-up", R.l, R.t, { width: R.w + "px", height: R.h + "px" });
        confetti(16, 0.5, 0.8);
      });
      one("l", () => {
        re(El, "shl");
        if (!sf.some((q) => q[4] === "laugh" || q[4] === "clap")) snd("laugh");
      });
      if (mu.includes("h")) {
        lastLaugh = 0;
        snd0("laugh");
      }
      if (mu.includes("c")) snd0("clap");
    });
  }
  /* 声が出ているナレーションの枠を光らせる */
  const bubble = (c) => {
    if (c.length < 6 || !c[4] || c[4] * c[5] > G.w * G.h * 0.5) return null;
    const [, , x, y, w, h] = c,
      d = document.createElement("i"),
      Y = pg * PH + y;
    d.className = "cmk-bub";
    Object.assign(d.style, {
      left: x + "px",
      top: Y + "px",
      width: w + "px",
      height: h + "px",
      backgroundImage: `url("${Im.src}")`,
      backgroundPosition: `${-x}px ${-Y}px`,
    });
    Lay.appendChild(d);
    return d;
  };

  /* ---------- コマを進める ---------- */
  function play(turned) {
    stop();
    if (paused || !G) return;
    const g = gen,
      K = data[pg][ki],
      L = K[4] || [];
    fxRun(K, turned);
    const auto = (ms) => {
      timer = setTimeout(() => {
        if (g !== gen) return;
        if (isLast()) return lastShow();
        step(1);
      }, ms);
    };
    if (!L.length) return auto(K[6] === "t" ? 3300 : 1700);
    let bub = null,
      i = 0;
    const off = () => {
      if (bub) {
        const b = bub;
        bub = null;
        b.classList.add("off");
        setTimeout(() => b.remove(), 350);
      }
    };
    const run = (B) => {
      if (g !== gen) return;
      const one = () => {
        if (g !== gen) return;
        off();
        if (i >= L.length) {
          bgmLv(false);
          return auto(900);
        }
        const c = L[i++];
        bub = bubble(c);
        if (!B) {
          timer = setTimeout(one, c[1] * 1000 + 300);
          return;
        }
        const s = AC.createBufferSource(),
          v = AC.createGain();
        s.buffer = B;
        v.gain.value = 1.15;
        s.connect(v);
        v.connect(master);
        bgmLv(true);
        s.onended = () => {
          if (voSrc === s) voSrc = null;
          if (g === gen) timer = setTimeout(one, 250);
        };
        voSrc = s;
        s.start(0, c[0], c[1]);
      };
      timer = setTimeout(one, 420);
    };
    voice().then(run, () => run(null));
  }
  const voice = () =>
    ac()
      ? voBuf ||
        (voBuf = load("assets/comic/k01.mp3" + V).catch((e) => {
          voBuf = null;
          throw e;
        }))
      : Promise.reject(0);
  function step(d) {
    if (!ready || ended) return;
    const p0 = pg;
    if (d > 0) {
      if (isLast()) return finish();
      if (ki < data[pg].length - 1) ki++;
      else {
        pg++;
        ki = 0;
      }
    } else {
      if (!pg && !ki) return;
      if (ki > 0) ki--;
      else {
        pg--;
        ki = data[pg].length - 1;
      }
    }
    paint(true);
    play(pg !== p0);
  }
  /* 最後のコマ：ゲームと同じ「つづく」のはんこと、次回の予告 */
  function lastShow() {
    hyoshigi();
    const bot = G.sh / 2 + (G.h * G.s) / 2,
      top = Math.min(Math.max(bot + 14, G.sh * 0.62), G.sh - 150);
    Object.assign(Nx.style, { top: top + "px", height: Math.max(130, G.sh - 12 - top) + "px" });
    Stamp.style.bottom = Math.max(G.sh - top + 8, G.sh * 0.12) + "px";
    Nx.hidden = false;
    re(Stamp, "on");
    later(5000, finish);
  }
  function finish() {
    stop();
    ended = true;
    show(false);
    window.owTrack && owTrack("comic_end", { ep: 1 });
  }
  const show = (on) => {
    $(".cmp-stage", ov).hidden = !on;
    $(".cmp-bar", ov).hidden = !on;
    $(".cmp-pause", ov).hidden = !on;
    $(".cmp-end", ov).hidden = on;
  };
  const ICO = {
    play: `<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 1L13 7L2 13Z"/></svg>`,
    stop: `<svg viewBox="0 0 14 14" aria-hidden="true"><rect x="2" y="1" width="3.6" height="12" rx=".8"/><rect x="8.4" y="1" width="3.6" height="12" rx=".8"/></svg>`,
  };
  const setPause = (v) => {
    paused = v;
    const b = $(".cmp-pause", ov);
    b.innerHTML = v ? ICO.play : ICO.stop;
    b.classList.toggle("on", v);
    b.setAttribute("aria-label", v ? "再生" : "一時停止");
  };
  const setBgm = (v) => {
    bgmOn = v;
    const b = $(".cmp-bgm", ov);
    b.classList.toggle("on", v);
    b.setAttribute("aria-pressed", v);
    $("small", b).textContent = "BGM " + (v ? "ON" : "OFF");
    bgmLv(!!voSrc);
  };
  const start = () => {
    ended = false;
    pg = ki = 0;
    show(true);
    setPause(false);
    paint(false);
    play();
  };

  function build() {
    ov = document.createElement("div");
    ov.className = "cmp";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-label", "漫画 " + TITLE);
    ov.innerHTML = `<div class="cmp-top"><span class="cmp-tt"><b>${TITLE}</b><button type="button" class="cmp-bgm">♪<small></small></button></span><button type="button" class="cmp-r cmp-pause"></button><button type="button" class="cmp-r cmp-x" aria-label="閉じる">×</button></div>
      <div class="cmp-stage"><div class="cmk"><img alt="漫画 第1話のページ"><div class="cmk-lay"></div><i class="cmk-sp"></i><i class="cmk-tint"></i><i class="cmk-sl"></i><div class="cmk-fx"></div><i class="cmk-fl"></i><i class="cmk-turn"></i><div class="cmk-nx tap" hidden><i></i><b>次回 第2話『朝ごはん戦争』</b><small>🔒 つづきはアプリで</small></div><b class="cmk-stamp">つづく</b></div></div>
      <div class="cmp-bar"><button type="button" class="cmp-go">次へ</button><span class="cmp-no"></span><button type="button" class="cmp-back">前へ</button></div>
      <div class="cmp-end" hidden><b>このあと、どうなる──！？</b><p>第2話「朝ごはん戦争」から先は、アプリで読めます。<br>全30話、<b>フルボイス・自動コマ送り</b>で！</p><div class="cmp-store"></div><button type="button" class="cmp-again">▶ もう一度見る</button></div>`;
    document.body.append(ov);
    El = $(".cmk", ov);
    [Im, Lay, Sp, Tint, Sl, FxL, Fl, Turn, Nx, Stamp] = [
      "img",
      ".cmk-lay",
      ".cmk-sp",
      ".cmk-tint",
      ".cmk-sl",
      ".cmk-fx",
      ".cmk-fl",
      ".cmk-turn",
      ".cmk-nx",
      ".cmk-stamp",
    ].map((s) => $(s, El));
    $("i", Nx).style.backgroundImage = "url(assets/img/cm_th02.webp)";
    if (window.storeHTML) $(".cmp-store", ov).innerHTML = storeHTML("lg");
    $(".cmp-x", ov).onclick = close;
    $(".cmp-bgm", ov).onclick = () => setBgm(!bgmOn);
    /* 漫画は右から左へ読むので、左＝次・右＝前（ゲームと同じならび） */
    $(".cmp-go", ov).onclick = () => step(1);
    $(".cmp-back", ov).onclick = () => step(-1);
    $(".cmp-stage", ov).onclick = () => step(1);
    Nx.onclick = (e) => {
      e.stopPropagation();
      finish();
    };
    $(".cmp-pause", ov).onclick = () => {
      if (!ready || ended) return;
      setPause(!paused);
      if (paused) {
        stop();
        bgm.pause();
      } else {
        bgm.play().catch(() => {});
        paint(true);
        play();
      }
    };
    $(".cmp-again", ov).onclick = () => {
      bgm.play().catch(() => {});
      start();
    };
    addEventListener("keydown", (e) => {
      if (!isOpen) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") step(1);
      else if (e.key === "ArrowRight") step(-1);
    });
    addEventListener("resize", () => {
      if (isOpen && ready && !ended) {
        paint(false);
        play();
      }
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && isOpen && ready && !ended && !paused) {
        setPause(true);
        stop();
        bgm.pause();
      }
    });
  }

  async function open() {
    ac(); /* 押したその場で音を出せるように */
    if (!ov) build();
    try {
      bgmWas = !!(window.owBgm && owBgm.hush && owBgm.hush());
    } catch {
      bgmWas = false;
    }
    if (!bgm) {
      bgm = new Audio("assets/comic/bgm01.mp3" + V);
      bgm.loop = true;
      bgm.preload = "auto";
      try {
        bgmG = AC.createGain();
        bgmG.gain.value = 0;
        AC.createMediaElementSource(bgm).connect(bgmG);
        bgmG.connect(AC.destination);
      } catch {
        bgmG = null;
      }
    }
    const me = ++session;
    isOpen = true;
    ready = false;
    setBgm(true);
    setPause(false);
    show(true);
    ended = false;
    bgm.currentTime = 0;
    bgm.play().catch(() => {});
    ov.classList.add("open");
    document.documentElement.classList.add("cmp-lock");
    $(".cmp-x", ov).focus({ preventScroll: true });
    window.owTrack && owTrack("comic_play", { ep: 1 });
    El.classList.add("wait");
    voice().catch(() => {});
    ["taiko", "heart1", "kira1", "clap"].forEach((n) => ac() && seLoad(n).catch(() => {}));
    if (!Im.src) Im.src = SRC;
    try {
      if (!data) data = await (await fetch("assets/comic/e01.json" + V)).json();
      await (Im.decode
        ? Im.decode()
        : new Promise((r) => {
            if (Im.complete) r();
            else Im.onload = r;
          }));
    } catch {
      if (me === session && !Im.naturalWidth) {
        Im.removeAttribute("src");
        close();
      }
      if (!data || !Im.naturalWidth) return;
    }
    if (me !== session || !isOpen) return;
    El.classList.remove("wait");
    ready = true;
    start();
  }

  function close() {
    if (!isOpen) return;
    stop();
    isOpen = false;
    ready = false;
    session++;
    seK.forEach((h) => h.stop());
    seK = [];
    if (bgm) bgm.pause();
    ov.classList.remove("open");
    document.documentElement.classList.remove("cmp-lock");
    if (bgmWas && window.owBgm) {
      bgmWas = false;
      try {
        owBgm.resume();
      } catch {
        /* 音が出せなくても続ける */
      }
    }
  }

  document.addEventListener(
    "click",
    (e) => {
      const b = e.target.closest && e.target.closest("[data-comic-play]");
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      open();
    },
    true,
  );
})();
