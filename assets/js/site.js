/* =========================================================
   お笑い道場 なんでやねん 公式サイト  共通の動き
   ========================================================= */
/* ★ここだけ書きかえれば、全ページに反映されます */
/* アクセス解析のイベントを送る（Google アナリティクス） */
window.owTrack = (name, params = {}) => { try { window.gtag && gtag("event", name, params); } catch (e) {} };
window.SITE = {
  operator: "ライトルーム お笑い運営部",
  /* 問い合わせのメールアドレス（11-22 ユーザー）。迷惑メール対策：ページの HTML には書かず、見る人の画面でだけ組み立てて出す（@ の前と後ろを分けて持つ） */
  contactParts: ["support", "light-room.net"],
  get contact(){ return this.contactParts.join(String.fromCharCode(64)); },
  appStoreUrl: "",        /* App Store のページができたら URL を入れると、ボタンがリンクになります */
  aiEndpoint: "",         /* 本物のAIで答えるサーバーのURL（あとで足す）。空のあいだは、よくある質問だけで答える */
  year: "2026",
  sns: [["x", "https://x.com/owarai_dojo", "X（旧Twitter）"], ["youtube", "https://www.youtube.com/@owarai-dojo/", "YouTube"]]  /* 11-22 ユーザー */
};
/* 11-22 X と YouTube のアイコン（data-sns の所と、フッターに出す） */
window.snsHTML = (cls = "") => `<div class="sns ${cls}">${SITE.sns.map(([k, u, n]) => `<a class="sns-${k}" href="${u}" target="_blank" rel="noopener" aria-label="${n}（新しいタブで開く）">${k === "x"
  ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.9 2H22l-7.6 8.7L23.3 22h-7l-5.5-7.2L4.5 22H1.4l8.1-9.3L1 2h7.1l5 6.6L18.9 2Zm-1.1 18.1h1.7L7.3 3.8H5.5l12.3 16.3Z"/></svg>'
  : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z"/></svg>'}<span>${n}</span></a>`).join("")}</div>`;

(() => {
  if (window.__owSite) return; window.__owSite = true;  /* 2回読みこまれても1回だけ動く（BGMが2つ鳴らないように） */
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const page = document.body.dataset.page || "";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- App Store ボタン ---------- */
  const appleSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10.5 5h3"/><circle cx="12" cy="18" r="1"/></svg>`;
  const storeHTML = (lg = "") => {
    const ready = !!SITE.appStoreUrl;
    const inner = `${appleSvg}<span><small>${ready ? "Download on the" : "iPhoneアプリ"}</small><b>App Store${ready ? "" : "<em>準備中</em>"}</b></span>`;
    return ready ? `<a class="store ${lg}" href="${SITE.appStoreUrl}" target="_blank" rel="noopener">${inner}</a>` : `<span class="store ${lg}" role="note" aria-label="App Store 配信準備中">${inner}</span>`;
  };
  window.storeHTML = storeHTML;

  /* ---------- ヘッダーと下の欄 ---------- */
  const NAV = [["index.html", "HOME", "ホーム", "home"], ["news.html", "NEWS", "お知らせ", "news"], ["game.html", "GAME", "ゲーム紹介", "game"], ["characters.html", "CHARACTER", "キャラクター", "chara"], ["banzuke.html", "RANKING", "ランキング", "banzuke"], ["hall.html", "HALL", "殿堂", "hall"], ["support.html", "SUPPORT", "サポート", "support"]];
  const navA = NAV.map(([h, en, jp, k]) => `<a href="${h}"${k === page ? ' aria-current="page"' : ""}><b>${en}</b><small>${jp}</small></a>`).join("");
  const hd = document.createElement("header");
  hd.className = "hd" + (page === "home" ? "" : " always");
  hd.innerHTML = `<div class="hd-in">
      <a class="hd-logo" href="index.html" aria-label="お笑い道場 なんでやねん ホーム"><img src="assets/img/logo.webp" alt="お笑い道場 なんでやねん" width="900" height="515"></a>
      <nav class="hd-nav" aria-label="メインメニュー">${navA}</nav>
      <div class="hd-cta">${snsHTML("hd-sns")}${storeHTML("hd")}</div>
      <button class="hd-menu" type="button" aria-label="メニューを開く" aria-expanded="false"><i></i><i></i><i></i></button>
    </div>`;
  document.body.prepend(hd);
  const sp = document.createElement("div");
  sp.className = "sp-menu"; sp.id = "spmenu";
  sp.innerHTML = `<nav aria-label="メニュー">${navA}${storeHTML()}</nav>`;
  hd.after(sp);
  const mb = $(".hd-menu", hd);
  const setMenu = on => { document.documentElement.classList.toggle("menu-open", on); document.body.classList.toggle("menu-open", on); mb.setAttribute("aria-expanded", on); mb.setAttribute("aria-label", on ? "メニューを閉じる" : "メニューを開く"); };
  mb.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  $$("a", sp).forEach(a => a.addEventListener("click", e => setTimeout(() => { if (!e.defaultPrevented) setMenu(false); }, 0)));
  addEventListener("keydown", e => { if (e.key === "Escape") { setMenu(false); closeModal(); } });

  const ft = document.createElement("footer");
  ft.className = "ft";
  ft.innerHTML = `<div class="wrap">
      <div class="ft-top">
        <div class="ft-logo"><img src="assets/img/logo.webp" alt="お笑い道場 なんでやねん" width="900" height="515" loading="lazy"><p>AIが採点する、スマホで遊べるお笑いゲーム。ボケて、ツッコんで、日本一のお笑いマスターを目指そう。</p>${snsHTML("ft-sns")}<p class="ft-mail">お問い合わせ：<span data-contact></span></p></div>
        <nav class="ft-nav" aria-label="サイトの案内">
          <a href="index.html">ホーム</a><a href="news.html">お知らせ</a><a href="game.html">ゲーム紹介</a>
          <a href="characters.html">キャラクター</a><a href="support.html">サポート</a><a href="terms.html">利用規約</a>
          <a href="banzuke.html">ランキング</a><a href="hall.html">みんなの殿堂</a><a href="privacy.html">プライバシーポリシー</a><a href="tokushoho.html">特定商取引法・資金決済法に基づく表示</a>
          <a href="ogiri.html">大喜利とは？</a><a href="odai.html">大喜利のお題集</a><a href="boke.html">画像でボケて！</a><a href="tsukkomi.html">ツッコミとは？</a>
        </nav>
      </div>
      <div class="ft-bottom">
        <p class="note">このホームページに出てくるキャラクター・絵・文章は、すべて本ゲームのオリジナルです。無断での転載・利用はご遠慮ください。</p>
        <p>© ${SITE.year} ${SITE.operator}</p>
      </div>
    </div>`;
  document.body.append(ft);

  /* 問い合わせ先 */
  $$("[data-contact]").forEach(el => {
    if (SITE.contact) el.innerHTML = `<a class="contact-mail" href="mailto:${SITE.contact}">${SITE.contact}</a>`;
    else el.textContent = "（メールアドレスは準備中です。決まりしだい、ここに載せます）";
  });
  $$("[data-operator]").forEach(el => el.textContent = SITE.operator);
  $$("[data-store]").forEach(el => el.outerHTML = storeHTML(el.dataset.store || ""));
  $$("[data-sns]").forEach(el => el.outerHTML = snsHTML(el.dataset.sns || "").replace('<div class="sns hero-sns">', '<div class="sns hero-sns">' + (el.dataset.sns === "hero-sns" ? storeHTML() : "")));

  /* ---------- スクロールでヘッダーを濃く ---------- */
  const onScroll = () => hd.classList.toggle("solid", scrollY > 40);
  addEventListener("scroll", onScroll, {passive: true}); onScroll();

  /* ---------- 出てくる動き ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), {rootMargin: "0px 0px -8% 0px"});
  const rvHome = document.body.dataset.page === "home";  /* 12-19 ユーザー「TOPページ以外は、縦スクロールのフェードインアウト消して普通に縦スクロールにして」：TOP以外はスクロールでふわっと出さず、はじめから出す。上下のスワイプで1画面ずつ切りかえるのも TOP だけ（下の __owFadeSnap） */
  if (!rvHome) document.documentElement.classList.add("rv-off");
  window.watchReveal = (root = document) => $$(".rv:not(.in)", root).forEach(el => rvHome ? io.observe(el) : el.classList.add("in"));
  watchReveal();

  /* ---------- 動画の小窓 ---------- */
  let modal = null;
  /* 11-22 YouTube の動画（横＝パソコン、縦のショート＝スマホ）。data-yt="pv" か "op" */
  const YT = {pv: {h: "_FEhVNyJrwI", v: "tbc39yXXjtI", t: "プロモーション映像"}, op: {h: "64Qg-vbznxA", v: "cBmBSB1yWxU", t: "オープニング映像"}};
  window.OW_YT = YT;
  let bgmWas = false;
  window.openYT = key => {
    const y = YT[key]; if (!y) return;
    const tall = matchMedia("(max-width:760px), (orientation:portrait) and (max-width:1024px)").matches, id = tall ? y.v : y.h;
    if (!modal) openMovie(null);
    const box = $(".modal-box", modal); box.classList.toggle("yt-v", tall); box.classList.add("yt");
    const v = $("video", modal); v.pause(); v.removeAttribute("src"); v.hidden = true;
    let f = $("iframe", modal); if (!f) { f = document.createElement("iframe"); f.setAttribute("allow", "autoplay; encrypted-media; picture-in-picture; fullscreen"); f.setAttribute("allowfullscreen", ""); box.append(f); }
    f.title = y.t; f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&modestbranding=1`;
    /* 画面からはみ出さない大きさ（パソコンは全体を1.25倍にしているので、その分を割る） */
    /* 11-22 ユーザー「もっと画面いっぱいの大画面に」：上限をなくし、画面いっぱい（閉じるボタンの分だけあける） */
    const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1, aw = (innerWidth - 24) / z, ah = (innerHeight - 76) / z, r = tall ? 9 / 16 : 16 / 9;
    box.style.width = Math.floor(Math.min(aw, ah * r)) + "px";
    bgmWas = !!(window.owBgm && owBgm.hush && owBgm.hush());
    owTrack("movie_play", {movie: "yt_" + key + (tall ? "_v" : "_h")});
    modal.setAttribute("aria-label", y.t); modal.classList.add("open"); $(".modal-x", modal).focus();
  };
  addEventListener("keydown", e => { if (e.key === "Escape" && modal && modal.classList.contains("open")) closeModal(); });
  if (document.body.dataset.page === "home") { const heroFaq = () => { const h = $("section.hero"); document.body.classList.toggle("on-hero", !!h && scrollY < h.offsetHeight * .6 && innerWidth >= 1024); }; addEventListener("scroll", heroFaq, {passive: true}); addEventListener("resize", heroFaq); heroFaq(); }
  /* 11-22 ユーザー「左上ぴったり」：パソコンのトップの文字のかたまりを、上のメニューの下から画面の下までに収まる大きさにする（最大1.12倍） */
  if (document.body.dataset.page === "home") { const heroFit = () => { const h = $("section.hero"), m = $(".hero-main"), w = $(".hero-in"); if (!h || !m || !w) return;
      if (innerWidth < 900) { m.style.removeProperty("transform"); return; }
      m.style.setProperty("transform", "none", "important"); const nat = m.offsetHeight, pad = parseFloat(getComputedStyle(w).paddingTop) || 0, room = h.clientHeight - pad - 24;
      const sc = Math.max(.7, Math.min(1.12, room / Math.max(1, nat))); m.style.setProperty("transform", `scale(${sc.toFixed(3)})`, "important"); };
    addEventListener("resize", heroFit); addEventListener("load", heroFit); heroFit(); setTimeout(heroFit, 800); if (document.fonts) document.fonts.ready.then(heroFit); }
  /* 11-22 ユーザー「トップの背景をオープニング動画の自動再生（音なし）に」：パソコンは YouTube の横のOP、スマホはホームページの中の縦のOP（index.html の .hero-sp） */
  if (document.body.dataset.page === "home" && !matchMedia("(prefers-reduced-motion:reduce)").matches) { const bg = $(".hero-bg"), ytId = innerWidth >= 761 ? YT.op.h : YT.op.v;  /* 11-22 ユーザー「スマホのOPが直す前の動画」：スマホも YouTube の縦のOP（直したもの）を流す */
    if (bg && !$(".hero-yt", bg)) { const f = document.createElement("iframe"); f.className = "hero-yt"; f.title = "オープニング映像（背景）"; f.setAttribute("aria-hidden", "true"); f.tabIndex = -1;
      f.setAttribute("allow", "autoplay; encrypted-media"); f.src = `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=0&mute=1&controls=0&disablekb=1&modestbranding=1&playsinline=1&rel=0&iv_load_policy=3&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
      /* 11-22 ユーザー「動画が終わったら、さっきの1枚絵を出す」：YouTube から「終わった」の知らせ（状態0）が来たら、動画を消して下の1枚絵（hero.webp）を見せる */
      const fin = () => { const sp = $(".hero .hero-sp"); if (sp && sp.tagName === "VIDEO") sp.dispatchEvent(new Event("ended"));  /* スマホ：YouTube が終わったら1枚絵に */ f.classList.remove("on"); setTimeout(() => f.remove(), 1300); };
      addEventListener("message", e => { if (e.source !== f.contentWindow) return; let d = e.data; try { d = typeof d === "string" ? JSON.parse(d) : d; } catch (x) { return; }
        if (!d) return;
        /* 11-22 ユーザー「動画が音より1秒以上おそい」：YouTube の再生位置を BGM（OPソング）の位置にそろえる（ずれが0.25秒をこえたら、その位置へとばす） */
        if (d.event === "infoDelivery" && d.info && typeof d.info.currentTime === "number" && window.owBgm && owBgm.opPos) { const bp = owBgm.opPos(), now = performance.now();
          if (bp >= 0 && bp < 70 && Math.abs(d.info.currentTime - bp) > .25 && now - (f._sk || 0) > 1500) { f._sk = now; try { f.contentWindow.postMessage(JSON.stringify({event: "command", func: "seekTo", args: [bp + .35, true]}), "*"); } catch (x) {} } }
        if ((d.event === "onStateChange" && d.info === 1) || (d.event === "infoDelivery" && d.info && d.info.playerState === 1)) { const g = window.__owYtPlaying; if (g) { window.__owYtPlaying = null; g(); } } if ((d.event === "onStateChange" && d.info === 0) || (d.event === "infoDelivery" && d.info && d.info.playerState === 0)) fin(); });
      f.addEventListener("load", () => { const hi = () => { try { f.contentWindow.postMessage(JSON.stringify({event: "listening", id: 1, channel: "widget"}), "*"); } catch (x) {} }; hi(); setTimeout(hi, 1000); setTimeout(hi, 3000); if (window.__owHeroGo) heroGo(); });
      /* 11-22 ユーザー「開演が終わった直後に動画をスタート」：wow.js の end() から呼ぶ */
      function heroGo(){ const cmd = (func, args = []) => { try { f.contentWindow.postMessage(JSON.stringify({event: "command", func, args}), "*"); } catch (x) {} };
        cmd("mute"); cmd("seekTo", [0, true]); cmd("playVideo"); setTimeout(() => { cmd("playVideo"); f.classList.add("on"); }, 400); }
      window.owHeroPlay = () => { window.__owHeroGo = true; heroGo(); };  /* 11-22：名前を go にするとページ移動の go を上書きしてしまったので heroGo */
      bg.append(f); } }
  /* スマホ：縦のOPが終わったら、1枚絵（kv_poster）にふわっと切りかえる */
  { const v = $(".hero .hero-sp"); if (v && document.body.dataset.page === "home") { const pv = window.owHeroPlay; window.owHeroPlay = () => { pv && pv(); if ($(".hero-yt")) return; try { v.currentTime = 0; v.play().catch(() => {}); } catch (x) {} }; }
    if (v && document.body.dataset.page === "home") v.addEventListener("ended", () => { const im = document.createElement("video"); im.className = "hero-sp hero-sp-still"; im.src = "assets/vid/kv_sp.mp4"; im.poster = "assets/img/kv_poster.webp"; im.muted = true; im.loop = true; im.autoplay = true; im.playsInline = true; im.setAttribute("playsinline", ""); im.setAttribute("aria-hidden", "true"); im.play().catch(() => {});  /* 11-22 ユーザー「スマホ：OPが終わったら静止画ではなく動画に戻せ」：前の背景動画（タイトルの動画）をくり返す */ v.after(im); requestAnimationFrame(() => im.classList.add("on")); setTimeout(() => v.remove(), 900); }); }
  /* 11-22 漫画の試し読み：第1話の4ページを縦に読む → 最後に「続きはアプリで」 */
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-comic]"); if (!b) return; e.preventDefault();
    let ov = $(".cm-read"); if (!ov) { ov = document.createElement("div"); ov.className = "cm-read"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "第1話 試し読み");
      ov.innerHTML = `<div class="cm-rbox"><button class="cm-x" type="button" aria-label="閉じる">×</button><p class="cm-rt">第1話「跡継ぎ宣言」<small>右上から左下へ読んでな</small></p>${[1, 2, 3, 4].map(n => `<img src="assets/img/cm_e01_p${n}.webp" alt="第1話 ${n}ページ目" width="688" height="1024" loading="lazy">`).join("")}
        <div class="cm-end"><b>このあと、どうなる──！？</b><p>第2話「朝ごはん戦争」から先は、アプリで読めます。<br><b>フルボイス・自動コマ送り</b>で、もっと楽しい！</p>${storeHTML("lg")}</div></div>`;
      document.body.append(ov); ov.addEventListener("click", x => { if (x.target === ov || x.target.closest(".cm-x")) { ov.classList.remove("open"); document.documentElement.style.overflow = ""; } }); }
    ov.classList.add("open"); ov.scrollTop = 0; document.documentElement.style.overflow = "hidden"; owTrack("comic_try", {}); $(".cm-x", ov).focus(); });
  window.openMovie = src => {
    if (!modal) {
      modal = document.createElement("div"); modal.className = "modal"; modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true"); modal.setAttribute("aria-label", "ムービー");
      modal.innerHTML = `<div class="modal-box"><button class="modal-x" type="button" aria-label="閉じる">×</button><video controls playsinline></video></div>`;
      document.body.append(modal);
      modal.addEventListener("click", e => { if (e.target === modal || e.target.closest(".modal-x")) closeModal(); });
    }
    if (!src) return;
    const fr = $("iframe", modal); if (fr) fr.remove(); const bx = $(".modal-box", modal); bx.classList.remove("yt", "yt-v"); bx.style.width = "";
    owTrack("movie_play", {movie: src});
    const v = $("video", modal); v.hidden = false; v.src = src; modal.classList.add("open"); v.play().catch(() => {}); $(".modal-x", modal).focus();
  };
  function closeModal(){ if (!modal) return; modal.classList.remove("open"); const v = $("video", modal); v.pause(); const fr = $("iframe", modal); if (fr) fr.src = "about:blank"; if (bgmWas && window.owBgm) { bgmWas = false; owBgm.resume(); } }
  $$("[data-movie]").forEach(b => b.addEventListener("click", () => openMovie(b.dataset.movie)));
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-yt]"); if (!b) return; e.preventDefault(); openYT(b.dataset.yt); });

  /* ---------- 桜と紙吹雪 ---------- */
  window.petals = (cv, opt = {}) => {
    if (!cv || reduce) return;
    const ctx = cv.getContext("2d"), N = opt.n || 46, P = [];
    let W = 0, H = 0, dpr = 1, run = true, raf = 0;
    const fit = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const mk = (y) => { const gold = Math.random() < (opt.gold ?? .35); return {x: Math.random() * W, y: y ?? Math.random() * H, s: gold ? 3 + Math.random() * 4 : 6 + Math.random() * 7, vy: .35 + Math.random() * .8, vx: -.3 + Math.random() * .9, r: Math.random() * 6.3, vr: -.03 + Math.random() * .06, fl: Math.random() * 6.3, gold, hue: Math.random()}; };
    fit(); for (let i = 0; i < N; i++) P.push(mk());
    addEventListener("resize", fit);
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (const p of P) {
        p.y += p.vy; p.x += p.vx + Math.sin(p.fl) * .35; p.r += p.vr; p.fl += .02;
        if (p.y > H + 20 || p.x > W + 20 || p.x < -20) Object.assign(p, mk(-20));
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        const sq = Math.abs(Math.cos(p.fl * 1.6));
        if (p.gold) { ctx.fillStyle = p.hue > .5 ? "rgba(255,221,128,.9)" : "rgba(242,180,60,.85)"; ctx.fillRect(-p.s / 2, -p.s * sq / 2, p.s, p.s * sq * 1.4); }
        else { ctx.scale(1, .55 + sq * .45); ctx.fillStyle = p.hue > .5 ? "rgba(255,183,206,.85)" : "rgba(255,150,186,.75)"; ctx.beginPath(); ctx.moveTo(0, -p.s); ctx.bezierCurveTo(p.s * .9, -p.s * .6, p.s * .7, p.s * .7, 0, p.s); ctx.bezierCurveTo(-p.s * .7, p.s * .7, -p.s * .9, -p.s * .6, 0, -p.s); ctx.fill(); }
        ctx.restore();
      }
      if (run) raf = requestAnimationFrame(draw);
    };
    const vis = new IntersectionObserver(([e]) => { const on = e.isIntersecting && !document.hidden; if (on && !run) { run = true; draw(); } else if (!on) { run = false; cancelAnimationFrame(raf); } });
    vis.observe(cv); document.addEventListener("visibilitychange", () => { if (document.hidden) { run = false; cancelAnimationFrame(raf); } else if (!run) { run = true; draw(); } });
    draw();
  };
  $$("canvas[data-petals]").forEach(c => petals(c, {n: +c.dataset.petals || 46}));

  /* ---------- BGM（ゲームのメニュー画面の曲「開演のテーマ」） ----------
     ゲームと同じしくみ（Web Audio）：頭とおしりの無音を切り、終わりの XF 秒を次の頭と重ねて（クロスフェード）切れ目なくループ。
     2MBの全体が読みこめるまでは、最初の14秒だけの小さな版（title_head.mp3）を先に鳴らし、用意できたら同じ位置からつなぎかえる */
  (() => {
    const KEY = "ow-bgm", POS = "ow-bgm-pos", XF = 1.2;  /* XF＝つなぎ目を重ねる秒数 */
    let VOL = (() => { let v = NaN; try { v = parseFloat(localStorage.getItem("ow-bgm-vol")); } catch (e) {} return isFinite(v) ? Math.min(1, Math.max(0, v)) : .5; })();  /* 11-24 ユーザー「最大音量を通常に戻して」：いちばん大きい音を元に戻し、はじめの音量も元の 0.5 に */  /* 11-22 ユーザー「はじめの音量を30%下げて」0.5→0.35 */  /* 音量（0〜1）。はじめはゲームと同じ 0.5 */
    const FULL = "assets/bgm/op.mp3", HEAD = "assets/bgm/op_head.mp3", LOOPS = ["assets/bgm/title.mp3", "assets/bgm/title2.mp3", "assets/bgm/title3.mp3"], TRK = "ow-bgm-trk";  /* 11-22 ユーザー「歌のあとは開演のテーマ①②③をランダムで」 */  /* 11-22 ユーザー「OPソングを1曲流したら、あとは前の曲（開演のテーマ）をくり返す」 */  /* 11-22 ユーザー「BGMをOPソングに」 */
    const get = (s, k) => { try { return s.getItem(k); } catch (e) { return null; } };
    const set = (s, k, v) => { try { s.setItem(k, v); } catch (e) {} };
    const AC = window.AudioContext || window.webkitAudioContext;
    const btn = document.createElement("button");
    btn.className = "bgm"; btn.type = "button";
    btn.innerHTML = `<span class="bgm-disc" aria-hidden="true"></span><span class="bgm-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="bgm-txt"><small>BGM</small><b>OFF</b></span>`;
    document.body.append(btn);
    /* 音量つまみ（BGMボタンの左の🔊を押すと開く） */
    const vb = document.createElement("div"); vb.className = "bgm-vol";
    vb.innerHTML = `<button type="button" class="bgm-vk" aria-label="音量を調節する" aria-expanded="false"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.5a5 5 0 010 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M18.5 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button><div class="bgm-vp" hidden><span>音量</span><input type="range" min="0" max="100" step="5" aria-label="BGMと効果音の音量"><b></b></div>`;
    document.body.append(vb);
    /* 11-22 ユーザー「白い音量ボタンの上に、ページのいちばん上に戻るボタン」 */
    { const tt = document.createElement("button"); tt.type = "button"; tt.className = "to-top"; tt.setAttribute("aria-label", "ページのいちばん上へ"); tt.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5l-7 7h4.5v7h5v-7H19z" fill="currentColor"/></svg>`;
      tt.addEventListener("click", e => { e.stopPropagation(); const sn = document.documentElement.classList.contains("snap"); if (sn) document.documentElement.style.scrollSnapType = "none"; scrollTo({top: 0, behavior: "smooth"}); if (sn) setTimeout(() => { document.documentElement.style.scrollSnapType = ""; }, 900); });
      vb.prepend(tt); const show = () => tt.classList.toggle("on", scrollY > innerHeight * .6); addEventListener("scroll", show, {passive: true}); show(); }
    const vr = vb.querySelector("input"), vp = vb.querySelector(".bgm-vp"), vk = vb.querySelector(".bgm-vk"), vt = vb.querySelector("b");
    const vpaint = () => { vr.value = Math.round(VOL * 100); vt.textContent = Math.round(VOL * 100); vr.style.setProperty("--p", VOL * 100 + "%"); };
    vpaint(); window.owVol = () => VOL;
    /* 開いたら3秒で自動で閉じる（さわっているあいだは閉じない） */
    let vT = 0, vHold = false;
    const vOpen = on => { vp.hidden = !on; vk.setAttribute("aria-expanded", on); clearTimeout(vT); if (on) vT = setTimeout(() => { if (!vHold) vOpen(false); }, 3000); };
    vk.addEventListener("click", e => { e.stopPropagation(); vOpen(vp.hidden); });
    vr.addEventListener("input", () => { VOL = vr.value / 100; set(localStorage, "ow-bgm-vol", VOL); vpaint(); if (playing) ramp(VOL, .15); vOpen(true); });
    vp.addEventListener("pointerdown", () => { vHold = true; clearTimeout(vT); });
    addEventListener("pointerup", () => { if (vHold) { vHold = false; if (!vp.hidden) vOpen(true); } });
    vOpen(true);  /* 最初から出しておいて、3秒で消える */
    document.addEventListener("click", e => { if (!vb.contains(e.target)) { vp.hidden = true; vk.setAttribute("aria-expanded", "false"); } });
    let on = get(localStorage, KEY) !== "0";  /* はじめから ON（OFF にした人だけ OFF） */
    let ac = null, bus = null, voices = [], timer = 0, gen = 0, playing = false, full = null, head = null, cur = null, loopP = null, loopTs = [], opT = null;
    const tip = txt => { if (btn.querySelector(".bgm-tip")) return; const t = document.createElement("span"); t.className = "bgm-tip"; t.textContent = txt; btn.append(t); setTimeout(() => t.remove(), 6000); };
    const noTip = () => { const t = btn.querySelector(".bgm-tip"); if (t) t.remove(); };
    const paint = () => { btn.classList.toggle("on", on); btn.querySelector("b").textContent = on ? "ON" : "OFF"; btn.setAttribute("aria-pressed", on); btn.setAttribute("aria-label", on ? "BGMを止める" : "BGMを流す"); };
    /* 頭の無音（小さなノイズも）とおしりの無音を切る（ゲームの trimTrack と同じ） */
    const trim = buf => {
      const chs = [...Array(buf.numberOfChannels)].map((_, i) => buf.getChannelData(i)), n = buf.length, sr = buf.sampleRate, W = Math.round(sr * .05);
      const rms = i => { let q = 0, m = 0; for (const c of chs) for (let j = i; j < Math.min(n, i + W); j += 4) { q += c[j] * c[j]; m++; } return Math.sqrt(q / Math.max(1, m)); };
      let s = 0, e = n - 1;
      while (s < n - W && s < sr * 8 && !(rms(s) > .02 && rms(s + W) > .02)) s += Math.round(W / 5);
      if (s >= sr * 8) s = 0;
      while (s > 0 && chs.some(c => Math.abs(c[s]) >= .03)) s--;
      s = Math.max(0, s - Math.round(sr * .01));
      while (e > s && chs.every(c => Math.abs(c[e]) < .01)) e--;
      return {buf, start: s / sr, end: (e + 1) / sr};
    };
    const load = src => fetch(src).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(a => new Promise((res, rej) => ac.decodeAudioData(a, res, rej))).then(trim);
    /* 1回分を鳴らし、終わる XF 秒前に次の1回を重ねて始める */
    const voice = (tr, when, fadeIn, g0, off = 0, loop = true) => {
      const len = tr.end - tr.start - off, g = ac.createGain(), n = ac.createBufferSource();
      n.buffer = tr.buf; n.connect(g); g.connect(bus);
      if (fadeIn) { g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(1, when + fadeIn); } else g.gain.setValueAtTime(1, when);
      const endAt = when + len;
      g.gain.setValueAtTime(1, Math.max(when + (fadeIn || 0), endAt - XF)); g.gain.linearRampToValueAtTime(0, endAt);
      n.start(when, tr.start + off, len); n.stop(endAt + .05);
      const v = {n, g, tr, t0: when, off}; voices.push(v); n.onended = () => { voices = voices.filter(x => x !== v); };
      cur = v;
      if (loop) { clearTimeout(timer); timer = setTimeout(() => { if (g0 !== gen || !playing) return; const ok = loopTs.map((t, i) => [t, i]).filter(x => x[0]); let nx = tr; if (ok.length) { const c = ok.filter(x => x[0] !== tr), q = (c.length ? c : ok)[Math.floor(Math.random() * (c.length ? c.length : ok.length))]; nx = q[0]; set(sessionStorage, TRK, "loop" + q[1]); } voice(nx, endAt - XF, XF, g0); }, Math.max(0, (endAt - XF - ac.currentTime - 1.5) * 1000)); }
      return v;
    };
    const stopVoices = (t = .08) => { const now = ac.currentTime; voices.forEach(v => { try { v.g.gain.cancelScheduledValues(now); v.g.gain.setValueAtTime(v.g.gain.value, now); v.g.gain.linearRampToValueAtTime(0, now + t); v.n.stop(now + t + .02); } catch (e) {} }); };
    const posNow = () => { if (!cur || !ac) return 0; const L = cur.tr.end - cur.tr.start; return Math.max(0, cur.off + (ac.currentTime - cur.t0)) % L; };
    const ramp = (to, s = .9) => { if (!bus) return; const now = ac.currentTime; bus.gain.cancelScheduledValues(now); bus.gain.setValueAtTime(bus.gain.value, now); bus.gain.linearRampToValueAtTime(to, now + s); };
    /* iPhone 用：タップの中で、音のない音を一瞬鳴らして音を出せる状態にする */
    const unlock = () => { try { const b = ac.createBuffer(1, 1, 22050), s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(0); } catch (e) {} };
    const play = async () => {
      if (!AC) return false;
      if (!ac) { ac = new AC(); bus = ac.createGain(); bus.gain.value = 0; const mst = ac.createGain(); mst.gain.value = 1; bus.connect(mst); mst.connect(ac.destination);  /* 11-22 ユーザー「MAXを今より70%下げて」→さらに「今の半分」：いちばん大きくしても最初の15% */ }
      unlock();
      /* タップ前の resume() は返事がずっと来ないことがあるので、0.3秒で見切る */
      if (ac.state !== "running") await Promise.race([ac.resume().catch(() => {}), new Promise(r => setTimeout(r, 300))]);
      if (ac.state !== "running") return false;  /* ブラウザに止められた */
      if (playing) return true;
      playing = true; const g0 = ++gen; ramp(VOL, 1.2); noTip(); btn.classList.remove("wait"); paint();
      const startAt = +get(sessionStorage, POS) || 0;  /* ほかのページから来たら、続きから */
      if (!loopP) loopP = Promise.all(LOOPS.map((u, i) => load(u).then(t => (loopTs[i] = t)).catch(() => null)));
      const tk = /^loop(\d?)$/.exec(get(sessionStorage, TRK) || ""); if (tk) { await loopP; const t = loopTs[+tk[1] || 0] || loopTs.find(Boolean); if (g0 !== gen) return true; if (t) { const L = t.end - t.start; voice(t, ac.currentTime + .02, .6, g0, startAt % L); return true; } }
      if (!full) full = load(FULL).then(t => { t.isOp = true; return (opT = t); }).catch(e => { full = null; throw e; });
      if (!head && !startAt) head = load(HEAD).catch(() => null);
      let w = null; try { w = await Promise.race([full.then(t => ({f: t})), ...(head ? [head.then(t => t ? {h: t} : new Promise(() => {}))] : [])]); } catch (e) { playing = false; return false; }
      if (g0 !== gen) return true;
      if (w.f) { const L = w.f.end - w.f.start; voice(w.f, ac.currentTime + .02, .6, g0, startAt % L); return true; }
      /* 先に小さな版を鳴らし、全体が来たら同じ位置からつなぎかえる */
      const h = w.h; h.isOp = true; const t0 = ac.currentTime + .02; voice(h, t0, .4, g0, 0, false);
      full.then(t => { if (g0 !== gen || !playing) return; const now = ac.currentTime, el = now + .06 - t0;
        const off = el < h.end - h.start - XF ? Math.max(0, h.start + el - t.start) : 0;
        stopVoices(.08); voice(t, now + .06, off ? .05 : .4, g0, off); }).catch(() => {});
      return true;
    };
    const stop = () => { if (!playing) return; playing = false; gen++; clearTimeout(timer); ramp(0, .4); setTimeout(() => { if (!playing) stopVoices(.05); }, 450); };
    /* ブラウザに止められたら、画面をタップ（クリック・キー）するたびに試し、鳴ったらやめる。
       スマホは「指をはなした時（touchend・click）」でないと音を出せないので、いろいろな合図で試す */
    const EV = ["click", "touchend", "pointerup", "mousedown", "keydown"];
    const offWait = () => EV.forEach(t => removeEventListener(t, tryTap, true));
    function tryTap(e){ if (e && e.target && e.target.closest && e.target.closest(".bgm,.modal")) return;  /* BGM ボタンそのものは click で扱う */
      if (!on || playing) return offWait(); play().then(ok => { if (ok) offWait(); }); }
    const start = () => {
      EV.forEach(t => addEventListener(t, tryTap, true));  /* 先に待っておく（鳴ったら外す） */
      play().then(ok => { if (ok) { offWait(); btn.classList.remove("wait"); return; }
        /* ブラウザに止められた（タップ前は音を出せない決まり）：ボタンを「タップで再生」に。
           この訪問で最初の1回だけ、どのページでも「タップでBGMスタート」の幕を出す（トップは開演の幕があるので出さない） */
        btn.classList.add("wait"); btn.querySelector("b").textContent = "TAP";
        let seen = false; try { seen = sessionStorage.getItem("ow-curtain") === "1"; } catch (e) {}
        if (!seen && !document.getElementById("curtain") && document.body.dataset.page !== "home") gate();  /* トップは wow.js の開演（タップで開演）があるので出さない */
        setTimeout(() => { if (on && !playing) tip("♪ どこかをタップすると曲が流れます"); }, 1500); });
    };
    function gate(){
      try { sessionStorage.setItem("ow-curtain", "1"); } catch (e) {}
      const g = document.createElement("div"); g.className = "og-gate"; g.setAttribute("role", "dialog"); g.setAttribute("aria-label", "BGMを流す");
      g.innerHTML = `<div class="og-box"><img src="assets/img/logo.webp" alt=""><button type="button" class="og-go">♪ タップで開演！</button><button type="button" class="og-mute">音なしで見る</button></div>`;
      document.body.append(g);
      const close = snd => { if (snd) { play().then(ok => { if (ok) offWait(); }); } else { on = false; set(localStorage, KEY, "0"); paint(); offWait(); } g.classList.add("out"); setTimeout(() => g.remove(), 450); };
      g.querySelector(".og-go").onclick = () => close(true);
      g.querySelector(".og-mute").onclick = e => { e.stopPropagation(); close(false); };
      g.onclick = e => { if (e.target !== g) return; close(true);
        /* 12-19 ユーザー「サポート、クリックしてもなにもない」：幕のまわり（箱の外）を押したときは、幕の下のリンク・ボタンもそのまま押す（1回目のクリックが消えないように） */
        g.style.pointerEvents = "none"; const u = document.elementFromPoint(e.clientX, e.clientY), t = u && u.closest("a[href],button,summary,[role=tab]");
        if (t && !g.contains(t)) setTimeout(() => t.click(), 0); };
    }
    /* トップの「タップで開演」の幕から使う */
    window.owBgm = {isOn: () => on, opPos: () => (playing && cur && cur.tr.isOp && ac) ? cur.tr.start + posNow() : -1, start: () => { if (on) start(); }, prime: () => { if (!AC || !on) return; if (!ac) { ac = new AC(); bus = ac.createGain(); bus.gain.value = 0; const mst = ac.createGain(); mst.gain.value = 1; bus.connect(mst); mst.connect(ac.destination);  /* 11-22 ユーザー「MAXを今より70%下げて」→さらに「今の半分」：いちばん大きくしても最初の15% */ } unlock(); try { ac.resume(); } catch (e) {} }, hush: () => { const w = playing; stop(); return w; }, resume: () => { if (on && !playing) play(); }, play: () => { if (on) play().then(ok => { if (ok) offWait(); }); }, off: () => { if (!on) return; on = false; set(localStorage, KEY, "0"); paint(); stop(); offWait(); }};
    btn.addEventListener("click", e => {
      e.stopPropagation(); noTip();
      if (on && !playing) { play(); return; }  /* ON なのにまだ鳴っていない（ブラウザに止められた）ときは、流すだけ */
      on = !on; set(localStorage, KEY, on ? "1" : "0"); paint(); owTrack("bgm_toggle", {on});
      if (on) start(); else stop();
    });
    addEventListener("pagehide", () => { set(sessionStorage, POS, playing ? posNow() : 0); });
    /* 動画を見るあいだは小さく */
    document.addEventListener("play", e => { if (e.target.tagName === "VIDEO" && !e.target.muted && playing) ramp(VOL * .15, .4); }, true);
    document.addEventListener("pause", e => { if (e.target.tagName === "VIDEO" && !e.target.muted && playing) ramp(VOL, .6); }, true);
    paint();
    if (window.OW_PREP) return;  /* 準備中の幕のあいだは曲を流さない */
    /* 11-22 ユーザー「ページを更新すると、開演の幕のところで続きから音が出る」：トップは開演が終わるまで鳴らさない（wow.js が終わりに鳴らす）。トップを開き直したら曲は頭から */
    const isHome = document.body.dataset.page === "home";
    if (isHome) { set(sessionStorage, POS, 0); set(sessionStorage, TRK, ""); }
    if (on && !isHome) start();
    else if (!on && get(sessionStorage, "ow-bgm-tip") !== "1") { set(sessionStorage, "ow-bgm-tip", "1"); tip("♪ ゲームの曲を流せます"); }
  })();

  /* ---------- お知らせ ---------- */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  window.newsItemHTML = (n, i = 0) => `<a class="news-item rv d${Math.min(i, 4)}" href="news-${encodeURIComponent(n.id)}.html"><time datetime="${n.date.replace(/\./g, "-")}">${n.date}</time><span class="tag ${n.tag}">${NEWS_TAG[n.tag] || "お知らせ"}</span><h3>${esc(n.title)}</h3><span class="go" aria-hidden="true">→</span></a>`;
  $$("[data-news-latest]").forEach(el => { el.innerHTML = (window.NEWS || []).slice(0, +el.dataset.newsLatest || 3).map(newsItemHTML).join(""); watchReveal(el); });
  /* ---------- ページを移っても BGM を止めない：リンクを押したら、ページを読み直さずに中身（main）だけ入れかえる ---------- */
  window.owHydrate = (root = document) => {
    $$("[data-contact]", root).forEach(el => { el.innerHTML = SITE.contact ? `<a class="contact-mail" href="mailto:${SITE.contact}">${SITE.contact}</a>` : "（メールアドレスは準備中です。決まりしだい、ここに載せます）"; });
    $$("[data-operator]", root).forEach(el => el.textContent = SITE.operator);
    $$("[data-store]", root).forEach(el => el.outerHTML = storeHTML(el.dataset.store || ""));
    $$("[data-sns]", root).forEach(el => el.outerHTML = snsHTML(el.dataset.sns || "").replace('<div class="sns hero-sns">', '<div class="sns hero-sns">' + (el.dataset.sns === "hero-sns" ? storeHTML() : "")));
    $$("[data-movie]", root).forEach(b => b.addEventListener("click", () => openMovie(b.dataset.movie)));
    $$("canvas[data-petals]", root).forEach(c => petals(c, {n: +c.dataset.petals || 46}));
    $$("[data-news-latest]", root).forEach(el => { el.innerHTML = (window.NEWS || []).slice(0, +el.dataset.newsLatest || 3).map(newsItemHTML).join(""); });
    watchReveal(root);
    owSnap();
  };
  /* 11-22 ユーザー「スマホ版は、下にスワイプするたびに1画面にきれいにそのコンテンツを収めて」：
     HOME とゲーム紹介だけ（幅760px以下）。1つの話題＝1画面（pop.css の html.snap）。横に並べたカード（HS）は横スワイプにし、
     それでも入らない話題は、中身（.wrap）を少し縮めて（zoom）1画面に入れる */
  const SNAP_PAGES = ["home"];  /* 11-22 ユーザー「ゲーム紹介は字が重なる・いきなり下に飛ぶ」：ゲーム紹介は1画面ずつ止めない（長い話題が多いため） */
  const HS = ".pts,.gs-phones,.feat,#rankbox .rk-grid,.more3,.vs-cards,.banzuke,.lvls,.modes,.road-map,.steps";
  function owSnap(){
    const on = SNAP_PAGES.includes(document.body.dataset.page || "") && matchMedia("(max-width:760px)").matches, R = document.documentElement;
    R.classList.toggle("snap", on);
    const panels = $$("main>section,main>header.ph,footer.ft");
    panels.forEach(sec => { const w = sec.querySelector(":scope>.wrap"); if (w) { w.style.zoom = ""; w.style.transform = ""; } });
    if (!on) return;
    const hd = $(".hd"), sn = $(".subnav"), hh = (hd ? Math.round(hd.getBoundingClientRect().height) : 58) + (sn ? Math.round(sn.getBoundingClientRect().height) : 0); const cdH = () => { const c = $(".thx-cd"); return c && getComputedStyle(c).position === "fixed" ? Math.round(c.getBoundingClientRect().bottom - (hd ? hd.getBoundingClientRect().bottom : 0)) : 0; };  /* 11-22：上の「おしらせまで あと○秒」の帯の下から見せる */
    R.style.setProperty("--hdh", hh + "px"); R.style.setProperty("--hdb", (hd ? Math.round(hd.getBoundingClientRect().height) : 58) + "px"); void cdH;  /* 11-22：「おしらせまで」の帯はスマホでは上のメニューの中に出すので、止まる位置は上のメニューの下だけ */ R.style.setProperty("--snh", `calc(100svh - ${hh}px)`);
    $$(HS).forEach(el => { if (el.dataset.hs) return; el.dataset.hs = "1"; el.classList.add("hs");
      const n = el.children.length; if (n < 2) return; const d = document.createElement("div"); d.className = "hs-dots"; d.setAttribute("aria-hidden", "true"); d.innerHTML = "<i></i>".repeat(n); el.after(d);
      const upd = () => { const i = Math.round(el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth) * (n - 1)); [...d.children].forEach((x, k) => x.classList.toggle("on", k === i)); };
      /* 11-22 ユーザー「右にスライドできることがわかりにくい」：左右の矢印・「スワイプで次へ」・はじめに少し動いて見せる */
      const box = document.createElement("div"); box.className = "hs-box"; el.before(box); box.append(el);
      const arr = k => { const a = document.createElement("button"); a.type = "button"; a.className = "hs-arr " + (k > 0 ? "r" : "l"); a.setAttribute("aria-label", k > 0 ? "次へ" : "前へ");
        a.onclick = () => { const w = el.children[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(el).columnGap) || 0); el.scrollBy({left: k * w, behavior: "smooth"}); }; box.append(a); return a; };
      const aL = arr(-1), aR = arr(1);
      const hint = document.createElement("p"); hint.className = "hs-hint"; hint.innerHTML = `<span>スワイプで次へ</span><i aria-hidden="true">›</i>`; d.after(hint);
      const upd2 = () => { const m = el.scrollWidth - el.clientWidth - 4; aL.hidden = el.scrollLeft < 4; aR.hidden = el.scrollLeft > m; hint.classList.toggle("end", el.scrollLeft > m); };
      el.addEventListener("scroll", upd2, {passive: true}); upd2();
      const io2 = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting || el.dataset.nudged) return; el.dataset.nudged = "1";
        setTimeout(() => { if (el.scrollLeft > 4) return; el.scrollTo({left: 70, behavior: "smooth"}); setTimeout(() => el.scrollTo({left: 0, behavior: "smooth"}), 550); }, 700); }), {threshold: .6});
      io2.observe(el);
      el.addEventListener("scroll", upd, {passive: true}); upd();
      /* 11-22 ユーザー「ここズレてる」：指をはなしたあと、カードが中途半端な位置で止まったら、いちばん近いカードにぴったり合わせる */
      let st = 0; const snapNear = () => { const kids = [...el.children]; if (!kids.length) return; const pl = parseFloat(getComputedStyle(el).paddingLeft) || 0;
        let best = 0, bd = 1e9; kids.forEach(c => { const x = el.scrollLeft + c.getBoundingClientRect().left - el.getBoundingClientRect().left - pl, dd = Math.abs(x - el.scrollLeft); if (dd < bd) { bd = dd; best = x; } });
        if (bd > 2) el.scrollTo({left: best, behavior: "smooth"}); };
      el.addEventListener("scroll", () => { clearTimeout(st); st = setTimeout(snapNear, 160); }, {passive: true}); });
    const fit = () => { const H = innerHeight - hh;
      panels.forEach(sec => { if (sec.classList.contains("hero")) return; const w = sec.querySelector(":scope>.wrap"); if (!w) return; w.style.zoom = "";
        const cs = getComputedStyle(sec), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), need = w.scrollHeight;
        w.style.transform = ""; const avail = sec.clientHeight - pad; if (need > avail + 1) { w.style.transformOrigin = "center center"; w.style.transform = `scale(${Math.max(.72, avail / need).toFixed(3)})`; }  /* 11-22 ユーザー「枠が切れてる」：入りきらない分だけ縮めて1画面に（zoom ではなく見た目だけ縮める） */ void H;  /* 11-22 ユーザー「切れてる」：iPhone では縮める（zoom）と幅が画面からはみ出したので、縮めない。1画面に入るように中身の量で合わせる（pop.css） */ }); };
    fit(); setTimeout(fit, 600); setTimeout(fit, 2000);
  }
  window.owSnap = owSnap;
  /* 11-22 ユーザー「文字が小さすぎる。ページ全体を見直せ」：パソコン（幅1024px以上）では、上のメニュー以外の字を20pxより小さくしない（全体1.25倍で、画面では25px以上・11-22 ユーザー「もっとでかく」） */
  function owMinFont(root){
    if (!matchMedia("(min-width:1024px)").matches) return;
    const W = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT), done = new Set();
    while (W.nextNode()) { const e = W.currentNode.parentElement; if (!e || done.has(e) || !W.currentNode.textContent.trim()) continue; done.add(e);
      if (e.closest(".hero,.hd,.sp-menu,.bgm,.bgm-vol,.bgm-tip,.og-gate,.hero-side,.marquee,svg,.rk-tabs,.sec-hd .en,.pd-base,.hsl-nav,.hp,.gd")) continue;
      if (parseFloat(getComputedStyle(e).fontSize) < 20) { e.style.fontSize = "20px"; e.dataset.minf = "1"; } }
  }
  window.owMinFont = owMinFont;
  setTimeout(() => owMinFont(), 300); setTimeout(() => owMinFont(), 1500);
  new MutationObserver(m => { clearTimeout(owMinFont.t); owMinFont.t = setTimeout(() => owMinFont(), 120); }).observe(document.body, {childList: true, subtree: true});
  { let t = 0; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(owSnap, 200); }); }
  const loaded = new Set();
  const base = u => u.split("?")[0];
  const loadScript = src => (loaded.has(base(src)) || $$("script[src]").some(x => base(x.src) === base(src))) ? Promise.resolve() : new Promise(r => { const t = document.createElement("script"); t.src = src; t.onload = t.onerror = () => { loaded.add(base(src)); r(); }; document.body.append(t); });
  const loadCss = href => $$('link[rel="stylesheet"]').some(l => base(l.href) === base(href)) ? Promise.resolve() : new Promise(r => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; l.onload = l.onerror = r; const pop = $$('link[rel="stylesheet"]').find(x => /\/pop\.css/.test(x.href)); if (pop) pop.before(l); else document.head.append(l); });  /* 11-22：ページ用の CSS は pop.css より前に入れる（あとから読むと pop.css の直しが負けて、黄色い地に黄色い字などになった） */
  let navBusy = false;
  async function go(url, push = true){
    if (navBusy) return; navBusy = true;
    try {
      const fromMenu = document.body.classList.contains("menu-open");
      /* スマホのメニュー（赤い幕）が閉じているときは、もう一度閉じる動きはせず、幕を下ろした状態から開く */
      /* 12-20 ユーザー「サポート内のページでは、突然出てくるモモエアオイキネコが出ないようにして」：サポートへ行く・サポートから出るときは、シスターズのカットインを出さない */
      const noCut = document.body.dataset.page === "support" || /(^|\/)(support|help)[\w-]*\.html/.test(url);
      if (fromMenu && window.owCurtainSet && !noCut) { owCurtainSet(); setMenu(false); }
      const [r] = await Promise.all([fetch(url, {credentials: "same-origin"}), !fromMenu && !noCut && window.owCurtainClose ? owCurtainClose() : 0]); if (!r.ok) throw 0;
      const doc = new DOMParser().parseFromString(await r.text(), "text/html"), nm = doc.querySelector("main"); if (!nm) throw 0;
      await Promise.all([...doc.querySelectorAll('link[rel="stylesheet"]')].map(l => loadCss(new URL(l.getAttribute("href"), url).href)));
      if (push) history.pushState({ow: 1}, "", url);
      document.title = doc.title;
      const dsc = doc.querySelector('meta[name="description"]'), cur = document.querySelector('meta[name="description"]'); if (dsc && cur) cur.content = dsc.content;
      const pg = doc.body.dataset.page || ""; document.body.dataset.page = pg;
      hd.className = "hd" + (pg === "home" ? "" : " always"); onScroll();
      $$(".hd-nav a, .sp-menu nav a").forEach(a => { const k = (NAV.find(n => n[0] === a.getAttribute("href")) || [])[3]; if (k === pg) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
      const c = document.getElementById("curtain"); if (c) c.remove();
      document.documentElement.style.overflow = "";
      const om = document.querySelector("main"), m = document.importNode(nm, true); om.replaceWith(m);
      setMenu(false);
      const u = new URL(url, location.href);
      if (u.hash && document.getElementById(u.hash.slice(1))) document.getElementById(u.hash.slice(1)).scrollIntoView(); else scrollTo(0, 0);
      for (const t of doc.querySelectorAll("script[src]")) await loadScript(new URL(t.getAttribute("src"), url).href);
      owHydrate(m);
      for (const t of doc.querySelectorAll("script:not([src]):not([type])")) { if (t.textContent.includes("幕あけ")) continue; try { new Function(t.textContent)(); } catch (e) { console.error(e); } }
      window.owFaqMount && owFaqMount(); window.owRankMount && owRankMount(); window.owPlayMount && owPlayMount(); window.owCharaPoke && owCharaPoke();
      dispatchEvent(new Event("ow:page")); window.owCurtainOpen && owCurtainOpen();
    } catch (e) { location.href = url; }
    window.owCurtainOpen && owCurtainOpen();
    navBusy = false;
  }
  document.addEventListener("click", e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a[href]"); if (!a || a.target || a.hasAttribute("download")) return;
    const u = new URL(a.href, location.href); if (u.origin !== location.origin) return;
    if (!/(\.html|\/)$/.test(u.pathname)) return;
    if (u.pathname === location.pathname && u.search === location.search) {  /* 同じページの中（#〜）はふつうに動く */
      if (!u.hash) { e.preventDefault(); scrollTo({top: 0, behavior: "smooth"}); }  /* 12-20 ユーザー「押したら最上部にスクロールされないボタンがある」：いま開いているページへのリンク（分類の一覧の今の分類など）は、ページのいちばん上へ */
      return; }
    e.preventDefault(); go(u.href);
  });
  addEventListener("popstate", () => go(location.href, false));
})();
/* 数字のカウントアップ（data-count） */
(() => { if (window.__owCount) return; window.__owCount = true; const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const el = e.target, n = +el.dataset.count, t0 = performance.now();
  const f = t => { const k = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(n * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }), {threshold: .6});
  const scan = () => document.querySelectorAll("[data-count]:not([data-cw])").forEach(el => { el.dataset.cw = 1; io.observe(el); });
  scan(); addEventListener("ow:page", scan); })();
