/* =========================================================
   お笑い道場 なんでやねん 公式サイト  全ページで使う部分
   ・ヘッダー・スマホのメニュー・下の欄の HTML は tools/shell.js が各ページに書きこむ
   ・このファイルは、それに動きを付ける
   ========================================================= */

/* サイト全体の設定：ここを書きかえて bash tools/bump.sh を動かすと、全ページに反映される */
window.SITE = {
  operator: "ライトルーム お笑い運営部",
  /* 問い合わせのメールアドレス。迷惑メールよけに HTML には書かず、見る人の画面でだけ組み立てる（@ の前と後ろを分けて持つ） */
  contactParts: ["support", "light-room.net"],
  get contact() {
    return this.contactParts.join(String.fromCharCode(64));
  },
  /* App Store のページができたら URL を入れる（ボタンがリンクになる） */
  appStoreUrl: "",
  /* 質問ボットが本物のAIで答えるサーバーの URL。空のあいだは、よくある質問だけで答える */
  aiEndpoint: "",
  year: "2026",
  sns: [
    ["x", "https://x.com/owarai_dojo", "X（旧Twitter）"],
    ["youtube", "https://www.youtube.com/@owarai-dojo/", "YouTube"],
  ],
};

/* アクセス解析のイベントを送る（Google アナリティクス） */
window.owTrack = (name, params = {}) => {
  if (window.gtag) gtag("event", name, params);
};

/* X と YouTube のアイコン（HTML の data-sns の所にも出す） */
window.snsHTML = (cls = "") =>
  `<div class="sns${cls && " " + cls}">${SITE.sns
    .map(
      ([k, u, n]) =>
        `<a class="sns-${k}" href="${u}" target="_blank" rel="noopener" aria-label="${n}（新しいタブで開く）">${
          k === "x"
            ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.9 2H22l-7.6 8.7L23.3 22h-7l-5.5-7.2L4.5 22H1.4l8.1-9.3L1 2h7.1l5 6.6L18.9 2Zm-1.1 18.1h1.7L7.3 3.8H5.5l12.3 16.3Z"/></svg>'
            : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z"/></svg>'
        }<span>${n}</span></a>`,
    )
    .join("")}</div>`;

/* App Store のボタン（HTML の data-store の所にも出す）。URL が空のあいだは「準備中」の札 */
window.storeHTML = (cls = "") => {
  const url = SITE.appStoreUrl;
  const icon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10.5 5h3"/><circle cx="12" cy="18" r="1"/></svg>';
  const label = url
    ? "<small>Download on the</small><b>App Store</b>"
    : "<small>iPhoneアプリ</small><b>App Store<em>準備中</em></b>";
  return url
    ? `<a class="store${cls && " " + cls}" href="${url}" target="_blank" rel="noopener">${icon}<span>${label}</span></a>`
    : `<span class="store${cls && " " + cls}" role="note" aria-label="App Store 配信準備中">${icon}<span>${label}</span></span>`;
};

