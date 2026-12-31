/* 検索向けの仕上げ（01-01）。homepage で  node tools/build_seo.js   （news-data.js・tools/seo/ を直したら、必ず動かす）
   1 読みもの4ページ（ogiri・odai・boke・tsukkomi）  2 お知らせの記事ページ news-<id>.html と一覧のはじめの中身
   3 robots（準備中は全部 noindex、公開中は決まりどおり）  4 sitemap.xml・llms.txt
   公開する：node tools/build_seo.js --open   また準備中に戻す：--close   （prep.js の PREP も書きかえる） */
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const R = path.join(__dirname, ".."), U = "https://owarai-works.github.io/", rd = f => fs.readFileSync(path.join(R, f), "utf8"), wr = (f, s) => fs.writeFileSync(path.join(R, f), s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c])), plain = s => String(s).replace(/<wbr>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const today = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10), BRAND = "お笑い道場なんでやねん", FULL = "ボケて！ツッコんで！お笑い道場なんでやねん！";
const prepSrc = rd("assets/js/prep.js"), arg = process.argv[2];
let PREP = /const PREP = true/.test(prepSrc);
if (arg === "--open" || arg === "--close") { PREP = arg === "--close"; wr("assets/js/prep.js", prepSrc.replace(/const PREP = (true|false)/, "const PREP = " + PREP)); }
const ORG = {"@type": "Organization", "@id": U + "#org", "name": "ライトルーム お笑い運営部", "url": U, "logo": U + "assets/img/apple-touch-icon.png", "sameAs": ["https://x.com/owarai_dojo", "https://www.youtube.com/@owarai-dojo/"]};
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
const crumbLd = L => ({"@type": "BreadcrumbList", "itemListElement": L.map(([n, u], i) => ({"@type": "ListItem", "position": i + 1, "name": n, "item": U + u}))});
const faqLd = F => ({"@type": "FAQPage", "mainEntity": F.map(([q, a]) => ({"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}}))});

/* 日付：中身（?v= を除く）が変わった日を覚えておく */
const LM = path.join(__dirname, "seo/lastmod.json"); let lm = {}; try { lm = JSON.parse(fs.readFileSync(LM, "utf8")); } catch (e) {}
const stamp = (f, s) => { const h = crypto.createHash("md5").update(s.replace(/\?v=\d+/g, "").replace(/<meta name="robots"[^>]*>/, "").replace(/<!--DATE-->[\s\S]*?<!--\/DATE-->/g, "").replace(/"dateModified":"[^"]*"/, "")).digest("hex"), o = lm[f]; if (!o) lm[f] = {h, d: today, p: today}; else if (o.h !== h) { o.h = h; o.d = today; } return lm[f]; };

/* ページの外わく：お知らせの記事（article.html）の head を元に作る */
const TPL = rd("article.html").split("<body")[0], SC = ["news-data", "site", "sfx", "fun2", "catch", "fun", "faq-bot"], ver = (TPL.match(/type\.css\?v=(\d+)/) || [])[1] || "1";
const page = ({file, title, desc, body, graph, type = "article", img, kind = "guide", js = ""}) => { const url = U + file; let h = TPL.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\n?/g, "").replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`).replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g, (m, a) => a + esc(desc) + '"').replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*"/g, (m, a) => a + esc(title) + '"').replace(/(<meta property="og:url" content=")[^"]*"/, (m, a) => a + url + '"').replace(/(<link rel="canonical" href=")[^"]*"/, (m, a) => a + url + '"').replace(/(<meta property="og:type" content=")[^"]*"/, (m, a) => a + type + '"');
  h = h.replace(/<meta name="theme-color"/, () => ld({"@context": "https://schema.org", "@graph": [ORG, ...graph]}) + '\n<meta name="theme-color"');
  if (kind === "guide") h = h.replace(/(<link rel="stylesheet" href="assets\/css\/pop\.css)/, `<link rel="stylesheet" href="assets/css/guide.css?v=${ver}">\n$1`);
  return `${h}<body data-page="${kind === "guide" ? "guide" : "news"}">\n<main>\n${body}\n</main>\n${SC.map((s, i) => `<script src="assets/js/${s}.js?v=${ver}"${i > 1 ? " defer" : ""}></script>`).join("\n")}\n${js}</body>\n</html>\n`; };

/* 1 読みもの */
const G = require("./seo/pages.js"), OD = JSON.parse(fs.readFileSync(path.join(__dirname, "seo/odai.json"), "utf8"));
const N = OD.cats.reduce((s, c) => s + c.q.length, 0) + OD.aruaru.length + OD.anaume.length;
const CARD = {"ogiri.html": ["💡", "大喜利とは？やり方とコツ", "はじめてでも答えが出る7つのコツ"], "odai.html": ["📝", `大喜利のお題集 全${N}問`, "すぐに使えるお題を種類別に"], "boke.html": ["🖼️", "画像でボケて！", "写真で一言のお題とボケ方のコツ"], "tsukkomi.html": ["👋", "ツッコミとは？", "種類8つと「なんでやねん」の使い方"]};
const cards = not => `<ul class="gd-cards">${Object.entries(CARD).filter(([f]) => f !== not).map(([f, [i, t, d]]) => `<li><a href="${f}"><i aria-hidden="true">${i}</i><b>${t}</b><small>${d}</small></a></li>`).join("")}</ul>`;
const sec = ([id, h, html]) => `<section class="gd-sec" id="${id}"><h2>${h}</h2>${html}</section>`;
for (const g of G) { const f = s => String(s).replace(/\{N\}/g, N); let secs = g.secs.slice();
  if (g.odai) { secs = [...OD.cats.map(c => [c.id, `${c.name} <small>${c.q.length}問</small>`, `<p>${c.tip}</p><ol class="gd-odai">${c.q.map(q => `<li>${esc(q)}</li>`).join("")}</ol>`]), ["aruaru", `あるある <small>${OD.aruaru.length}問</small>`, `<p>「わかる！」と言わせたら勝ち。身近な場面ほど答えやすいお題です。</p><ol class="gd-odai s">${OD.aruaru.map(q => `<li>${esc(q)}</li>`).join("")}</ol>`], ["anaume", `穴埋め（ことわざ） <small>${OD.anaume.length}問</small>`, `<p>□□□□に、本当のことわざとはちがう、面白い言葉を入れてください。</p><ol class="gd-odai s">${OD.anaume.map(q => `<li>${esc(q)}</li>`).join("")}</ol>`]]; }
  if (g.pics) { const act = g.file === "tsukkomi.html" ? "ツッコミ" : "ボケ"; secs.push([g.pics.id, g.pics.h, `<div class="gd-pics">${g.pics.list.map((p, i) => `<figure><img src="assets/img/odai/${p.id}.webp" alt="${act}のお題の画像：${esc(p.odai)}" loading="lazy" width="480" height="360"><figcaption><small>お題 ${i + 1}</small><p>${esc(p.odai)}</p><details><summary>${act}の例を見る</summary><p class="ans">${esc(p.ans)}</p></details></figcaption></figure>`).join("")}</div>`]); }
  secs.push(...(g.after || []));
  const mk = d => { const url = U + g.file, arts = [{"@type": "Article", "@id": url + "#article", "headline": f(g.h1), "description": f(g.desc), "image": U + "assets/img/ogp.jpg", "datePublished": d.p, "dateModified": d.d, "inLanguage": "ja", "mainEntityOfPage": url, "author": {"@id": U + "#org"}, "publisher": {"@id": U + "#org"}, "about": g.crumb}, crumbLd([["ホーム", ""], [g.crumb, g.file]]), faqLd(g.faq)];
    if (g.odai) arts.push({"@type": "ItemList", "name": f(g.h1), "numberOfItems": N, "itemListElement": OD.cats.map((c, i) => ({"@type": "ListItem", "position": i + 1, "name": c.name, "url": url + "#" + c.id}))});
    const jp = d.d.split("-").map(Number);
    return page({file: g.file, title: f(g.title) + "｜" + BRAND, desc: f(g.desc), graph: arts, body: `  <header class="ph">
    <i class="ph-bg" style="background-image:url(assets/img/wp_area4.webp)"></i>
    <div class="wrap"><nav class="crumb" aria-label="現在地"><a href="index.html">HOME</a><span>${g.crumb}</span></nav><span class="en" aria-hidden="true">${g.en}</span><h1>${f(g.h1)}</h1></div>
  </header>
  <article class="gd">
    <div class="gd-lead"><p>${f(g.lead)}</p><div class="gd-pt"><b>このページのポイント</b><ul>${g.points.map(x => `<li>${x}</li>`).join("")}</ul></div><p class="gd-by">書いた人：<span data-operator>ライトルーム お笑い運営部</span>　<!--DATE--><time datetime="${d.d}">${jp[0]}年${jp[1]}月${jp[2]}日</time> 更新<!--/DATE--></p></div>
    <nav class="gd-toc" aria-label="目次"><b>もくじ</b><ol>${[...secs, ["faq", "よくある質問"]].map(s => `<li><a href="#${s[0]}">${s[1].replace(/<small>.*<\/small>/, "")}</a></li>`).join("")}</ol></nav>
    ${secs.map(sec).join("\n    ")}
    <section class="gd-sec" id="faq"><h2>よくある質問</h2><dl class="gd-faq">${g.faq.map(([q, a]) => `<div><dt>${q}</dt><dd>${a}</dd></div>`).join("")}</dl></section>
    <aside class="gd-cta"><img src="assets/img/sis_bust.webp" alt="お笑いシスターズ（日向気猫・水野葵・桜川百萌）" loading="lazy"><div><h2>あなたのひと言、何点？</h2><p>「お笑い道場 なんでやねん」は、大喜利・ボケ・ツッコミをAIが100点満点で採点するお笑いゲーム。基本無料・iPhoneアプリ版は配信準備中です。</p><a class="btn" href="game.html">ゲーム紹介を見る <span class="arw" aria-hidden="true">→</span></a></div></aside>
    <section class="gd-sec"><h2>あわせて読みたい</h2>${cards(g.file)}</section>
  </article>`}); };
  let h = mk({p: today, d: today}); h = mk(stamp(g.file, h)); wr(g.file, h); }

/* 2 お知らせ */
global.window = global; require(path.join(R, "assets/js/news-data.js"));
const nurl = n => `news-${n.id}.html`, iso = n => n.date.replace(/\./g, "-");
const item = n => `<a class="news-item" href="${nurl(n)}"><time datetime="${iso(n)}">${n.date}</time><span class="tag ${n.tag}">${NEWS_TAG[n.tag] || "お知らせ"}</span><h3>${n.title}</h3></a>`;
const put = (f, re, html) => { const s = rd(f), t = s.replace(re, (m, a, b) => a + html + b); if (!re.test(s)) throw Error(f + " に入れる場所がない"); wr(f, t); };
put("news.html", /(<div class="news-list" id="nl">)[\s\S]*?(<\/div>)/, NEWS.map(item).join(""));
put("index.html", /(<div class="news-list" data-news-latest="\d+">)[\s\S]*?(<\/div>)/, NEWS.slice(0, 4).map(item).join(""));
NEWS.forEach((n, i) => { const nw = NEWS[i - 1], od = NEWS[i + 1], desc = plain(n.body).slice(0, 110), file = nurl(n);
  wr(file, page({file, kind: "news", title: `${n.title}｜${BRAND}`, desc, graph: [{"@type": "NewsArticle", "headline": n.title, "description": desc, "image": U + (n.img || "assets/img/ogp.jpg"), "datePublished": iso(n), "dateModified": iso(n), "inLanguage": "ja", "mainEntityOfPage": U + file, "author": {"@id": U + "#org"}, "publisher": {"@id": U + "#org"}}, crumbLd([["ホーム", ""], ["お知らせ", "news.html"], [n.title, file]])],
    body: `  <div class="wrap" style="padding-top:calc(var(--hd) + 30px)">
    <nav class="crumb" aria-label="現在地"><a href="index.html">HOME</a><span><a href="news.html">NEWS</a></span><span>${n.date}</span></nav>
    <article class="art" id="art"><div class="art-meta"><time datetime="${iso(n)}">${n.date}</time><span class="tag ${n.tag}">${NEWS_TAG[n.tag] || "お知らせ"}</span></div>
    <h1>${n.title}</h1>${n.img ? `<figure class="art-img"><img src="${n.img}" alt="${esc(n.title)}"${n.pos ? ` style="object-position:${n.pos}"` : ""}></figure>` : ""}
    <div class="art-body">${n.body}</div>
    <nav class="art-pager" aria-label="ほかのお知らせ">${od ? `<a href="${nurl(od)}"><small>← PREV</small><b class="t">${od.title}</b></a>` : "<span></span>"}${nw ? `<a class="nx" href="${nurl(nw)}"><small>NEXT →</small><b class="t">${nw.title}</b></a>` : "<span></span>"}<a class="ls" href="news.html">一覧へ戻る</a></nav></article>
  </div>`})); });
fs.readdirSync(R).filter(f => /^news-.+\.html$/.test(f) && !NEWS.some(n => nurl(n) === f)).forEach(f => { fs.unlinkSync(path.join(R, f)); console.log("消した", f); });

/* 3 robots */
const HIDE = ["article.html", "404.html", "help.html"], all = fs.readdirSync(R).filter(f => f.endsWith(".html")).sort();
for (const f of all) { const s = rd(f), t = s.replace(/<meta name="robots" content="[^"]*">/, `<meta name="robots" content="${PREP ? "noindex,nofollow" : HIDE.includes(f) ? "noindex,follow" : "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"}">`); if (t !== s) wr(f, t); }

/* 4 sitemap・llms.txt */
const pub = all.filter(f => !HIDE.includes(f)), rank = f => f === "index.html" ? 0 : CARD[f] ? 2 : /^(game|characters)\./.test(f) ? 1 : /^help-/.test(f) ? 5 : /^news-/.test(f) ? 4 : 3;
pub.sort((a, b) => rank(a) - rank(b)); const titleOf = f => (rd(f).match(/<title>([^<]*)/) || [])[1].split("｜")[0];
const imgs = f => CARD[f] ? [...new Set([...rd(f).matchAll(/src="(assets\/img\/odai\/[^"?]+)/g)].map(m => m[1]))] : f === "index.html" ? ["assets/img/ogp.jpg"] : [];
wr("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${pub.map(f => `  <url><loc>${U}${f === "index.html" ? "" : f}</loc><lastmod>${stamp(f, rd(f)).d}</lastmod>${imgs(f).map(i => `<image:image><image:loc>${U}${i}</image:loc></image:image>`).join("")}</url>`).join("\n")}\n</urlset>\n`);
global.document = undefined; require(path.join(R, "assets/js/help-data.js"));
wr("llms.txt", `# お笑い道場 なんでやねん

> 「お笑い道場 なんでやねん」（正式名：${FULL}）は、大喜利・ボケ・ツッコミの答えをAIが100点満点で採点する、スマホ向けのお笑いゲームです。基本無料。iPhoneアプリ版は配信準備中。運営はライトルーム お笑い運営部。

- 略称：お笑い道場
- お題：ボケ・ツッコミ・大喜利・あるある・突撃インタビュー・あだ名つけ・一発ギャグ・しばりボケ・漫画セリフ・穴埋めなど12種類、5,200問以上（リリース時）
- 対戦：お題合戦（同じお題に1問30秒で答え、AIの点数が高い方が1本。ランクマッチは3本先取）、格闘（ウケた一言で相手の体力をけずる）、格闘王への道、1先の鬼、カスタムマッチ、友達との対戦
- ほか：お笑いへの道、段位認定、笑神グランプリ、ミニゲーム16種類、フルボイス漫画 全30話、全国ランキング、みんなの殿堂
- キャラクター：日向気猫、水野葵、桜川百萌（お笑いシスターズ）
- 写真投稿サービス「bokete（ボケて）」とは別のもので、関係はありません

## おもなページ
${pub.filter(f => rank(f) < 4).map(f => `- [${titleOf(f)}](${U}${f === "index.html" ? "" : f})：${(rd(f).match(/name="description" content="([^"]*)/) || [])[1].slice(0, 90)}`).join("\n")}

## よくある質問
${HELP.ARTS.map(a => `- [${a.t}](${U}help-${a.id}.html)`).join("\n")}
`);
fs.writeFileSync(LM, JSON.stringify(lm, null, 0));
console.log(`${PREP ? "準備中（全部 noindex）" : "公開中"}：読みもの ${G.length}・お題 ${N}問・お知らせ ${NEWS.length}・sitemap ${pub.length}ページ`);