/* App Store ボタン（準備中）やお題合戦のボタンを押した数 */
if (!window.__owClk) { window.__owClk = true; document.addEventListener("click", e => { const t = e.target.closest(".store,.og-go,.gate-go,.hero-co,.btn"); if (!t || t.matches(".dm-go,.dm-next,.dm-again,.dm-share")) return;
  owTrack(t.matches(".store") ? "store_click" : t.matches(".og-go,.gate-go") ? "gate_open" : t.matches(".hero-co") ? "collab_click" : "button_click", {label: (t.textContent || "").trim().slice(0, 40)}); }); }
/* 11-25 ユーザー「スマホ版：上下にスライドしたら、スクロールではなくフェードアウト→フェードインで、1画面ぴったり次へ」
   トップ（html.snap）だけ。縦のスワイプとホイールを受けて、いまの話題を消し、次の話題の頭へ一気に移ってから出す。横スワイプ（カードの列）はそのまま */
(() => {
  if (window.__owFadeSnap) return; window.__owFadeSnap = true;
  const R = document.documentElement;
  const mob = () => matchMedia("(max-width:760px)").matches;
  const on = () => document.body.dataset.page === "home" && (R.classList.contains("snap") || mob()) && !R.classList.contains("wow-lock") && !R.classList.contains("cmp-lock") && !document.body.classList.contains("menu-open") && !document.querySelector(".modal.open,.fb.open,.cm-read.open,.thx");
  const panels = () => [...document.querySelectorAll("main>section,footer.ft")].filter(e => e.offsetHeight > 0);
  const hdb = () => parseFloat(getComputedStyle(R).getPropertyValue("--hdb")) || 58;
  const topOf = e => Math.max(0, Math.round(e.getBoundingClientRect().top + scrollY - (e.classList.contains("hero") ? 0 : hdb())));
  let busy = false;
  let lastGo = 0;
  function go(dir){
    const nw = Date.now(); if (busy || nw - lastGo < 450) return; lastGo = nw; const P = panels(); if (!P.length) return;
    let target;
    if (R.classList.contains("snap")) {
      const ys = P.map(topOf); let i = 0, best = 1e9; ys.forEach((y, k) => { const d = Math.abs(y - scrollY); if (d < best) { best = d; i = k; } });
      const j = Math.max(0, Math.min(P.length - 1, i + dir)); if (j === i && best < 4) { lastGo = 0; return; } target = ys[j];
    } else {
      /* 11-25 ユーザー「トップ以外も同じスワイプで、画面ぴったりフェード」：次（前）の話題の頭へ。話題が1画面より長いときは1画面ずつ */
      const hd = document.querySelector(".hd"), sn = document.querySelector(".subnav"); let off = hd ? hd.getBoundingClientRect().height : 58; if (sn && getComputedStyle(sn).position === "sticky") off += sn.getBoundingClientRect().height;
      const page = innerHeight - off, max = document.documentElement.scrollHeight - innerHeight;
      /* 11-25 ユーザー「スワイプしてもうまく表示」：切れ目の候補は main の中のすべてのかたまり（見出し・帯・話題）＋下の欄。
         進むときは1画面の中でいちばん遠い切れ目へ（中身を飛ばさず、かたまりの頭がぴったり上に来る）。なければ1画面分 */
      const els = [...document.querySelectorAll("main>*,main>section>.wrap>*,footer.ft,footer.ft>*>*")].filter(e => e.offsetHeight > 40 && getComputedStyle(e).position !== "fixed");
      const tops = [...new Set([0, ...els.map(e => Math.round(e.getBoundingClientRect().top + scrollY - off - 12))])].filter(t => t >= 0).sort((a, b) => a - b);
      const y = scrollY;
      if (dir > 0) { const c = tops.filter(t => t > y + 90 && t <= y + page); target = c.length ? c[c.length - 1] : y + page; }
      else { const c = tops.filter(t => t < y - 90 && t >= y - page); target = c.length ? c[0] : y - page; }
      target = Math.max(0, Math.min(max, Math.round(target))); if (Math.abs(target - y) < 4) { lastGo = 0; return; }
    }
    busy = true; let veil = document.querySelector(".pg-veil"); if (!veil) { veil = document.createElement("div"); veil.className = "pg-veil"; veil.setAttribute("aria-hidden", "true"); document.body.append(veil); } veil.classList.add("on");
    setTimeout(() => { R.style.scrollSnapType = "none"; scrollTo({top: target, behavior: "instant"});
      requestAnimationFrame(() => requestAnimationFrame(() => { veil.classList.remove("on"); setTimeout(() => { R.style.scrollSnapType = ""; busy = false; }, 360); })); }, 230);
  }
  window.owFadeGo = go;
  let sx = 0, sy = 0, axis = "", startEl = null;
  const scrollableX = el => { for (let e = el; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (/(auto|scroll)/.test(cs.overflowX) && e.scrollWidth > e.clientWidth + 2) return true; } return false; };
  const innerScrollY = el => { for (let e = el; e && e !== document.body; e = e.parentElement) { if (e.matches && e.matches(".fb,.fb-log,.sp-menu,.modal,.cm-read,.cmp")) return true; } return false; };
  addEventListener("touchstart", e => { if (!on() || e.touches.length !== 1) { axis = "x"; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; axis = ""; startEl = e.target; }, {passive: true});
  addEventListener("touchmove", e => { if (!on() || axis === "x" || innerScrollY(startEl)) return; const dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
    if (!axis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) axis = Math.abs(dy) > Math.abs(dx) ? "y" : (scrollableX(startEl) ? "x" : "y");
    if (axis === "y" && e.cancelable) e.preventDefault(); }, {passive: false});
  addEventListener("touchend", e => { if (!on() || axis !== "y" || innerScrollY(startEl)) return; const dy = (e.changedTouches[0] || {}).clientY - sy; if (Math.abs(dy) > 36) go(dy < 0 ? 1 : -1); }, {passive: true});
  let wt = 0; addEventListener("wheel", e => { if (!on() || innerScrollY(e.target) || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return; e.preventDefault(); const now = Date.now(); if (now - wt < 650 || Math.abs(e.deltaY) < 8) return; wt = now; go(e.deltaY > 0 ? 1 : -1); }, {passive: false});
})();
