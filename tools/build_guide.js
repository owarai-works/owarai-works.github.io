/* 読みもの4ページ（ogiri・odai・boke・tsukkomi）を作る。bash tools/bump.sh から動く
   中身は tools/seo/pages.js（文章）と tools/seo/odai.json（お題集） */
const { SITE_URL, ORG_DATA, read, write, esc, breadcrumb, faqPage, page } = require("./layout.js");
const { stamp, save, today } = require("./lastmod.js");

const GUIDES = require("./seo/pages.js");
const ODAI = JSON.parse(read("tools/seo/odai.json"));
const TOTAL = ODAI.cats.reduce((sum, c) => sum + c.q.length, 0) + ODAI.aruaru.length + ODAI.anaume.length;
const ORG = { "@id": SITE_URL + "#org" };

/* 「あわせて読みたい」のカード */
const CARDS = [
  ["ogiri.html", "💡", "大喜利とは？やり方とコツ", "はじめてでも答えが出る7つのコツ"],
  ["odai.html", "📝", `大喜利のお題集 全${TOTAL}問`, "すぐに使えるお題を種類別に"],
  ["boke.html", "🖼️", "画像でボケて！", "写真で一言のお題とボケ方のコツ"],
  ["tsukkomi.html", "👋", "ツッコミとは？", "種類8つと「なんでやねん」の使い方"],
];

/* ---------- 部品 ---------- */
const list = (items) => items.map((item) => `<li>${item}</li>`).join("\n");
/* 節：[id, 見出し, 中身] */
const section = ([id, heading, html]) => `<section class="gd-sec" id="${id}">
<h2>${heading}</h2>
${html}
</section>`;

const odaiSections = () => [
  ...ODAI.cats.map(({ id, name, tip, q }) => [
    id,
    `${name} <small>${q.length}問</small>`,
    `<p>${tip}</p>\n<ol class="gd-odai">\n${list(q.map(esc))}\n</ol>`,
  ]),
  [
    "aruaru",
    `あるある <small>${ODAI.aruaru.length}問</small>`,
    `<p>「わかる！」と言わせたら勝ち。身近な場面ほど答えやすいお題です。</p>\n<ol class="gd-odai s">\n${list(ODAI.aruaru.map(esc))}\n</ol>`,
  ],
  [
    "anaume",
    `穴埋め（ことわざ） <small>${ODAI.anaume.length}問</small>`,
    `<p>□□□□に、本当のことわざとはちがう、面白い言葉を入れてください。</p>\n<ol class="gd-odai s">\n${list(ODAI.anaume.map(esc))}\n</ol>`,
  ],
];

const pictureSection = ({ id, h, list: pics }, act) => [
  id,
  h,
  `<div class="gd-pics">
${pics
  .map(
    (pic, i) => `<figure>
<img src="assets/img/odai/${pic.id}.webp" alt="${act}のお題の画像：${esc(pic.odai)}" loading="lazy" width="480" height="360">
<figcaption>
<small>お題 ${i + 1}</small>
<p>${esc(pic.odai)}</p>
<details><summary>${act}の例を見る</summary><p class="ans">${esc(pic.ans)}</p></details>
</figcaption>
</figure>`,
  )
  .join("\n")}
</div>`,
];

/* ---------- ページ ---------- */
const build = (guide, day) => {
  const fill = (text) => String(text).replace(/\{N\}/g, TOTAL);
  const url = SITE_URL + guide.file;
  const sections = guide.odai ? odaiSections() : [...guide.secs];
  if (guide.pics)
    sections.push(pictureSection(guide.pics, guide.file === "tsukkomi.html" ? "ツッコミ" : "ボケ"));
  sections.push(...(guide.after || []));

  const data = [
    ORG_DATA,
    {
      "@type": "Article",
      "@id": url + "#article",
      headline: fill(guide.h1),
      description: fill(guide.desc),
      image: SITE_URL + "assets/img/ogp.jpg",
      datePublished: day.first,
      dateModified: day.last,
      inLanguage: "ja",
      mainEntityOfPage: url,
      author: ORG,
      publisher: ORG,
      about: guide.crumb,
    },
    breadcrumb([
      ["ホーム", ""],
      [guide.crumb, guide.file],
    ]),
    faqPage(guide.faq),
  ];
  if (guide.odai)
    data.push({
      "@type": "ItemList",
      name: fill(guide.h1),
      numberOfItems: TOTAL,
      itemListElement: ODAI.cats.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.name,
        url: `${url}#${c.id}`,
      })),
    });

  const [y, m, d] = day.last.split("-").map(Number);
  const toc = [...sections, ["faq", "よくある質問"]].map(
    ([id, heading]) => `<a href="#${id}">${heading.replace(/<small>.*<\/small>/, "").trim()}</a>`,
  );
  const cards = CARDS.filter(([file]) => file !== guide.file).map(
    ([file, icon, title, note]) =>
      `<a href="${file}"><i aria-hidden="true">${icon}</i><b>${title}</b><small>${note}</small></a>`,
  );

  return page({
    file: guide.file,
    title: `${fill(guide.title)}｜お笑い道場なんでやねん`,
    desc: fill(guide.desc),
    ogType: "article",
    key: "guide",
    css: ["guide"],
    data,
    scripts: ["site", "bgm", "sfx", "fun2", "catch", "fun", "faq-bot"],
    main: `<header class="ph">
<i class="ph-bg" style="background-image:url(assets/img/wp_area4.webp)"></i>
<div class="wrap">
<nav class="crumb" aria-label="現在地"><a href="index.html">HOME</a><span>${guide.crumb}</span></nav>
<span class="en" aria-hidden="true">${guide.en}</span>
<h1>${fill(guide.h1)}</h1>
</div>
</header>
<div class="gd">
<div class="gd-lead">
<p>${fill(guide.lead)}</p>
<div class="gd-pt">
<b>このページのポイント</b>
<ul>
${list(guide.points)}
</ul>
</div>
<p class="gd-by">書いた人：<span data-operator>ライトルーム お笑い運営部</span>　<!--DATE--><time datetime="${day.last}">${y}年${m}月${d}日</time> 更新<!--/DATE--></p>
</div>
<nav class="gd-toc" aria-label="目次">
<b>もくじ</b>
<ol>
${list(toc)}
</ol>
</nav>

${sections.map(section).join("\n\n")}

<section class="gd-sec" id="faq">
<h2>よくある質問</h2>
<dl class="gd-faq">
${guide.faq.map(([q, a]) => `<div>\n<dt>${q}</dt>\n<dd>${a}</dd>\n</div>`).join("\n")}
</dl>
</section>

<aside class="gd-cta">
<img src="assets/img/sis_bust.webp" alt="お笑いシスターズ（日向気猫・水野葵・桜川百萌）" loading="lazy">
<div>
<h2>あなたのひと言、何点？</h2>
<p>「お笑い道場 なんでやねん」は、大喜利・ボケ・ツッコミをAIが100点満点で採点するお笑いゲーム。基本無料・iPhoneアプリ版は配信準備中です。</p>
<a class="btn" href="game.html">ゲーム紹介を見る <span class="arw" aria-hidden="true">→</span></a>
</div>
</aside>

<section class="gd-sec">
<h2>あわせて読みたい</h2>
<ul class="gd-cards">
${list(cards)}
</ul>
</section>
</div>`,
  });
};

for (const guide of GUIDES) {
  const day = stamp(guide.file, build(guide, { first: today, last: today }));
  write(guide.file, build(guide, day));
}
save();
console.log(`読みもの：${GUIDES.length} ページ（お題集 ${TOTAL}問）`);
