/* =========================================================
   BGM と「ページの上へ戻る」ボタン
   ・ゲームのメニュー画面の曲を、ゲームと同じしくみ（Web Audio）で流す：
     頭とおしりの無音を切り、終わりの XF 秒を次の頭と重ねて、切れ目なくくり返す
   ・全体が読みこめるまでは最初の14秒だけの小さな版（HEAD）を先に鳴らし、用意できたら同じ位置からつなぐ
   ・ほかのファイルからは window.owBgm で動かす（site.js より後に読みこむ）
   ========================================================= */
(() => {
  if (window.owBgm || typeof document === "undefined") return;

  /* 1曲目はオープニングの歌（FULL）。そのあとは「開演のテーマ」3曲（LOOPS）をランダムにくり返す */
  const FULL = "assets/bgm/op.mp3";
  const HEAD = "assets/bgm/op_head.mp3";
  const LOOPS = ["assets/bgm/title.mp3", "assets/bgm/title2.mp3", "assets/bgm/title3.mp3"];
  const XF = 1.2; /* つなぎ目を重ねる秒数 */

  /* 覚えておく物の名前：ON/OFF と音量はずっと、曲と位置はタブを閉じるまで */
  const KEY = "ow-bgm";
  const VOLUME = "ow-bgm-vol";
  const POS = "ow-bgm-pos";
  const TRK = "ow-bgm-trk";
  const get = (store, key) => {
    try {
      return store.getItem(key);
    } catch {
      return null;
    }
  };
  const set = (store, key, value) => {
    try {
      store.setItem(key, value);
    } catch {
      /* 保存できない設定のブラウザでは、覚えないだけ */
    }
  };

  /* 音量（0〜1）。はじめはゲームと同じ 0.5 */
  const saved = parseFloat(get(localStorage, VOLUME));
  let VOL = isFinite(saved) ? Math.min(1, Math.max(0, saved)) : 0.5;

  /* ---------- ボタン ---------- */
  const AC = window.AudioContext || window.webkitAudioContext;
  const btn = document.createElement("button");
  btn.className = "bgm";
  btn.type = "button";
  btn.innerHTML = `<span class="bgm-disc" aria-hidden="true"></span><span class="bgm-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="bgm-txt"><small>BGM</small><b>OFF</b></span>`;
  document.body.append(btn);

  /* 音量つまみ（BGMボタンの左の🔊を押すと開く） */
  const vb = document.createElement("div");
  vb.className = "bgm-vol";
  vb.innerHTML = `<button type="button" class="bgm-vk" aria-label="音量を調節する" aria-expanded="false"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.5a5 5 0 010 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M18.5 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button><div class="bgm-vp" hidden><span>音量</span><input type="range" min="0" max="100" step="5" aria-label="BGMと効果音の音量"><b></b></div>`;
  document.body.append(vb);

  /* ページのいちばん上へ戻るボタン（音量ボタンの上） */
  const toTop = document.createElement("button");
  toTop.type = "button";
  toTop.className = "to-top";
  toTop.setAttribute("aria-label", "ページのいちばん上へ");
  toTop.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5l-7 7h4.5v7h5v-7H19z" fill="currentColor"/></svg>`;
  toTop.addEventListener("click", (e) => {
    e.stopPropagation();
    const root = document.documentElement;
    /* スマホのトップは1画面ずつ止まる設定なので、上へ動くあいだだけ外す */
    if (root.classList.contains("snap")) {
      root.style.scrollSnapType = "none";
      setTimeout(() => (root.style.scrollSnapType = ""), 900);
    }
    scrollTo({ top: 0, behavior: "smooth" });
  });
  vb.prepend(toTop);
  const showToTop = () => toTop.classList.toggle("on", scrollY > innerHeight * 0.6);
  addEventListener("scroll", showToTop, { passive: true });
  showToTop();

  const vr = vb.querySelector("input"),
    vp = vb.querySelector(".bgm-vp"),
    vk = vb.querySelector(".bgm-vk"),
    vt = vb.querySelector("b");
  const vpaint = () => {
    vr.value = Math.round(VOL * 100);
    vt.textContent = Math.round(VOL * 100);
    vr.style.setProperty("--p", VOL * 100 + "%");
  };
  vpaint();
  window.owVol = () => VOL;
  /* 開いたら3秒で自動で閉じる（さわっているあいだは閉じない） */
  let vT = 0,
    vHold = false;
  const vOpen = (on) => {
    vp.hidden = !on;
    vk.setAttribute("aria-expanded", on);
    clearTimeout(vT);
    if (on)
      vT = setTimeout(() => {
        if (!vHold) vOpen(false);
      }, 3000);
  };
  vk.addEventListener("click", (e) => {
    e.stopPropagation();
    vOpen(vp.hidden);
  });
  vr.addEventListener("input", () => {
    VOL = vr.value / 100;
    set(localStorage, VOLUME, VOL);
    vpaint();
    if (playing) ramp(VOL, 0.15);
    vOpen(true);
  });
  vp.addEventListener("pointerdown", () => {
    vHold = true;
    clearTimeout(vT);
  });
  addEventListener("pointerup", () => {
    if (vHold) {
      vHold = false;
      if (!vp.hidden) vOpen(true);
    }
  });
  vOpen(true); /* 最初から出しておいて、3秒で消える */
  document.addEventListener("click", (e) => {
    if (!vb.contains(e.target)) {
      vp.hidden = true;
      vk.setAttribute("aria-expanded", "false");
    }
  });

  /* ---------- 曲 ---------- */
  let on = get(localStorage, KEY) !== "0"; /* はじめから ON（OFF にした人だけ OFF） */
  let playing = false;
  let ac = null; /* AudioContext */
  let bus = null; /* 全体の音量 */
  let voices = []; /* いま鳴っている音（つなぎ目では2つ） */
  let cur = null; /* いちばん新しい音 */
  let timer = 0; /* 次の曲を用意する時計 */
  let gen = 0; /* 止めるたびに増やす番号。古い予約を無視するために使う */
  let full = null; /* FULL の読みこみ */
  let head = null; /* HEAD の読みこみ */
  let loopP = null; /* LOOPS の読みこみ */
  const loopTs = []; /* 読みこめた LOOPS */
  const tip = (txt) => {
    if (btn.querySelector(".bgm-tip")) return;
    const t = document.createElement("span");
    t.className = "bgm-tip";
    t.textContent = txt;
    btn.append(t);
    setTimeout(() => t.remove(), 6000);
  };
  const noTip = () => {
    const t = btn.querySelector(".bgm-tip");
    if (t) t.remove();
  };
  const paint = () => {
    btn.classList.toggle("on", on);
    btn.querySelector("b").textContent = on ? "ON" : "OFF";
    btn.setAttribute("aria-pressed", on);
    btn.setAttribute("aria-label", on ? "BGMを止める" : "BGMを流す");
  };
  /* 頭の無音（小さなノイズも）とおしりの無音を切る（ゲームの trimTrack と同じ） */
  const trim = (buf) => {
    const chs = [...Array(buf.numberOfChannels)].map((_, i) => buf.getChannelData(i)),
      n = buf.length,
      sr = buf.sampleRate,
      W = Math.round(sr * 0.05);
    const rms = (i) => {
      let q = 0,
        m = 0;
      for (const c of chs)
        for (let j = i; j < Math.min(n, i + W); j += 4) {
          q += c[j] * c[j];
          m++;
        }
      return Math.sqrt(q / Math.max(1, m));
    };
    let s = 0,
      e = n - 1;
    while (s < n - W && s < sr * 8 && !(rms(s) > 0.02 && rms(s + W) > 0.02)) s += Math.round(W / 5);
    if (s >= sr * 8) s = 0;
    while (s > 0 && chs.some((c) => Math.abs(c[s]) >= 0.03)) s--;
    s = Math.max(0, s - Math.round(sr * 0.01));
    while (e > s && chs.every((c) => Math.abs(c[e]) < 0.01)) e--;
    return { buf, start: s / sr, end: (e + 1) / sr };
  };
  const load = (src) =>
    fetch(src)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.arrayBuffer();
      })
      .then((a) => new Promise((res, rej) => ac.decodeAudioData(a, res, rej)))
      .then(trim);
  /* 1回分を鳴らし、終わる XF 秒前に次の1回を重ねて始める */
  const voice = (tr, when, fadeIn, g0, off = 0, loop = true) => {
    const len = tr.end - tr.start - off,
      g = ac.createGain(),
      n = ac.createBufferSource();
    n.buffer = tr.buf;
    n.connect(g);
    g.connect(bus);
    if (fadeIn) {
      g.gain.setValueAtTime(0, when);
      g.gain.linearRampToValueAtTime(1, when + fadeIn);
    } else g.gain.setValueAtTime(1, when);
    const endAt = when + len;
    g.gain.setValueAtTime(1, Math.max(when + (fadeIn || 0), endAt - XF));
    g.gain.linearRampToValueAtTime(0, endAt);
    n.start(when, tr.start + off, len);
    n.stop(endAt + 0.05);
    const v = { n, g, tr, t0: when, off };
    voices.push(v);
    n.onended = () => {
      voices = voices.filter((x) => x !== v);
    };
    cur = v;
    if (loop) {
      clearTimeout(timer);
      timer = setTimeout(
        () => {
          if (g0 !== gen || !playing) return;
          /* 次の曲は、いまの曲と別の物からランダムに選ぶ */
          const ready = loopTs.map((track, i) => ({ track, i })).filter((x) => x.track);
          const others = ready.filter((x) => x.track !== tr);
          const list = others.length ? others : ready;
          const next = list[Math.floor(Math.random() * list.length)];
          if (next) set(sessionStorage, TRK, "loop" + next.i);
          voice(next ? next.track : tr, endAt - XF, XF, g0);
        },
        Math.max(0, (endAt - XF - ac.currentTime - 1.5) * 1000),
      );
    }
    return v;
  };
  const stopVoices = (t = 0.08) => {
    const now = ac.currentTime;
    voices.forEach((v) => {
      try {
        v.g.gain.cancelScheduledValues(now);
        v.g.gain.setValueAtTime(v.g.gain.value, now);
        v.g.gain.linearRampToValueAtTime(0, now + t);
        v.n.stop(now + t + 0.02);
      } catch {
        /* 音が出せなくても続ける */
      }
    });
  };
  const posNow = () => {
    if (!cur || !ac) return 0;
    const L = cur.tr.end - cur.tr.start;
    return Math.max(0, cur.off + (ac.currentTime - cur.t0)) % L;
  };
  const ramp = (to, s = 0.9) => {
    if (!bus) return;
    const now = ac.currentTime;
    bus.gain.cancelScheduledValues(now);
    bus.gain.setValueAtTime(bus.gain.value, now);
    bus.gain.linearRampToValueAtTime(to, now + s);
  };
  /* iPhone 用：タップの中で、音のない音を一瞬鳴らして音を出せる状態にする */
  const unlock = () => {
    try {
      const b = ac.createBuffer(1, 1, 22050),
        s = ac.createBufferSource();
      s.buffer = b;
      s.connect(ac.destination);
      s.start(0);
    } catch {
      /* 音が出せなくても続ける */
    }
  };
  const prepare = () => {
    if (!ac) {
      ac = new AC();
      bus = ac.createGain();
      bus.gain.value = 0;
      bus.connect(ac.destination);
    }
    unlock();
  };
  const play = async () => {
    if (!AC) return false;
    prepare();
    /* タップ前の resume() は返事がずっと来ないことがあるので、0.3秒で見切る */
    if (ac.state !== "running")
      await Promise.race([ac.resume().catch(() => {}), new Promise((r) => setTimeout(r, 300))]);
    if (ac.state !== "running") return false; /* ブラウザに止められた */
    if (playing) return true;
    playing = true;
    const g0 = ++gen;
    ramp(VOL, 1.2);
    noTip();
    btn.classList.remove("wait");
    paint();
    const startAt = +get(sessionStorage, POS) || 0; /* ほかのページから来たら、続きから */
    if (!loopP)
      loopP = Promise.all(
        LOOPS.map((u, i) =>
          load(u)
            .then((t) => (loopTs[i] = t))
            .catch(() => null),
        ),
      );
    const tk = /^loop(\d?)$/.exec(get(sessionStorage, TRK) || "");
    if (tk) {
      await loopP;
      const t = loopTs[+tk[1] || 0] || loopTs.find(Boolean);
      if (g0 !== gen) return true;
      if (t) {
        const L = t.end - t.start;
        voice(t, ac.currentTime + 0.02, 0.6, g0, startAt % L);
        return true;
      }
    }
    if (!full)
      full = load(FULL)
        .then((t) => {
          t.isOp = true;
          return t;
        })
        .catch((e) => {
          full = null;
          throw e;
        });
    if (!head && !startAt) head = load(HEAD).catch(() => null);
    let w = null;
    try {
      w = await Promise.race([
        full.then((t) => ({ f: t })),
        ...(head ? [head.then((t) => (t ? { h: t } : new Promise(() => {})))] : []),
      ]);
    } catch {
      playing = false;
      return false;
    }
    if (g0 !== gen) return true;
    if (w.f) {
      const L = w.f.end - w.f.start;
      voice(w.f, ac.currentTime + 0.02, 0.6, g0, startAt % L);
      return true;
    }
    /* 先に小さな版を鳴らし、全体が来たら同じ位置からつなぎかえる */
    const h = w.h;
    h.isOp = true;
    const t0 = ac.currentTime + 0.02;
    voice(h, t0, 0.4, g0, 0, false);
    full
      .then((t) => {
        if (g0 !== gen || !playing) return;
        const now = ac.currentTime,
          el = now + 0.06 - t0;
        const off = el < h.end - h.start - XF ? Math.max(0, h.start + el - t.start) : 0;
        stopVoices(0.08);
        voice(t, now + 0.06, off ? 0.05 : 0.4, g0, off);
      })
      .catch(() => {});
    return true;
  };
  const stop = () => {
    if (!playing) return;
    playing = false;
    gen++;
    clearTimeout(timer);
    ramp(0, 0.4);
    setTimeout(() => {
      if (!playing) stopVoices(0.05);
    }, 450);
  };
  /* ブラウザに止められたら、画面をタップ（クリック・キー）するたびに試し、鳴ったらやめる。
     スマホは「指をはなした時（touchend・click）」でないと音を出せないので、いろいろな合図で試す */
  const EV = ["click", "touchend", "pointerup", "mousedown", "keydown"];
  const offWait = () => EV.forEach((t) => removeEventListener(t, tryTap, true));
  function tryTap(e) {
    /* BGM ボタンそのものは click で扱う */
    if (e.target.closest?.(".bgm,.modal")) return;
    if (!on || playing) return offWait();
    play().then((ok) => {
      if (ok) offWait();
    });
  }
  const start = () => {
    EV.forEach((t) => addEventListener(t, tryTap, true)); /* 先に待っておく（鳴ったら外す） */
    play().then((ok) => {
      if (ok) {
        offWait();
        btn.classList.remove("wait");
        return;
      }
      /* ブラウザに止められた（タップ前は音を出せない決まり）：ボタンを「タップで再生」に。
         この訪問で最初の1回だけ、どのページでも「タップでBGMスタート」の幕を出す（トップは開演の幕があるので出さない） */
      btn.classList.add("wait");
      btn.querySelector("b").textContent = "TAP";
      const seen = get(sessionStorage, "ow-curtain") === "1";
      if (!seen && document.body.dataset.page !== "home") gate();
      setTimeout(() => {
        if (on && !playing) tip("♪ どこかをタップすると曲が流れます");
      }, 1500);
    });
  };
  function gate() {
    set(sessionStorage, "ow-curtain", "1");
    const g = document.createElement("div");
    g.className = "og-gate";
    g.setAttribute("role", "dialog");
    g.setAttribute("aria-label", "BGMを流す");
    g.innerHTML = `<div class="og-box"><img src="assets/img/logo.webp" alt=""><button type="button" class="og-go">♪ タップで開演！</button><button type="button" class="og-mute">音なしで見る</button></div>`;
    document.body.append(g);
    const close = (snd) => {
      if (snd) {
        play().then((ok) => {
          if (ok) offWait();
        });
      } else {
        on = false;
        set(localStorage, KEY, "0");
        paint();
        offWait();
      }
      g.classList.add("out");
      setTimeout(() => g.remove(), 450);
    };
    g.querySelector(".og-go").onclick = () => close(true);
    g.querySelector(".og-mute").onclick = (e) => {
      e.stopPropagation();
      close(false);
    };
    g.onclick = (e) => {
      if (e.target !== g) return;
      close(true);
      /* 幕のまわり（箱の外）を押したときは、幕の下のリンクやボタンも押したことにする（1回目のクリックが消えないように） */
      g.style.pointerEvents = "none";
      const u = document.elementFromPoint(e.clientX, e.clientY),
        t = u && u.closest("a[href],button,summary,[role=tab]");
      if (t && !g.contains(t)) setTimeout(() => t.click(), 0);
    };
  }
  /* ---------- ほかのファイルから使う口 ----------
     opPos：オープニングの歌の位置（秒。鳴っていなければ -1） / prime：タップの中で音の準備だけする
     hush：いったん止める（鳴っていたら true） / resume：hush の続きから流す */
  window.owBgm = {
    isOn: () => on,
    opPos: () => (playing && cur && cur.tr.isOp && ac ? cur.tr.start + posNow() : -1),
    start: () => {
      if (on) start();
    },
    prime: () => {
      if (!AC || !on) return;
      prepare();
      ac.resume().catch(() => {});
    },
    hush: () => {
      const w = playing;
      stop();
      return w;
    },
    resume: () => {
      if (on && !playing) play();
    },
    play: () => {
      if (on)
        play().then((ok) => {
          if (ok) offWait();
        });
    },
    off: () => {
      if (!on) return;
      on = false;
      set(localStorage, KEY, "0");
      paint();
      stop();
      offWait();
    },
  };
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    noTip();
    /* ON なのにまだ鳴っていない（ブラウザに止められた）ときは、流すだけ */
    if (on && !playing) {
      play();
      return;
    }
    on = !on;
    set(localStorage, KEY, on ? "1" : "0");
    paint();
    owTrack("bgm_toggle", { on });
    if (on) start();
    else stop();
  });
  addEventListener("pagehide", () => {
    set(sessionStorage, POS, playing ? posNow() : 0);
  });
  /* 動画を見るあいだは小さく */
  document.addEventListener(
    "play",
    (e) => {
      if (e.target.tagName === "VIDEO" && !e.target.muted && playing) ramp(VOL * 0.15, 0.4);
    },
    true,
  );
  document.addEventListener(
    "pause",
    (e) => {
      if (e.target.tagName === "VIDEO" && !e.target.muted && playing) ramp(VOL, 0.6);
    },
    true,
  );
  paint();
  if (window.OW_PREP) return; /* 準備中の幕のあいだは曲を流さない */
  /* トップは、開演の演出が終わるまで鳴らさない（wow.js が終わりに鳴らす）。開き直したら曲は頭から */
  const isHome = document.body.dataset.page === "home";
  if (isHome) {
    set(sessionStorage, POS, 0);
    set(sessionStorage, TRK, "");
  }
  if (on && !isHome) start();
  else if (!on && get(sessionStorage, "ow-bgm-tip") !== "1") {
    set(sessionStorage, "ow-bgm-tip", "1");
    tip("♪ ゲームの曲を流せます");
  }
})();
