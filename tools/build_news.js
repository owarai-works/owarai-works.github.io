/* お知らせの記事ページ news-<id>.html を作り、一覧（news.html・index.html）のはじめの中身も書きこむ。
   中身は assets/js/news-data.js。bash tools/bump.sh から動く */
const fs = require("fs");
const path = require("path");
const layout = require("./layout.js");
require("../assets/js/news-data.js");

const { ROOT, SITE_URL, ORG_DATA, read, write, esc, plain, breadcrumb, page } = layout;
const ORG = { "@id": SITE_URL + "#org" };
const fileOf = (news) => `news-${news.id}.html`;
const isoDate = (news) => news.date.replace(/\./g, "-");
const tagOf = (news) => `<span class="tag ${news.tag}">${NEWS_TAG[news.tag] || "お知らせ"}</span>`;
const timeOf = (news) => `<time datetime="${isoDate(news)}">${news.date}</time>`;

/* ---------- 一覧 ---------- */
const listItem = (news) => `<a class="news-item" href="${fileOf(news)}">
${timeOf(news)}${tagOf(news)}
<h3>${news.title}</h3>
</a>`;
const putList = (file, start, items) => {
  const html = read(file);
  const place = new RegExp(`(<div class="news-list" ${start}>)[\\s\\S]*?(</div>)`);
  if (!place.test(html)) throw new Error(`${file} に、お知らせを入れる場所がない`);
  write(
    file,
    html.replace(place, (all, open, close) => `${open}\n${items.map(listItem).join("\n")}\n${close}`),
  );
};
putList("news.html", 'id="nl"', NEWS);
putList("index.html", 'data-news-latest="4"', NEWS.slice(0, 4));

/* ---------- 記事 ---------- */
NEWS.forEach((news, i) => {
  const file = fileOf(news);
  const url = SITE_URL + file;
  const desc = plain(news.body).slice(0, 110);
  const newer = NEWS[i - 1];
  const older = NEWS[i + 1];
  const position = news.pos ? ` style="object-position:${news.pos}"` : "";
  const picture = news.img
    ? `<figure class="art-img"><img src="${news.img}" alt="${esc(news.title)}"${position}></figure>`
    : "";

  const html = page({
    file,
    title: `${news.title}｜お笑い道場なんでやねん`,
    desc,
    ogType: "article",
    key: "news",
    data: [
      ORG_DATA,
      {
        "@type": "NewsArticle",
        headline: news.title,
        description: desc,
        image: SITE_URL + (news.img || "assets/img/ogp.jpg"),
        datePublished: isoDate(news),
        dateModified: isoDate(news),
        inLanguage: "ja",
        mainEntityOfPage: url,
        author: ORG,
        publisher: ORG,
      },
      breadcrumb([
        ["ホーム", ""],
        ["お知らせ", "news.html"],
        [news.title, file],
      ]),
    ],
    scripts: ["site", "bgm", "sfx", "fun2", "catch", "fun", "faq-bot"],
    main: `<div class="wrap art-wrap">
<nav class="crumb" aria-label="現在地"><a href="index.html">HOME</a><span><a href="news.html">NEWS</a></span><span>${news.date}</span></nav>
<article class="art" id="art">
<div class="art-meta">${timeOf(news)}${tagOf(news)}</div>
<h1>${news.title}</h1>
${picture}
<div class="art-body">
${news.body.trim()}
</div>
<nav class="art-pager" aria-label="ほかのお知らせ">
${older ? `<a href="${fileOf(older)}"><small>← PREV</small><b class="t">${older.title}</b></a>` : "<span></span>"}
${newer ? `<a class="nx" href="${fileOf(newer)}"><small>NEXT →</small><b class="t">${newer.title}</b></a>` : "<span></span>"}
<a class="ls" href="news.html">一覧へ戻る</a>
</nav>
</article>
</div>`,
  });
  write(file, html);
});

/* もうないお知らせのページを消す */
const alive = new Set(NEWS.map(fileOf));
for (const file of fs.readdirSync(ROOT)) {
  if (!/^news-.+\.html$/.test(file) || alive.has(file)) continue;
  fs.unlinkSync(path.join(ROOT, file));
  console.log("消した", file);
}
console.log(`お知らせ：${NEWS.length} ページ`);
