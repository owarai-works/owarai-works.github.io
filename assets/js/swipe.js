/* =========================================================
   スマホのトップ：1つの話題を1画面ずつ見せる
   ・owSnap：話題を1画面の高さにそろえ、横に並ぶカードを横スワイプにする
   ・owFadeGo：縦のスワイプとホイールで、いまの話題を消して、次の話題の頭へ移る
   ========================================================= */
(() => {
  if (window.owSnap) return;
  const $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* スマホのトップ（幅760px以下）：1つの話題＝1画面にする（site.css の html.snap）。
     横に並べたカード（HS）は横スワイプにし、それでも入らない話題は、中身（.wrap）を少し縮めて1画面に入れる */
  const SNAP_PAGES = ["home"]; /* ゲーム紹介は長い話題が多いので、1画面ずつには止めない */
  const HS =
    ".pts,.gs-phones,.feat,#rankbox .rk-grid,.more3,.vs-cards,.banzuke,.lvls,.modes,.road-map,.steps";
  function owSnap() {
    const on =
        SNAP_PAGES.includes(document.body.dataset.page || "") && matchMedia("(max-width:760px)").matches,
      R = document.documentElement;
    R.classList.toggle("snap", on);
    const panels = $$("main>section,main>header.ph,footer.ft");
    panels.forEach((sec) => {
      const w = sec.querySelector(":scope>.wrap");
      if (w) {
        w.style.zoom = "";
        w.style.transform = "";
      }
    });
    if (!on) return;
    const hd = $(".hd"),
      sn = $(".subnav"),
      hh =
        (hd ? Math.round(hd.getBoundingClientRect().height) : 58) +
        (sn ? Math.round(sn.getBoundingClientRect().height) : 0);
    R.style.setProperty("--hdh", hh + "px");
    R.style.setProperty("--hdb", (hd ? Math.round(hd.getBoundingClientRect().height) : 58) + "px");
    R.style.setProperty("--snh", `calc(100svh - ${hh}px)`);
    $$(HS).forEach((el) => {
      if (el.dataset.hs) return;
      el.dataset.hs = "1";
      el.classList.add("hs");
      const n = el.children.length;
      if (n < 2) return;
      const d = document.createElement("div");
      d.className = "hs-dots";
      d.setAttribute("aria-hidden", "true");
      d.innerHTML = "<i></i>".repeat(n);
      el.after(d);
      const upd = () => {
        const i = Math.round((el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth)) * (n - 1));
        [...d.children].forEach((x, k) => x.classList.toggle("on", k === i));
      };
      /* 横にスワイプできることを伝える：左右の矢印・「スワイプで次へ」・はじめに少し動いて見せる */
      const box = document.createElement("div");
      box.className = "hs-box";
      el.before(box);
      box.append(el);
      const arr = (k) => {
        const a = document.createElement("button");
        a.type = "button";
        a.className = "hs-arr " + (k > 0 ? "r" : "l");
        a.setAttribute("aria-label", k > 0 ? "次へ" : "前へ");
        a.onclick = () => {
          const w =
            el.children[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(el).columnGap) || 0);
          el.scrollBy({ left: k * w, behavior: "smooth" });
        };
        box.append(a);
        return a;
      };
      const aL = arr(-1),
        aR = arr(1);
      const hint = document.createElement("p");
      hint.className = "hs-hint";
      hint.innerHTML = `<span>スワイプで次へ</span><i aria-hidden="true">›</i>`;
      d.after(hint);
      const upd2 = () => {
        const m = el.scrollWidth - el.clientWidth - 4;
        aL.hidden = el.scrollLeft < 4;
        aR.hidden = el.scrollLeft > m;
        hint.classList.toggle("end", el.scrollLeft > m);
      };
      el.addEventListener("scroll", upd2, { passive: true });
      upd2();
      const io2 = new IntersectionObserver(
        (es) =>
          es.forEach((e) => {
            if (!e.isIntersecting || el.dataset.nudged) return;
            el.dataset.nudged = "1";
            setTimeout(() => {
              if (el.scrollLeft > 4) return;
              el.scrollTo({ left: 70, behavior: "smooth" });
              setTimeout(() => el.scrollTo({ left: 0, behavior: "smooth" }), 550);
            }, 700);
          }),
        { threshold: 0.6 },
      );
      io2.observe(el);
      el.addEventListener("scroll", upd, { passive: true });
      upd();
      /* 指をはなしたあと、カードが中途半端な位置で止まったら、いちばん近いカードにぴったり合わせる */
      let st = 0;
      const snapNear = () => {
        const kids = [...el.children];
        if (!kids.length) return;
        const pl = parseFloat(getComputedStyle(el).paddingLeft) || 0;
        let best = 0,
          bd = 1e9;
        kids.forEach((c) => {
          const x = el.scrollLeft + c.getBoundingClientRect().left - el.getBoundingClientRect().left - pl,
            dd = Math.abs(x - el.scrollLeft);
          if (dd < bd) {
            bd = dd;
            best = x;
          }
        });
        if (bd > 2) el.scrollTo({ left: best, behavior: "smooth" });
      };
      el.addEventListener(
        "scroll",
        () => {
          clearTimeout(st);
          st = setTimeout(snapNear, 160);
        },
        { passive: true },
      );
    });
    const fit = () => {
      panels.forEach((sec) => {
        if (sec.classList.contains("hero")) return;
        const w = sec.querySelector(":scope>.wrap");
        if (!w) return;
        w.style.zoom = "";
        const cs = getComputedStyle(sec),
          pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom),
          need = w.scrollHeight;
        w.style.transform = "";
        const avail = sec.clientHeight - pad;
        /* 入りきらない分だけ、見た目を縮める（zoom だと iPhone で幅がはみ出すので transform を使う） */
        if (need > avail + 1) {
          w.style.transformOrigin = "center center";
          w.style.transform = `scale(${Math.max(0.72, avail / need).toFixed(3)})`;
        }
      });
    };
    fit();
    setTimeout(fit, 600);
    setTimeout(fit, 2000);
  }
  window.owSnap = owSnap;
  {
    let t = 0;
    addEventListener("resize", () => {
      clearTimeout(t);
      t = setTimeout(owSnap, 200);
    });
  }
})();

