/* =========================================================
   サポートページ（ヘルプセンター）
   ・中身は tools/build_help.js が help-data.js から前もって HTML に書きこむ
     （support.html・help-<質問のid>.html・help-c-<分類のid>.html）。help-data.js を直したら必ず作り直す
   ・このファイルは、書きこんだページに動き（その場の検索・メールのボタン）を付ける
   ・help.html は検索の結果（?q=）を出すページ。古いアドレス（help.html?a=／?c=）は新しいページへ移す
   ・メールのボタンは、件名と「書くこと」を入れてメールを開く（送り先は SITE.contact）
   ========================================================= */
(() => {
  const W = typeof window !== "undefined" ? window : globalThis,
    H = W.HELP;
  if (!H) return;
  const D = typeof document !== "undefined" ? document : null;
  const $ = (s, r = D) => r.querySelector(s);
  const esc = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const ymd = (u) => {
    const [y, m, d] = u.split("-").map(Number);
    return `${y}年${m}月${d}日`;
  };
  const aUrl = (id) => `help-${id}.html`,
    cUrl = (id) => `help-c-${id}.html`;
  const track = (n, p) => {
    try {
      W.owTrack && W.owTrack(n, p);
    } catch {
      /* 記録できなくても続ける */
    }
  };

  /* ---- 検索（ひらがな・カタカナ・全角半角をそろえて、言葉が多く当たる順） ---- */
  const k2h = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
  const norm = (s) => {
    let t = String(s);
    try {
      t = t.normalize("NFKC");
    } catch {
      /* 古いブラウザでも続ける */
    }
    return k2h(t.toLowerCase()).replace(/[\s、。，．・！？!?「」『』（）()〜~]/g, "");
  };
  const plain = (html) => html.replace(/<[^>]+>/g, " ");
  let normed = false;
  const prep = () => {
    if (normed) return;
    normed = true;
    H.ARTS.forEach((a) => {
      a.nt = norm(a.t);
      a.nk = a.k.map((k) => norm(k));
      a.nb = norm(plain(a.b));
    });
  };
  const search = (q) => {
    prep();
    const words = String(q)
      .split(/[\s\u3000]+/)
      .map((w) => norm(w))
      .filter(Boolean);
    if (!words.length) return [];
    return H.ARTS.map((a) => {
      let s = 0,
        all = true;
      words.forEach((w) => {
        let hit = 0;
        if (a.nt.indexOf(w) >= 0) hit += 5;
        const kn = a.nk
          .filter((k) => k.indexOf(w) >= 0 || (k.length >= 2 && w.indexOf(k) >= 0))
          .reduce((m, k) => m + (w.indexOf(k) >= 0 ? k.length : 2), 0);
        hit += Math.min(kn, 12);
        if (w.length >= 2 && w.indexOf(a.nt.slice(0, 4)) >= 0) hit += 2;
        if (a.nb.indexOf(w) >= 0) hit += 1;
        if (!hit) all = false;
        s += hit;
      });
      return { a, s: all ? s : s / 3 };
    })
      .filter((x) => x.s >= 1)
      .sort((x, y) => y.s - x.s)
      .map((x) => x.a);
  };
  H.search = search; /* 葵のボット（faq-bot.js）からも使う */

  /* ---- メール（件名と書くことを入れて開く） ---- */
  const contact = () => (W.SITE && W.SITE.contact) || "";
  const mailHref = (topic) => {
    const to = contact();
    if (!to) return "support.html#contact";
    const sub = `【お笑い道場】お問い合わせ${topic ? `（${topic}）` : ""}`;
    const body = [
      "お笑い道場 なんでやねん サポート係 さま",
      "",
      "■ 芸名：",
      "■ あなたのID（設定 →「その他」の下の方）：",
      "■ 機種（例：iPhone 15）：",
      "■ iOS のバージョン（設定 → 一般 → 情報）：",
      "■ 起きた日時：",
    ]
      .concat(topic ? [`■ 見ていた質問：${topic}`] : [], [
        "■ 起きたこと・ご用件（できるだけくわしく）：",
        "",
        "",
        "※ スクリーンショットがあれば、このメールに付けてください。",
      ])
      .join("\n");
    return `mailto:${to}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(body)}`;
  };
  /* 書きこむときはアドレスなし（迷惑メール対策）。開いたあと bind が href を入れる */
  const mailBtn = (topic) =>
    `<a class="hp-mail" href="support.html#contact" data-mail="${esc(topic || "")}"><span aria-hidden="true">✉</span>メールで問い合わせる</a>`;

  /* ---- 部品 ---- */
  /* 長い分類名は「・」の所だけで改行する（CSS の word-break:keep-all と組で使う） */
  const wb = (t) => esc(t).replace(/・/g, "・<wbr>").replace(/（/g, "<wbr>（");
  const searchBox = (q = "") =>
    `<form class="hp-search" role="search" action="help.html"><label class="sr" for="hpq">質問をさがす</label><span class="hp-sic" aria-hidden="true"></span><input id="hpq" name="q" type="search" value="${esc(q)}" placeholder="例：機種変更、ガチャ 確率、回答回数" autocomplete="off" enterkeyhint="search"><button type="submit">さがす</button></form>`;
  const artLink = (a) => {
    const C = H.cat(a.c);
    return `<li><a href="${aUrl(a.id)}"><small>${C.i} ${esc(C.n)}</small><span>${esc(a.t)}</span></a></li>`;
  };
  const catCard = (C) => {
    const L = H.ARTS.filter((a) => a.c === C.id);
    return `<div class="hp-cat" id="cat-${C.id}"><a class="hp-cat-hd" href="${cUrl(C.id)}"><i aria-hidden="true">${C.i}</i><span><b>${wb(C.n)}</b><small>${wb(C.d)}</small></span></a><ul>${L.slice(
      0,
      3,
    )
      .map((a) => `<li><a href="${aUrl(a.id)}">${esc(a.t)}</a></li>`)
      .join(
        "",
      )}</ul><a class="hp-more" href="${cUrl(C.id)}"><span>全${L.length}件の質問を見る</span><i aria-hidden="true">→</i></a></div>`;
  };
  const crumb = (items) =>
    `<nav class="hp-crumb" aria-label="現在地"><a href="support.html">サポート</a>${items.map(([n, u]) => `<span aria-hidden="true">›</span>${u ? `<a href="${u}">${esc(n)}</a>` : `<b>${esc(n)}</b>`}`).join("")}</nav>`;
  const stillBox = (topic) =>
    `<section class="hp-still"><img src="assets/img/face_aoi.webp" alt="" width="64" height="64"><div><h2>解決しないときは</h2><p>下のボタンを押すと、<b>書くこと（芸名・ID・機種・起きたこと）</b>が入った状態でメールが開きます。</p><ul><li>起きた<b>日時</b>と、どの<b>画面</b>か</li><li><b>スクリーンショット</b>（あれば）</li><li>コイン・アイテムがなくなったときは、<b>何がいくつ</b>なくなったか</li></ul>${mailBtn(topic)}<p class="hp-mail-addr">メール：<span data-contact>サポートのページの「お問い合わせ」をご覧ください</span></p></div></section>`;
  const sideCats = (cur) =>
    `<aside class="hp-side"><h2>質問の分類</h2><ul>${H.CATS.map((C) => `<li><a href="${cUrl(C.id)}"${C.id === cur ? ' aria-current="page"' : ""}><i aria-hidden="true">${C.i}</i><span>${wb(C.n)}</span><small>${H.ARTS.filter((a) => a.c === C.id).length}</small></a></li>`).join("")}</ul></aside>`;
  const listItems = (L) =>
    L.map(
      (a) =>
        `<li><a href="${aUrl(a.id)}"><span><small>${H.cat(a.c).i} ${esc(H.cat(a.c).n)}</small>${esc(a.t)}</span><i aria-hidden="true">›</i></a></li>`,
    ).join("");

  /* ---- 中身（HTML の文字）を作る：tools/build_help.js と、検索の結果で使う ---- */
  const R = {
    home: () => `<div class="hp-hero">${searchBox()}<p class="hp-hint">言葉を入れると、すぐに答えをさがします</p><div class="hp-live" id="hplive" hidden></div></div>
<div class="hp-sec"><h2 class="hp-h"><small lang="en">POPULAR</small>よく見られている質問</h2><ul class="hp-pop">${H.POP.map((id) => artLink(H.byId[id])).join("")}</ul></div>
<div class="hp-sec"><h2 class="hp-h"><small lang="en">CATEGORIES</small>分類から質問をさがす</h2><div class="hp-cats">${H.CATS.map(catCard).join("")}</div></div>`,
    art: (A) => {
      const C = H.cat(A.c),
        same = H.ARTS.filter((x) => x.c === A.c && x.id !== A.id),
        rel = A.r.map((id) => H.byId[id]).filter(Boolean);
      return `<div class="hp-top">${crumb([[C.n, cUrl(C.id)], [A.t]])}${searchBox()}</div>
<div class="hp-grid"><div class="hp-main"><div class="hp-art"><div class="hp-meta"><a class="hp-chip" href="${cUrl(C.id)}"><i aria-hidden="true">${C.i}</i>${wb(C.n)}</a><p class="hp-upd">最終更新 <time datetime="${A.u}">${ymd(A.u)}</time></p></div><h1>${esc(A.t)}</h1><div class="hp-body">${A.b}</div></div>
${rel.length ? `<section class="hp-rel"><h2>関連する質問</h2><ul>${rel.map(artLink).join("")}</ul></section>` : ""}
${stillBox(A.t)}
${same.length ? `<section class="hp-rel hp-same"><h2><small>${C.i} ${wb(C.n)}</small>この分類のほかの質問</h2><ul>${same.map((a) => `<li><a href="${aUrl(a.id)}"><span>${esc(a.t)}</span></a></li>`).join("")}</ul></section>` : ""}</div>${sideCats(A.c)}</div>`;
    },
    cat: (C) => {
      const L = H.ARTS.filter((a) => a.c === C.id);
      return `<div class="hp-top">${crumb([[C.n]])}${searchBox()}</div><div class="hp-grid"><div class="hp-main"><div class="hp-art"><header class="hp-art-hd"><i aria-hidden="true">${C.i}</i><div><h1>${wb(C.n)}</h1><p>${wb(C.d)}<span>${L.length}件</span></p></div></header><ul class="hp-list">${L.map((a) => `<li><a href="${aUrl(a.id)}"><span>${esc(a.t)}</span><i aria-hidden="true">›</i></a></li>`).join("")}</ul></div>${stillBox("")}</div>${sideCats(C.id)}</div>`;
    },
    list: (q) => {
      const L = q ? search(q) : H.ARTS;
      return `<div class="hp-top">${crumb([[q ? "検索結果" : "質問の一覧"]])}${searchBox(q || "")}</div><div class="hp-grid"><div class="hp-main"><div class="hp-art"><header class="hp-art-hd hp-art-hd-s"><div><h1>${q ? `「${esc(q)}」の検索結果` : "質問の一覧"}</h1><p><span>${L.length}件</span></p></div></header>${q && !L.length ? `<p class="hp-none">見つかりませんでした。言葉を短くするか、ちがう言い方でためしてください（例：「機種変更」「確率」）。</p>` : ""}<ul class="hp-list">${listItems(L)}</ul></div>${stillBox("")}</div>${sideCats("")}</div>`;
    },
    aUrl,
    cUrl,
    plain,
  };
  H.R = R;
  if (!D) return; /* tools/build_help.js（node）からはここまで */

  /* ---- 動きを付ける ---- */
  const bind = (root) => {
    root.querySelectorAll("[data-mail]").forEach((a) => {
      a.setAttribute("href", mailHref(a.getAttribute("data-mail") || ""));
    });
    root.querySelectorAll("[data-contact]").forEach((el) => {
      const c = contact();
      if (c) el.innerHTML = `<a class="contact-mail" href="mailto:${c}">${c}</a>`;
    });
    root.querySelectorAll(".hp-ok").forEach((box) =>
      box.querySelectorAll("[data-ok]").forEach(
        (b) =>
          (b.onclick = () => {
            const ok = b.getAttribute("data-ok") === "1";
            track("help_vote", { id: box.getAttribute("data-id") || "", ok: ok ? 1 : 0 });
            box.innerHTML = ok
              ? "<span>ありがとうございます！ お役に立ててよかったです。</span>"
              : "<span>ごめんなさい。下の「解決しないときは」から、くわしく教えてください。</span>";
            const st = $(".hp-still", root);
            if (!ok && st) st.scrollIntoView({ behavior: "smooth", block: "center" });
          }),
      ),
    );
    const inp = $("#hpq", root),
      live = $("#hplive", root);
    if (inp && live) {
      let t;
      inp.addEventListener("input", () => {
        clearTimeout(t);
        t = setTimeout(() => {
          const q = inp.value.trim();
          if (!q) {
            live.hidden = true;
            live.innerHTML = "";
            return;
          }
          const L = search(q).slice(0, 6);
          live.hidden = false;
          live.innerHTML = L.length
            ? `<ul>${L.map(artLink).join("")}</ul><a class="hp-live-all" href="help.html?q=${encodeURIComponent(q)}">「${esc(q)}」の結果を全部見る →</a>`
            : `<p class="hp-none">見つかりませんでした。別の言葉でさがすか、下の葵に聞いてみてください。</p>`;
        }, 160);
      });
    }
    const f = $("form.hp-search", root);
    if (f && inp)
      f.addEventListener("submit", () => track("help_search", { q: inp.value.trim().slice(0, 40) }));
  };
  D.addEventListener("click", (e) => {
    const m = e.target && e.target.closest && e.target.closest("[data-mail]");
    if (m) track("help_mail", { topic: m.getAttribute("data-mail") || "top" });
  });

  const run = () => {
    D.querySelectorAll("[data-help]").forEach((el) => {
      const kind = el.getAttribute("data-help");
      if (kind === "search") {
        /* help.html：検索の結果。古いアドレスは新しいページへ */
        let P = null;
        try {
          P = new URLSearchParams(location.search);
        } catch {
          /* 古いブラウザでも続ける */
        }
        const a = P && P.get("a"),
          c = P && P.get("c"),
          q = P && P.get("q");
        if (a && H.byId[a]) return void location.replace(aUrl(a));
        if (c && H.cat(c)) return void location.replace(cUrl(c));
        if (q) {
          el.innerHTML = R.list(q);
          D.title = `「${q}」の検索結果｜サポート｜ボケて！ツッコんで！お笑い道場なんでやねん！`;
          track("help_search_page", { q: q.slice(0, 40) });
        }
      }
      bind(el);
    });
    D.querySelectorAll("[data-help-mail]").forEach((el) => {
      el.innerHTML = mailBtn("");
      bind(el);
    });
  };
  D.readyState === "loading" ? D.addEventListener("DOMContentLoaded", run) : run();
  W.addEventListener(
    "ow:page",
    run,
  ); /* ページの切りかえ（site.js の go）のあとも、メールのボタン・その場の検索を付け直す */
})();
