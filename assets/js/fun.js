/* =========================================================
   見ているだけで楽しい演出
   1) 背景に2頭身のシスターズと小物が、ふわふわ降る（文字の裏・押せない）
   2) 何もない所を押すと「なんでやねん！」とハリセンの衝撃
   3) 画面の上の「笑いメーター」（読み進めるほどたまる。いっぱいで「爆笑！」）
   4) ときどき画面のはしからシスターズが顔を出して、お題合戦やミニゲームへさそう
   「動きを減らす」設定の人には出さない
   ========================================================= */
(() => {
  if (window.__owFun) return;
  window.__owFun = true; /* 2回読みこまれても1回だけ動く（BGMが2つ鳴らないように） */
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "assets/img/fun/";
  const CHIBI = ["k_mic", "k_jump", "k_roll", "a_hari", "a_smug", "a_shock", "m_fan", "m_sleep", "m_wave"];
  const PROPS = ["harisen", "zabuton", "mic", "sensu", "coin", "sakura", "crown", "popper", "lantern"];
  const sfx = (n) => window.owSfx && owSfx(n);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  /* ---------- 1) 降ってくる ---------- */
  if (!reduce) {
    const sky = document.createElement("div");
    sky.className = "fun-sky";
    sky.setAttribute("aria-hidden", "true");
    document.body.prepend(sky);
    const small = () => innerWidth < 760;
    const drop = (first) => {
      if (
        document.hidden ||
        /^(support|guide)$/.test(document.body.dataset.page) ||
        sky.childElementCount > (small() ? 7 : 14)
      )
        return;
      const chibi = Math.random() < 0.55,
        n = chibi ? pick(CHIBI) : pick(PROPS);
      const w = chibi
        ? rnd(small() ? 54 : 70, small() ? 84 : 120)
        : rnd(small() ? 30 : 38, small() ? 46 : 62);
      const d = document.createElement("div");
      d.className = "fun-f";
      const dur = rnd(14, 24);
      d.style.cssText = `left:${rnd(-4, 96)}vw;width:${w}px;animation-duration:${dur}s;${first ? `animation-delay:-${rnd(0, dur)}s;` : ""}opacity:${chibi ? 0.9 : 0.75}`;
      d.innerHTML = `<img src="${P}${n}.webp" alt="" style="animation-duration:${rnd(1.6, 3.2)}s;animation-delay:-${rnd(0, 3)}s">`;
      d.addEventListener("animationend", (e) => {
        if (e.target === d) d.remove();
      });
      sky.append(d);
    };
    for (let i = 0; i < (small() ? 5 : 9); i++) drop(true);
    setInterval(() => drop(false), 1700);
  }

  /* ---------- 2) 何もないところを押すと「なんでやねん！」 ---------- */
  const LINES = [
    "なんでやねん！",
    "もうええわ！",
    "どないやねん！",
    "ちゃうちゃう！",
    "知らんけど！",
    "爆笑！",
    "ええやん！",
    "ボケかい！",
  ];
  let lastBoom = 0;
  addEventListener("click", (e) => {
    if (reduce) return;
    if (
      e.target.closest(
        "a,button,input,textarea,select,summary,label,video,.demo,.fb,.fb-inline,.cs,.modal,.og-gate,.curtain,.sp-menu,.hd,[role=tab]",
      )
    )
      return;
    if (getSelection && String(getSelection()).length) return;
    const now = performance.now();
    if (now - lastBoom < 250) return;
    lastBoom = now;
    const z =
      parseFloat(getComputedStyle(document.documentElement).zoom) ||
      1; /* パソコンは全体を拡大している（zoom）ので、押した位置をその倍率で割る */
    const b = document.createElement("div");
    b.className = "fun-boom";
    b.style.left = e.clientX / z + "px";
    b.style.top = e.clientY / z + "px";
    b.innerHTML = `<i></i><img src="${P}harisen.webp" alt=""><b>${pick(LINES)}</b>`;
    document.body.append(b);
    sfx("slap");
    setTimeout(() => b.remove(), 1000);
  });

  /* ---------- 3) 笑いメーター ---------- */
  if (!reduce) {
    const m = document.createElement("div");
    m.className = "fun-meter";
    m.setAttribute("aria-hidden", "true");
    m.innerHTML = `<i></i><img src="${P}k_jump.webp" alt=""><span>爆笑MAX！</span>`;
    document.body.append(m);
    const on = () => {
      const h = document.documentElement.scrollHeight - innerHeight,
        p = h > 0 ? Math.min(1, scrollY / h) : 0;
      m.style.setProperty("--p", (p * 100).toFixed(1) + "%");
      m.classList.toggle("max", p > 0.985);
    };
    addEventListener("scroll", () => requestAnimationFrame(on), { passive: true });
    addEventListener("ow:page", on);
    on();
  }

  /* ---------- 4) ひょっこり顔を出す ---------- */
  const PEEK = [
    ["k_jump", "一番の目玉は<b>お題合戦</b>！見ていってな！", "#gassen"],
    ["a_smug", "うちのツッコミ、<b>お題合戦</b>で受けて立つで。", "#gassen"],
    ["m_wave", "ミニゲームも<b>16種類</b>あるで〜", "#minigame"],
    ["k_mic", "<b>ランクマッチ</b>で日本一、目指そうや！", "game.html#gassen"],
    ["m_fan", "わたしたちの<b>アイドル姿</b>も見てってな〜", "characters.html"],
  ];
  if (!reduce) {
    let pi = Math.floor(Math.random() * PEEK.length),
      shown = 0,
      closed = false;
    try {
      closed = sessionStorage.getItem("ow-peek-off") === "1";
    } catch {
      /* 保存できないブラウザでも続ける */
    }
    const peek = () => {
      if (
        closed ||
        document.hidden ||
        /^(support|guide)$/.test(document.body.dataset.page) ||
        shown >= 4 ||
        document.querySelector(".fun-peek,.fb.open,.og-gate,.curtain:not(.done),.menu-open")
      )
        return;
      const [img, txt, href] = PEEK[pi++ % PEEK.length],
        side = Math.random() < 0.5 ? "l" : "r";
      if (href[0] === "#" && !document.querySelector(href)) return;
      const el = document.createElement("div");
      el.className = "fun-peek " + side;
      el.setAttribute("role", "status");
      el.innerHTML = `<img src="${P}${img}.webp" alt=""><p>${txt}</p><button type="button" aria-label="とじる">×</button>`;
      document.body.append(el);
      shown++;
      requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("on")));
      sfx("pon");
      const bye = () => {
        el.classList.remove("on");
        setTimeout(() => el.remove(), 600);
      };
      el.querySelector("button").onclick = (e) => {
        e.stopPropagation();
        closed = true;
        try {
          sessionStorage.setItem("ow-peek-off", "1");
        } catch {
          /* 保存できないブラウザでも続ける */
        }
        bye();
      };
      el.onclick = () => {
        bye();
        window.owTrack && owTrack("peek_click", { to: href });
        if (href[0] === "#") document.querySelector(href).scrollIntoView({ behavior: "smooth" });
        else {
          const a = document.createElement("a");
          a.href = href;
          document.body.append(a);
          a.click();
          a.remove();
        }
      };
      setTimeout(bye, 7000);
    };
    setTimeout(peek, 14000);
    setInterval(peek, 32000);
  }
})();