(() => {
  if (typeof document === "undefined") return; /* tools/ のプログラムから読んだときは、上の設定だけ使う */
  if (window.__owSite) return;
  window.__owSite = true;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isHome = () => document.body.dataset.page === "home";

  /* ---------- ヘッダーとスマホのメニュー ---------- */
  const header = $(".hd");
  const menuButton = $(".hd-menu");
  const setMenu = (open) => {
    root.classList.toggle("menu-open", open);
    document.body.classList.toggle("menu-open", open);
    menuButton.setAttribute("aria-expanded", open);
    menuButton.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
  };
  menuButton.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  $$(".sp-menu a").forEach((a) =>
    a.addEventListener("click", (e) =>
      setTimeout(() => {
        if (!e.defaultPrevented) setMenu(false);
      }, 0),
    ),
  );
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    setMenu(false);
    closeMovie();
  });

  /* 少しスクロールしたら、ヘッダーを濃くする */
  const onScroll = () => header.classList.toggle("solid", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- HTML の「ここに出す」の印に、中身を入れる ---------- */
  const esc = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const newsItem = (n, i) =>
    `<a class="news-item rv d${Math.min(i, 4)}" href="news-${encodeURIComponent(n.id)}.html"><time datetime="${n.date.replace(/\./g, "-")}">${n.date}</time><span class="tag ${n.tag}">${NEWS_TAG[n.tag] || "お知らせ"}</span><h3>${esc(n.title)}</h3><span class="go" aria-hidden="true">→</span></a>`;
  window.newsItemHTML = newsItem;

  const fillParts = (area) => {
    $$("[data-contact]", area).forEach((el) => {
      el.innerHTML = SITE.contact
        ? `<a class="contact-mail" href="mailto:${SITE.contact}">${SITE.contact}</a>`
        : "（メールアドレスは準備中です。決まりしだい、ここに載せます）";
    });
    $$("[data-operator]", area).forEach((el) => (el.textContent = SITE.operator));
    $$("[data-store]", area).forEach((el) => (el.outerHTML = storeHTML(el.dataset.store)));
    $$("[data-sns]", area).forEach((el) => {
      const cls = el.dataset.sns;
      const html = snsHTML(cls);
      /* トップの列（hero-sns）だけは、App Store のボタンもいっしょに並べる */
      el.outerHTML =
        cls === "hero-sns" ? html.replace('<div class="sns hero-sns">', (tag) => tag + storeHTML()) : html;
    });
    $$("[data-news-latest]", area).forEach((el) => {
      el.innerHTML = (window.NEWS || [])
        .slice(0, +el.dataset.newsLatest || 3)
        .map(newsItem)
        .join("");
    });
    $$("canvas[data-petals]", area).forEach((c) => petals(c, { n: +c.dataset.petals || 46 }));
    watchReveal(area);
  };

  /* ---------- スクロールに合わせて中身を出す（.rv → .rv.in）。トップだけの動きで、ほかのページははじめから見せる ---------- */
  const revealer = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        revealer.unobserve(e.target);
      }),
    { rootMargin: "0px 0px -8% 0px" },
  );
  window.watchReveal = (area = document) => {
    root.classList.toggle("rv-off", !isHome());
    $$(".rv:not(.in)", area).forEach((el) => (isHome() ? revealer.observe(el) : el.classList.add("in")));
  };

  /* ---------- 動画の小窓（data-yt="pv" か "op" を押すと開く） ---------- */
  /* YouTube の動画。h＝横（パソコン用）、v＝縦（スマホ用）、t＝名前 */
  const YT = {
    pv: { h: "_FEhVNyJrwI", v: "tbc39yXXjtI", t: "プロモーション映像" },
    op: { h: "64Qg-vbznxA", v: "cBmBSB1yWxU", t: "オープニング映像" },
  };
  window.OW_YT = YT;
  let modal = null;
  let resumeBgm = false;
  const makeModal = () => {
    modal = document.createElement("div");
    modal.className = "modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.innerHTML = `<div class="modal-box yt"><button class="modal-x" type="button" aria-label="閉じる">×</button><iframe allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`;
    document.body.append(modal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal || e.target.closest(".modal-x")) closeMovie();
    });
  };
  function openMovie(key) {
    const movie = YT[key];
    if (!movie) return;
    if (!modal) makeModal();
    const tall = matchMedia("(max-width:760px), (orientation:portrait) and (max-width:1024px)").matches;
    const box = $(".modal-box", modal);
    const frame = $("iframe", modal);
    box.classList.toggle("yt-v", tall);
    frame.title = movie.t;
    frame.src = `https://www.youtube-nocookie.com/embed/${tall ? movie.v : movie.h}?autoplay=1&rel=0&playsinline=1&modestbranding=1`;
    /* 画面いっぱいに出す（閉じるボタンの分だけあける）。ページ全体の倍率（zoom）の分は割っておく */
    const zoom = parseFloat(getComputedStyle(root).zoom) || 1;
    const width = (innerWidth - 24) / zoom;
    const height = (innerHeight - 76) / zoom;
    box.style.width = Math.floor(Math.min(width, height * (tall ? 9 / 16 : 16 / 9))) + "px";
    resumeBgm = !!(window.owBgm && owBgm.hush());
    owTrack("movie_play", { movie: "yt_" + key + (tall ? "_v" : "_h") });
    modal.setAttribute("aria-label", movie.t);
    modal.classList.add("open");
    $(".modal-x", modal).focus();
  }
  function closeMovie() {
    if (!modal || !modal.classList.contains("open")) return;
    modal.classList.remove("open");
    $("iframe", modal).src = "about:blank";
    if (resumeBgm) owBgm.resume();
    resumeBgm = false;
  }
  window.openYT = openMovie;
  document.addEventListener("click", (e) => {
    const button = e.target.closest("[data-yt]");
    if (!button) return;
    e.preventDefault();
    openMovie(button.dataset.yt);
  });

  /* ---------- 桜と紙吹雪（canvas に描く） ---------- */
  window.petals = (cv, opt = {}) => {
    if (!cv || reduce) return;
    const ctx = cv.getContext("2d"),
      N = opt.n || 46,
      P = [];
    let W = 0,
      H = 0,
      dpr = 1,
      run = true,
      raf = 0;
    const fit = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const mk = (y) => {
      const gold = Math.random() < (opt.gold ?? 0.35);
      return {
        x: Math.random() * W,
        y: y ?? Math.random() * H,
        s: gold ? 3 + Math.random() * 4 : 6 + Math.random() * 7,
        vy: 0.35 + Math.random() * 0.8,
        vx: -0.3 + Math.random() * 0.9,
        r: Math.random() * 6.3,
        vr: -0.03 + Math.random() * 0.06,
        fl: Math.random() * 6.3,
        gold,
        hue: Math.random(),
      };
    };
    fit();
    for (let i = 0; i < N; i++) P.push(mk());
    addEventListener("resize", fit);
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (const p of P) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.fl) * 0.35;
        p.r += p.vr;
        p.fl += 0.02;
        if (p.y > H + 20 || p.x > W + 20 || p.x < -20) Object.assign(p, mk(-20));
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        const sq = Math.abs(Math.cos(p.fl * 1.6));
        if (p.gold) {
          ctx.fillStyle = p.hue > 0.5 ? "rgba(255,221,128,.9)" : "rgba(242,180,60,.85)";
          ctx.fillRect(-p.s / 2, (-p.s * sq) / 2, p.s, p.s * sq * 1.4);
        } else {
          ctx.scale(1, 0.55 + sq * 0.45);
          ctx.fillStyle = p.hue > 0.5 ? "rgba(255,183,206,.85)" : "rgba(255,150,186,.75)";
          ctx.beginPath();
          ctx.moveTo(0, -p.s);
          ctx.bezierCurveTo(p.s * 0.9, -p.s * 0.6, p.s * 0.7, p.s * 0.7, 0, p.s);
          ctx.bezierCurveTo(-p.s * 0.7, p.s * 0.7, -p.s * 0.9, -p.s * 0.6, 0, -p.s);
          ctx.fill();
        }
        ctx.restore();
      }
      if (run) raf = requestAnimationFrame(draw);
    };
    const vis = new IntersectionObserver(([e]) => {
      const on = e.isIntersecting && !document.hidden;
      if (on && !run) {
        run = true;
        draw();
      } else if (!on) {
        run = false;
        cancelAnimationFrame(raf);
      }
    });
    vis.observe(cv);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        run = false;
        cancelAnimationFrame(raf);
      } else if (!run) {
        run = true;
        draw();
      }
    });
    draw();
  };

  /* パソコン（幅1024px以上）：小さすぎる字を20pxまで大きくする（上のメニューなど、下に書いた所は除く） */
  function owMinFont(root) {
    if (!matchMedia("(min-width:1024px)").matches) return;
    const W = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT),
      done = new Set();
    while (W.nextNode()) {
      const e = W.currentNode.parentElement;
      if (!e || done.has(e) || !W.currentNode.textContent.trim()) continue;
      done.add(e);
      if (
        e.closest(
          ".hero,.hd,.sp-menu,.bgm,.bgm-vol,.bgm-tip,.og-gate,.hero-side,.marquee,svg,.rk-tabs,.sec-hd .en,.pd-base,.hsl-nav,.hp,.gd",
        )
      )
        continue;
      if (parseFloat(getComputedStyle(e).fontSize) < 20) {
        e.style.fontSize = "20px";
        e.dataset.minf = "1";
      }
    }
  }
  window.owMinFont = owMinFont;
  setTimeout(() => owMinFont(), 300);
  setTimeout(() => owMinFont(), 1500);
  new MutationObserver(() => {
    clearTimeout(owMinFont.t);
    owMinFont.t = setTimeout(() => owMinFont(), 120);
  }).observe(document.body, { childList: true, subtree: true });

  /* ---------- ページの移動：BGM を止めないため、ページを読み直さずに中身（main）だけ入れかえる ---------- */
  const withoutQuery = (url) => url.split("?")[0];
  const loadedScripts = new Set();
  const loadScript = (src) => {
    const key = withoutQuery(src);
    if (loadedScripts.has(key) || $$("script[src]").some((s) => withoutQuery(s.src) === key)) return null;
    return new Promise((done) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = script.onerror = () => {
        loadedScripts.add(key);
        done();
      };
      document.body.append(script);
    });
  };
  /* CSS は、どのページから移動してきても同じ順番になるように入れる（共通 → 共通の話題 → ページ専用） */
  const CSS_ORDER = ["site", "feature", "ranking", "wow", "comic"];
  const cssRank = (href) => {
    const i = CSS_ORDER.indexOf(withoutQuery(href).split("/").pop().replace(".css", ""));
    return i < 0 ? CSS_ORDER.length : i;
  };
  const loadCss = (href) => {
    if ($$('link[rel="stylesheet"]').some((l) => withoutQuery(l.href) === withoutQuery(href))) return null;
    const links = $$('link[rel="stylesheet"][href*="assets/css/"]');
    return new Promise((done) => {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      link.onload = link.onerror = done;
      const next = links.find((l) => cssRank(l.href) > cssRank(href));
      if (next) next.before(link);
      else links[links.length - 1].after(link);
    });
  };

  /* 移った先のページで、もう一度動かす物（それぞれのファイルにある） */
  const MOUNTS = ["owFaqMount", "owRankMount", "owCharaPoke", "owCharaMount", "owNewsMount", "owSubnavMount"];

  let moving = false;
  async function go(url, push = true) {
    if (moving) return;
    moving = true;
    try {
      const fromMenu = document.body.classList.contains("menu-open");
      /* サポートへ行くとき・サポートから出るときは、シスターズのカットインを出さない */
      const quiet = document.body.dataset.page === "support" || /(^|\/)(support|help)[\w-]*\.html/.test(url);
      /* スマホのメニュー（幕）から来たときは、もう一度閉じる動きはせず、幕を下ろした状態から開く */
      if (fromMenu && !quiet && window.owCurtainSet) {
        owCurtainSet();
        setMenu(false);
      }
      const [response] = await Promise.all([
        fetch(url, { credentials: "same-origin" }),
        !fromMenu && !quiet && window.owCurtainClose ? owCurtainClose() : null,
      ]);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const next = new DOMParser().parseFromString(await response.text(), "text/html");
      const absolute = (el, name) => new URL(el.getAttribute(name), url).href;
      await Promise.all($$('link[rel="stylesheet"]', next).map((l) => loadCss(absolute(l, "href"))));

      if (push) history.pushState({ ow: 1 }, "", url);
      document.title = next.title;
      $('meta[name="description"]').content = $('meta[name="description"]', next).content;
      document.body.dataset.page = next.body.dataset.page || "";
      header.className = $(".hd", next).className;
      onScroll();
      const here = $(".hd-nav [aria-current]", next);
      $$(".hd-nav a, .sp-menu nav a").forEach((a) => {
        if (here && a.getAttribute("href") === here.getAttribute("href"))
          a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
      });
      root.style.overflow = "";
      const main = document.importNode($("main", next), true);
      $("main").replaceWith(main);
      setMenu(false);
      const target = document.getElementById(new URL(url, location.href).hash.slice(1));
      if (target) target.scrollIntoView();
      else scrollTo(0, 0);

      for (const script of $$("script[src]", next)) await loadScript(absolute(script, "src"));
      fillParts(main);
      if (window.owSnap) owSnap();
      /* HTML に直接書いてあるプログラム（アクセス解析と、そのページだけの動き）も動かす */
      for (const script of $$("script:not([src]):not([type])", next)) {
        try {
          new Function(script.textContent)();
        } catch (e) {
          console.error(e);
        }
      }
      for (const mount of MOUNTS) window[mount]?.();
      dispatchEvent(new Event("ow:page"));
    } catch {
      location.href = url; /* うまくいかなかったら、ふつうに移動する */
    }
    window.owCurtainOpen?.();
    moving = false;
  }
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a[href]");
    if (!a || a.target || a.hasAttribute("download")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/(\.html|\/)$/.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.search === location.search) {
      if (url.hash) return; /* 同じページの中（#〜）は、ふつうに動く */
      e.preventDefault();
      scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    e.preventDefault();
    go(url.href);
  });
  addEventListener("popstate", () => go(location.href, false));

  /* ---------- 数字のカウントアップ（data-count） ---------- */
  const counter = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        counter.unobserve(e.target);
        const goal = +e.target.dataset.count;
        const start = performance.now();
        const step = (now) => {
          const k = Math.min(1, (now - start) / 1100);
          e.target.textContent = Math.round(goal * (1 - (1 - k) ** 3));
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }),
    { threshold: 0.6 },
  );
  const watchCounts = () =>
    $$("[data-count]:not([data-cw])").forEach((el) => {
      el.dataset.cw = 1;
      counter.observe(el);
    });
  watchCounts();
  addEventListener("ow:page", watchCounts);

  /* ---------- ボタンを押した数（アクセス解析） ---------- */
  document.addEventListener("click", (e) => {
    const button = e.target.closest(".store, .og-go, .hero-co, .btn");
    if (!button) return;
    const name = button.matches(".store")
      ? "store_click"
      : button.matches(".og-go")
        ? "gate_open"
        : button.matches(".hero-co")
          ? "collab_click"
          : "button_click";
    owTrack(name, { label: button.textContent.trim().slice(0, 40) });
  });

  fillParts(document);
})();
