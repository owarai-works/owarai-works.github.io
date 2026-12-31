/* =========================================================
   トップのメインビジュアル（index.html だけで使う）
   ・文字のかたまりを、画面に収まる大きさにする
   ・開演の演出のあと、背景にオープニング映像を流す（wow.js から owHeroPlay を呼ぶ）
   ========================================================= */
(() => {
  if (window.__owHero) return;
  window.__owHero = true;
  const $ = (s, r = document) => r.querySelector(s);

  /* パソコン：トップの絵が見えているあいだは、質問ボットのボタンを隠す（body.on-hero） */
  const markHero = () => {
    const hero = $("section.hero");
    const inView = !!hero && scrollY < hero.offsetHeight * 0.6 && innerWidth >= 1024;
    document.body.classList.toggle("on-hero", inView);
  };

  /* パソコン：文字のかたまりを、上のメニューの下から画面の下までに収める（0.7〜1.12倍） */
  const fitText = () => {
    const hero = $("section.hero");
    if (!hero) return;
    const text = $(".hero-main", hero);
    text.style.removeProperty("transform");
    if (innerWidth < 900) return;
    text.style.setProperty("transform", "none", "important");
    const top = parseFloat(getComputedStyle($(".hero-in", hero)).paddingTop) || 0;
    const room = hero.clientHeight - top - 24;
    const scale = Math.max(0.7, Math.min(1.12, room / Math.max(1, text.offsetHeight)));
    text.style.setProperty("transform", `scale(${scale.toFixed(3)})`, "important");
  };

  const fit = () => {
    markHero();
    fitText();
  };
  addEventListener("scroll", markHero, { passive: true });
  addEventListener("resize", fit);
  addEventListener("load", fitText);
  addEventListener("ow:page", fit);
  document.fonts?.addEventListener("loadingdone", fitText); /* 書体が変わると字の幅も変わるので、合わせ直す */
  setTimeout(fitText, 800);
  fit();

  /* ほかのページから移ってきたときは開演の演出がないので、映像は流さない */
  if (document.readyState === "complete") return;

  /* ---------- 背景の映像：YouTube（パソコンは横、スマホは縦）を音なしで流す ---------- */
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const movie = $(".hero-bg .hero-sp"); /* スマホ用の動画。YouTube が使えないときは、こちらを流す */
  let youtube = null;
  let started = false;

  const send = (message) => youtube.contentWindow?.postMessage(JSON.stringify(message), "*");
  const command = (func, args = []) => send({ event: "command", func, args });
  const playYoutube = () => {
    command("mute");
    command("seekTo", [0, true]);
    command("playVideo");
    setTimeout(() => {
      command("playVideo");
      youtube.classList.add("on");
    }, 400);
  };

  /* 映像の再生位置を、BGM（オープニングの歌）にそろえる。0.25秒より大きくずれたら、その位置へとばす */
  let lastSeek = 0;
  const syncToBgm = (movieTime) => {
    const songTime = window.owBgm ? owBgm.opPos() : -1;
    const now = performance.now();
    const inSync = Math.abs(movieTime - songTime) <= 0.25;
    if (songTime < 0 || songTime >= 70 || inSync || now - lastSeek <= 1500) return;
    lastSeek = now;
    command("seekTo", [songTime + 0.35, true]);
  };

  /* 映像が終わったら消して、下の1枚絵を見せる */
  const endYoutube = () => {
    movie?.dispatchEvent(new Event("ended"));
    youtube.classList.remove("on");
    setTimeout(() => youtube.remove(), 1300);
  };

  const onMessage = (e) => {
    if (e.source !== youtube.contentWindow) return;
    let data = e.data;
    try {
      if (typeof data === "string") data = JSON.parse(data);
    } catch {
      return;
    }
    if (!data) return;
    const info = data.event === "infoDelivery" ? data.info : null;
    if (typeof info?.currentTime === "number") syncToBgm(info.currentTime);
    const state = data.event === "onStateChange" ? data.info : info?.playerState;
    if (state === 1 && window.__owYtPlaying) {
      /* 動き出した：wow.js が待っているので知らせる（ここで BGM が鳴る） */
      const tell = window.__owYtPlaying;
      window.__owYtPlaying = null;
      tell();
    }
    if (state === 0) endYoutube();
  };

  if (!reduce) {
    const movies = window.OW_YT.op;
    const options = new URLSearchParams({
      autoplay: 0,
      mute: 1,
      controls: 0,
      disablekb: 1,
      modestbranding: 1,
      playsinline: 1,
      rel: 0,
      iv_load_policy: 3,
      enablejsapi: 1,
      origin: location.origin,
    });
    youtube = document.createElement("iframe");
    youtube.className = "hero-yt";
    youtube.title = "オープニング映像（背景）";
    youtube.tabIndex = -1;
    youtube.setAttribute("aria-hidden", "true");
    youtube.setAttribute("allow", "autoplay; encrypted-media");
    youtube.src = `https://www.youtube-nocookie.com/embed/${innerWidth >= 761 ? movies.h : movies.v}?${options}`;
    addEventListener("message", onMessage);
    youtube.addEventListener("load", () => {
      /* YouTube に「知らせを送ってほしい」と伝える（用意が遅いことがあるので3回） */
      const listen = () => send({ event: "listening", id: 1, channel: "widget" });
      [0, 1000, 3000].forEach((wait) => setTimeout(listen, wait));
      if (started) playYoutube();
    });
    $(".hero-bg").append(youtube);
  }

  /* 開演の幕が開いた直後に、映像を頭から流す（wow.js から呼ぶ） */
  window.owHeroPlay = () => {
    started = true;
    if (youtube?.isConnected) {
      playYoutube();
      return;
    }
    if (!movie) return;
    movie.currentTime = 0;
    movie.play().catch(() => {});
  };

  /* スマホ：オープニングが終わったら、タイトルの動画をくり返す */
  movie?.addEventListener("ended", () => {
    const title = document.createElement("video");
    Object.assign(title, {
      className: "hero-sp hero-sp-still",
      src: "assets/vid/kv_sp.mp4",
      poster: "assets/img/kv_poster.webp",
      muted: true,
      loop: true,
      autoplay: true,
      playsInline: true,
    });
    title.setAttribute("aria-hidden", "true");
    title.play().catch(() => {});
    movie.after(title);
    requestAnimationFrame(() => title.classList.add("on"));
    setTimeout(() => movie.remove(), 900);
  });
})();