/* ---------- F：キャラ紹介で、キャラをつつくと表情が変わってしゃべる ---------- */
window.owCharaPoke = () => {
  const fr = document.querySelector(".cs-frame");
  if (!fr || fr.dataset.poke) return;
  fr.dataset.poke = "1";
  const LINES = {
    kineko: [
      ["laugh", "high1", "くすぐったいって〜！"],
      ["surprise", "fail1", "わっ！びっくりしたやん！"],
      ["smile", "pass1", "もっとつついてええで♪"],
      ["angry", "attack", "つつきすぎやー！"],
    ],
    aoi: [
      ["angry", "attack", "なにすんねん！"],
      ["smile", "pass1", "…まあ、ええけど"],
      ["surprise", "fail1", "ちょ、急につつくなや"],
      ["laugh", "high1", "あはは、しつこいなぁ"],
    ],
    momoe: [
      ["smile", "pass1", "なぁに〜？"],
      ["laugh", "high1", "ふふっ、くすぐったい〜"],
      ["surprise", "fail1", "はわわっ"],
      ["angry", "attack", "も〜、いじわる〜"],
    ],
  };
  let n = 0,
    au = null;
  fr.style.cursor = "pointer";
  fr.title = "つついてみて！";
  const hint = document.createElement("p");
  hint.className = "poke-hint";
  hint.textContent = "👆 キャラをつついてみて！";
  fr.parentElement.append(hint);
  fr.addEventListener("click", (e) => {
    const tab = document.querySelector('.cs-tab[aria-selected="true"]'),
      k = tab ? tab.id.replace("tab-", "") : "kineko",
      L = LINES[k];
    if (!L) return;
    const [ex, vo, txt] = L[n++ % L.length];
    hint.remove();
    try {
      if (au) au.pause();
      au = new Audio(`assets/vo/${k}_${vo}.mp3`);
      au.play().catch(() => {});
    } catch {
      /* 音が出せなくても続ける */
    }
    window.owSfx && owSfx("pon");
    window.owTrack && owTrack("chara_poke", { chara: k });
    fr.parentElement.querySelectorAll(".poke").forEach((x) => x.remove());
    const r = fr.getBoundingClientRect(),
      b = document.createElement("div");
    b.className = "poke";
    b.style.left = Math.min(Math.max(e.clientX - r.left, 70), r.width - 70) + "px";
    b.style.top = Math.max(e.clientY - r.top - 20, 80) + "px";
    b.innerHTML = `<img src="assets/img/ex/${k}_${ex}0.webp?v=11221818" alt=""><p>${txt}</p>`;
    fr.parentElement.append(b);
    /* 吹き出しの幅を測って、絵の枠の中に収める */
    {
      const pw = fr.parentElement.clientWidth,
        bw = b.offsetWidth,
        x = parseFloat(b.style.left) + (r.left - fr.parentElement.getBoundingClientRect().left);
      b.style.left =
        Math.min(Math.max(x, bw / 2 + 8), pw - bw / 2 - 8) -
        (r.left - fr.parentElement.getBoundingClientRect().left) +
        "px";
    }
    fr.classList.remove("poked");
    void fr.offsetWidth;
    fr.classList.add("poked");
    setTimeout(() => b.remove(), 2200);
  });
};
owCharaPoke();

