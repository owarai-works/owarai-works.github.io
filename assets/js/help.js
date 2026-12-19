/* =========================================================
   サポートページ（ヘルプセンター）の画面
   ・support.html：<div data-help="home">  … 検索・よくある質問・分類のカード
   ・help.html   ：<div data-help="page">  … ?a=質問 / ?c=分類 / ?q=検索
   ・メールのボタン：mailto に件名と「書くこと」を入れて開く（アドレスは SITE.contact）
   ========================================================= */
(() => {
  const H = window.HELP; if (!H) return;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const ymd = u => { const [y, m, d] = u.split("-").map(Number); return `${y}年${m}月${d}日`; };
  const aUrl = id => `help.html?a=${id}`, cUrl = id => `help.html?c=${id}`;
  const track = (n, p) => { try { window.owTrack && owTrack(n, p); } catch (e) {} };

  /* ---- 検索（ひらがな・カタカナ・全角半角をそろえて、言葉が多く当たる順） ---- */
  const k2h = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
  const norm = s => k2h(String(s).normalize("NFKC").toLowerCase()).replace(/[\s、。，．・！？!?「」『』（）()〜~]/g, "");
  const plain = html => html.replace(/<[^>]+>/g, " ");
  H.ARTS.forEach(a => { a.nt = norm(a.t); a.nk = a.k.map(norm); a.nb = norm(plain(a.b)); });
  const search = q => {
    const words = String(q).split(/[\s　]+/).map(norm).filter(Boolean); if (!words.length) return [];
    return H.ARTS.map(a => { let s = 0, all = true;
      words.forEach(w => { let hit = 0; if (a.nt.includes(w)) hit += 5; const kn = a.nk.filter(k => k.includes(w) || (k.length >= 2 && w.includes(k))).reduce((m, k) => m + (w.includes(k) ? k.length : 2), 0); hit += Math.min(kn, 12); if (w.length >= 2 && w.includes(a.nt.slice(0, 4))) hit += 2; if (a.nb.includes(w)) hit += 1; if (!hit) all = false; s += hit; });
      return {a, s: all ? s : s / 3}; }).filter(x => x.s >= 1).sort((x, y) => y.s - x.s).map(x => x.a);
  };

  H.search = search;  /* 葵のボット（faq-bot.js）からも使う */
  /* ---- メール（件名と書くことを入れて開く） ---- */
  const mailHref = (topic) => {
    const to = window.SITE && SITE.contact; if (!to) return "";
    const sub = `【お笑い道場】お問い合わせ${topic ? `（${topic}）` : ""}`;
    const body = ["お笑い道場 なんでやねん サポート係 さま", "",
      "■ 芸名：", "■ あなたのID（設定 →「その他」の下の方）：", "■ 機種（例：iPhone 15）：", "■ iOS のバージョン（設定 → 一般 → 情報）：", "■ 起きた日時：",
      ...(topic ? [`■ 見ていた質問：${topic}`] : []), "■ 起きたこと・ご用件（できるだけくわしく）：", "", "", "※ スクリーンショットがあれば、このメールに付けてください。"].join("\n");
    return `mailto:${to}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(body)}`;
  };
  const mailBtn = (topic, cls = "") => { const h = mailHref(topic);
    return h ? `<a class="hp-mail ${cls}" href="${h}" data-mail="${esc(topic || "")}"><span aria-hidden="true">✉</span>メールで問い合わせる</a>` : `<span class="hp-mail off ${cls}">メールアドレスは準備中です</span>`; };
  document.addEventListener("click", e => { const m = e.target.closest && e.target.closest("[data-mail]"); if (m) track("help_mail", {topic: m.dataset.mail || "top"}); });

  /* ---- 部品 ---- */
  const searchBox = (q = "") => `<form class="hp-search" role="search" action="help.html"><label class="sr" for="hpq">質問をさがす</label><span class="hp-sic" aria-hidden="true"></span><input id="hpq" name="q" type="search" value="${esc(q)}" placeholder="例：機種変更、ガチャ 確率、回答回数" autocomplete="off" enterkeyhint="search"><button type="submit">さがす</button></form>`;
  const artLink = a => { const C = H.cat(a.c); return `<li><a href="${aUrl(a.id)}"><small>${C.i} ${esc(C.n)}</small><span>${esc(a.t)}</span></a></li>`; };
  const catCard = C => { const L = H.ARTS.filter(a => a.c === C.id);
    return `<article class="hp-cat" id="cat-${C.id}"><a class="hp-cat-hd" href="${cUrl(C.id)}"><i aria-hidden="true">${C.i}</i><span><b>${esc(C.n)}</b><small>${esc(C.d)}</small></span></a><ul>${L.slice(0, 3).map(a => `<li><a href="${aUrl(a.id)}">${esc(a.t)}</a></li>`).join("")}</ul><a class="hp-more" href="${cUrl(C.id)}">ほかの質問も見る（全${L.length}件）<span aria-hidden="true">→</span></a></article>`; };
  const crumb = items => `<nav class="hp-crumb" aria-label="現在地"><a href="support.html">サポート</a>${items.map(([n, u]) => `<span aria-hidden="true">›</span>${u ? `<a href="${u}">${esc(n)}</a>` : `<b>${esc(n)}</b>`}`).join("")}</nav>`;
  const stillBox = topic => `<section class="hp-still"><img src="assets/img/face_aoi.webp" alt="" width="64" height="64"><div><h2>解決しないときは</h2><p>下のボタンを押すと、<b>書くこと（芸名・ID・機種・起きたこと）</b>が入った状態でメールが開きます。</p><ul><li>起きた<b>日時</b>と、どの<b>画面</b>か</li><li><b>スクリーンショット</b>（あれば）</li><li>コイン・アイテムがなくなったときは、<b>何がいくつ</b>なくなったか</li></ul>${mailBtn(topic)}<p class="hp-mail-addr">メール：<span data-contact></span></p></div></section>`;
  const sideCats = cur => `<aside class="hp-side"><h2>質問の分類</h2><ul>${H.CATS.map(C => `<li><a href="${cUrl(C.id)}"${C.id === cur ? ' aria-current="page"' : ""}><i aria-hidden="true">${C.i}</i>${esc(C.n)}<small>${H.ARTS.filter(a => a.c === C.id).length}</small></a></li>`).join("")}</ul></aside>`;
  const fillContact = root => { root.querySelectorAll("[data-contact]").forEach(el => { el.innerHTML = window.SITE && SITE.contact ? `<a class="contact-mail" href="mailto:${SITE.contact}">${SITE.contact}</a>` : "（準備中）"; }); };

  /* ---- support.html ---- */
  const home = el => {
    el.innerHTML = `<div class="hp-hero">${searchBox()}<p class="hp-hint">言葉を入れると、すぐに答えをさがします</p><div class="hp-live" id="hplive" hidden></div></div>
<section class="hp-sec"><h2 class="hp-h"><i aria-hidden="true">★</i>よく見られている質問</h2><ul class="hp-pop">${H.POP.map(id => artLink(H.byId[id])).join("")}</ul></section>
<section class="hp-sec"><h2 class="hp-h"><i aria-hidden="true">≡</i>分類から質問をさがす</h2><div class="hp-cats">${H.CATS.map(catCard).join("")}</div></section>`;
    const inp = $("#hpq", el), live = $("#hplive", el); let t;
    inp.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { const q = inp.value.trim(); if (!q) { live.hidden = true; live.innerHTML = ""; return; }
      const R = search(q).slice(0, 6); live.hidden = false;
      live.innerHTML = R.length ? `<ul>${R.map(artLink).join("")}</ul><a class="hp-live-all" href="help.html?q=${encodeURIComponent(q)}">「${esc(q)}」の結果を全部見る →</a>` : `<p class="hp-none">見つかりませんでした。別の言葉でさがすか、下の葵に聞いてみてください。</p>`; }, 160); });
    $("form", el).addEventListener("submit", () => track("help_search", {q: inp.value.trim().slice(0, 40)}));
  };

  /* ---- help.html ---- */
  const setMeta = (title, desc) => { document.title = `${title}｜サポート｜ボケて！ツッコんで！お笑い道場なんでやねん！`; const m = $('meta[name="description"]'); if (m && desc) m.setAttribute("content", desc); };
  const page = el => {
    const P = new URLSearchParams(location.search), aid = P.get("a"), cid = P.get("c"), q = P.get("q");
    const A = aid && H.byId[aid];
    if (A) {
      const C = H.cat(A.c), same = H.ARTS.filter(x => x.c === A.c && x.id !== A.id), rel = A.r.map(id => H.byId[id]).filter(Boolean);
      setMeta(A.t, plain(A.b).replace(/\s+/g, " ").trim().slice(0, 110));
      el.innerHTML = `<div class="hp-top">${crumb([[C.n, cUrl(C.id)], [A.t]])}${searchBox()}</div>
<div class="hp-grid"><div class="hp-main"><article class="hp-art"><p class="hp-art-cat"><a href="${cUrl(C.id)}">${C.i} ${esc(C.n)}</a></p><h1>${esc(A.t)}</h1><p class="hp-upd">最終更新：<time datetime="${A.u}">${ymd(A.u)}</time></p><div class="hp-body">${A.b}</div>
<div class="hp-ok"><span>この答えで解決しましたか？</span><button type="button" data-ok="1">はい</button><button type="button" data-ok="0">いいえ</button></div></article>
${rel.length ? `<section class="hp-rel"><h2>関連する質問</h2><ul>${rel.map(artLink).join("")}</ul></section>` : ""}
${stillBox(A.t)}
${same.length ? `<section class="hp-rel hp-same"><h2>${C.i} ${esc(C.n)} のほかの質問</h2><ul>${same.map(a => `<li><a href="${aUrl(a.id)}"><span>${esc(a.t)}</span></a></li>`).join("")}</ul></section>` : ""}</div>${sideCats(A.c)}</div>`;
      el.querySelectorAll("[data-ok]").forEach(b => b.onclick = () => { const ok = b.dataset.ok === "1"; track("help_vote", {id: A.id, ok: ok ? 1 : 0});
        $(".hp-ok", el).innerHTML = ok ? "<span>ありがとうございます！ お役に立ててよかったです。</span>" : `<span>ごめんなさい。下の「解決しないときは」から、くわしく教えてください。</span>`; if (!ok) $(".hp-still", el).scrollIntoView({behavior: "smooth", block: "center"}); });
      track("help_view", {id: A.id});
    } else if (cid && H.cat(cid)) {
      const C = H.cat(cid), L = H.ARTS.filter(a => a.c === cid);
      setMeta(C.n, `${C.n}（${C.d}）についてのよくある質問。`);
      el.innerHTML = `<div class="hp-top">${crumb([[C.n]])}${searchBox()}</div><div class="hp-grid"><div class="hp-main"><div class="hp-art"><h1 class="hp-cat-h1"><i aria-hidden="true">${C.i}</i>${esc(C.n)}</h1><p class="hp-upd">${esc(C.d)}・${L.length}件</p><ul class="hp-list">${L.map(a => `<li><a href="${aUrl(a.id)}"><span>${esc(a.t)}</span><i aria-hidden="true">›</i></a></li>`).join("")}</ul></div>${stillBox("")}</div>${sideCats(cid)}</div>`;
    } else {
      const R = q ? search(q) : [];
      setMeta(q ? `「${q}」の検索結果` : "質問の一覧", "");
      el.innerHTML = `<div class="hp-top">${crumb([[q ? "検索結果" : "質問の一覧"]])}${searchBox(q || "")}</div><div class="hp-grid"><div class="hp-main"><div class="hp-art"><h1 class="hp-cat-h1">${q ? `「${esc(q)}」の検索結果` : "質問の一覧"}</h1><p class="hp-upd">${q ? `${R.length}件` : `${H.ARTS.length}件`}</p>${q && !R.length ? `<p class="hp-none">見つかりませんでした。言葉を短くするか、ちがう言い方でためしてください（例：「機種変更」「確率」）。</p>` : ""}<ul class="hp-list">${(q ? R : H.ARTS).map(a => `<li><a href="${aUrl(a.id)}"><span><small>${H.cat(a.c).i} ${esc(H.cat(a.c).n)}</small>${esc(a.t)}</span><i aria-hidden="true">›</i></a></li>`).join("")}</ul></div>${stillBox("")}</div>${sideCats("")}</div>`;
      if (q) track("help_search_page", {q: q.slice(0, 40), n: R.length});
    }
    fillContact(el); scrollTo(0, 0);
  };

  /* ---- お問い合わせの箱（support.html の一番下）にもメールのボタン ---- */
  const contactBtn = () => document.querySelectorAll("[data-help-mail]").forEach(el => { el.innerHTML = mailBtn(""); });

  const run = () => { document.querySelectorAll("[data-help]").forEach(el => (el.dataset.help === "page" ? page : home)(el)); contactBtn(); };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", run) : run();
})();