/* スマホのトップ：縦のスワイプとホイールを受けて、いまの話題を消し、次の話題の頭へ移ってから出す。
   横スワイプ（カードの列）はそのまま */
(() => {
  if (window.__owFadeSnap) return;
  window.__owFadeSnap = true;
  const R = document.documentElement;
  const mob = () => matchMedia("(max-width:760px)").matches;
  const on = () =>
    document.body.dataset.page === "home" &&
    (R.classList.contains("snap") || mob()) &&
    !R.classList.contains("wow-lock") &&
    !R.classList.contains("cmp-lock") &&
    !document.body.classList.contains("menu-open") &&
    !document.querySelector(".modal.open,.fb.open,.thx");
  const panels = () =>
    [...document.querySelectorAll("main>section,footer.ft")].filter((e) => e.offsetHeight > 0);
  const hdb = () => parseFloat(getComputedStyle(R).getPropertyValue("--hdb")) || 58;
  const topOf = (e) =>
    Math.max(
      0,
      Math.round(e.getBoundingClientRect().top + scrollY - (e.classList.contains("hero") ? 0 : hdb())),
    );
  let busy = false;
  let lastGo = 0;
  function go(dir) {
    const nw = Date.now();
    if (busy || nw - lastGo < 450) return;
    lastGo = nw;
    const P = panels();
    if (!P.length) return;
    let target;
    if (R.classList.contains("snap")) {
      const ys = P.map(topOf);
      let i = 0,
        best = 1e9;
      ys.forEach((y, k) => {
        const d = Math.abs(y - scrollY);
        if (d < best) {
          best = d;
          i = k;
        }
      });
      const j = Math.max(0, Math.min(P.length - 1, i + dir));
      if (j === i && best < 4) {
        lastGo = 0;
        return;
      }
      target = ys[j];
    } else {
      /* 次（前）の話題の頭へ。話題が1画面より長いときは1画面ずつ */
      const hd = document.querySelector(".hd"),
        sn = document.querySelector(".subnav");
      let off = hd ? hd.getBoundingClientRect().height : 58;
      if (sn && getComputedStyle(sn).position === "sticky") off += sn.getBoundingClientRect().height;
      const page = innerHeight - off,
        max = document.documentElement.scrollHeight - innerHeight;
      /* 切れ目の候補は main の中のかたまり（見出し・帯・話題）と下の欄。
         進むときは1画面の中でいちばん遠い切れ目へ。なければ1画面分 */
      const els = [
        ...document.querySelectorAll("main>*,main>section>.wrap>*,footer.ft,footer.ft>*>*"),
      ].filter((e) => e.offsetHeight > 40 && getComputedStyle(e).position !== "fixed");
      const tops = [
        ...new Set([0, ...els.map((e) => Math.round(e.getBoundingClientRect().top + scrollY - off - 12))]),
      ]
        .filter((t) => t >= 0)
        .sort((a, b) => a - b);
      const y = scrollY;
      if (dir > 0) {
        const c = tops.filter((t) => t > y + 90 && t <= y + page);
        target = c.length ? c[c.length - 1] : y + page;
      } else {
        const c = tops.filter((t) => t < y - 90 && t >= y - page);
        target = c.length ? c[0] : y - page;
      }
      target = Math.max(0, Math.min(max, Math.round(target)));
      if (Math.abs(target - y) < 4) {
        lastGo = 0;
        return;
      }
    }
    busy = true;
    let veil = document.querySelector(".pg-veil");
    if (!veil) {
      veil = document.createElement("div");
      veil.className = "pg-veil";
      veil.setAttribute("aria-hidden", "true");
      document.body.append(veil);
    }
    veil.classList.add("on");
    setTimeout(() => {
      R.style.scrollSnapType = "none";
      scrollTo({ top: target, behavior: "instant" });
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          veil.classList.remove("on");
          setTimeout(() => {
            R.style.scrollSnapType = "";
            busy = false;
          }, 360);
        }),
      );
    }, 230);
  }
  window.owFadeGo = go;
  let sx = 0,
    sy = 0,
    axis = "",
    startEl = null;
  const scrollableX = (el) => {
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (/(auto|scroll)/.test(cs.overflowX) && e.scrollWidth > e.clientWidth + 2) return true;
    }
    return false;
  };
  const innerScrollY = (el) => {
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      if (e.matches && e.matches(".fb,.fb-log,.sp-menu,.modal,.cmp")) return true;
    }
    return false;
  };
  addEventListener(
    "touchstart",
    (e) => {
      if (!on() || e.touches.length !== 1) {
        axis = "x";
        return;
      }
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
      axis = "";
      startEl = e.target;
    },
    { passive: true },
  );
  addEventListener(
    "touchmove",
    (e) => {
      if (!on() || axis === "x" || innerScrollY(startEl)) return;
      const dx = e.touches[0].clientX - sx,
        dy = e.touches[0].clientY - sy;
      if (!axis && (Math.abs(dx) > 8 || Math.abs(dy) > 8))
        axis = Math.abs(dy) > Math.abs(dx) ? "y" : scrollableX(startEl) ? "x" : "y";
      if (axis === "y" && e.cancelable) e.preventDefault();
    },
    { passive: false },
  );
  addEventListener(
    "touchend",
    (e) => {
      if (!on() || axis !== "y" || innerScrollY(startEl)) return;
      const dy = (e.changedTouches[0] || {}).clientY - sy;
      if (Math.abs(dy) > 36) go(dy < 0 ? 1 : -1);
    },
    { passive: true },
  );
  let wt = 0;
  addEventListener(
    "wheel",
    (e) => {
      if (!on() || innerScrollY(e.target) || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      e.preventDefault();
      const now = Date.now();
      if (now - wt < 650 || Math.abs(e.deltaY) < 8) return;
      wt = now;
      go(e.deltaY > 0 ? 1 : -1);
    },
    { passive: false },
  );
})();