/* ---------- G：隠し要素（ロゴを5回つづけて押すと、シスターズ総出で漫才） ---------- */
(() => {
  if (window.__owEgg) return;
  window.__owEgg = true;
  let c = 0,
    t = 0;
  document.addEventListener(
    "click",
    (e) => {
      const lg = e.target.closest(".hd-logo,.hero-logo,.ft-logo img");
      if (!lg) return;
      const now = Date.now();
      c = now - t < 900 ? c + 1 : 1;
      t = now;
      if (c < 5) {
        if (c >= 3) {
          e.preventDefault();
          window.owSfx && owSfx("pop");
        }
        return;
      }
      e.preventDefault();
      c = 0;
      window.owTrack && owTrack("easter_egg");
      const S = [
        ["kineko", "laugh", "intro", "どうも〜！お笑いシスターズです！"],
        ["aoi", "smile", "intro", "ロゴを5回も押すとか、ヒマなんか？"],
        ["momoe", "laugh", "intro", "見つけてくれて、ありがとう〜"],
        ["kineko", "surprise", "high1", "隠しネタ見つけた人は、もう笑いのプロやで！"],
        ["aoi", "angry", "attack", "なんでやねん！"],
        ["momoe", "smile", "win", "もうええわ〜。ありがとうございました〜"],
      ];
      const ov = document.createElement("div");
      ov.className = "egg";
      ov.setAttribute("role", "dialog");
      ov.setAttribute("aria-label", "隠しネタ");
      ov.innerHTML = `<div class="egg-st"><p class="egg-t">✨ 隠しネタ発見！ ✨</p><div class="egg-row">${["kineko", "aoi", "momoe"].map((k) => `<img data-k="${k}" src="assets/img/ex/${k}_smile0.webp" alt="">`).join("")}</div><p class="egg-say"></p><button type="button" class="btn sm egg-x">とじる</button></div>`;
      document.body.append(ov);
      window.owSfx && owSfx("slap");
      let i = 0,
        au = null,
        tm = 0;
      const step = () => {
        if (!ov.isConnected) return;
        if (i >= S.length) return;
        const [k, ex, vo, txt] = S[i++];
        ov.querySelectorAll("img").forEach((im) => im.classList.toggle("on", im.dataset.k === k));
        const im = ov.querySelector(`img[data-k="${k}"]`);
        im.src = `assets/img/ex/${k}_${ex}0.webp?v=11221818`;
        ov.querySelector(".egg-say").innerHTML =
          `<b>${{ kineko: "気猫", aoi: "葵", momoe: "百萌" }[k]}</b>「${txt}」`;
        if (k === "aoi" && ex === "angry") window.owSfx && owSfx("slap");
        try {
          if (au) au.pause();
          au = new Audio(`assets/vo/${k}_${vo}.mp3`);
          au.play().catch(() => {});
        } catch {
          /* 音が出せなくても続ける */
        }
        tm = setTimeout(step, 2300);
      };
      const close = () => {
        clearTimeout(tm);
        if (au) au.pause();
        ov.remove();
      };
      ov.querySelector(".egg-x").onclick = close;
      ov.onclick = (x) => {
        if (x.target === ov) close();
      };
      step();
    },
    true,
  );
})();
