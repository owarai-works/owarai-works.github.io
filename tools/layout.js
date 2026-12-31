/* 全ページで同じ部分の HTML（ヘッダー・スマホのメニュー・下の欄・<head> の共通の行）と、
   ほかの道具で使う小さな関数。ここを直して bash tools/bump.sh を動かすと、全ページに反映される */
const fs = require("fs");
const path = require("path");
global.window = global;
require(path.join(__dirname, "../assets/js/site.js")); /* SITE・snsHTML・storeHTML を使う */

const ROOT = path.join(__dirname, "..");
const SITE_URL = "https://owarai-works.github.io/";
const FULL_NAME = "ボケて！ツッコんで！お笑い道場なんでやねん！";

/* 運営のデータ（どのページでも同じ物を指すように @id をつける） */
const ORG_DATA = {
  "@type": "Organization",
  "@id": SITE_URL + "#org",
  name: SITE.operator,
  url: SITE_URL,
  logo: SITE_URL + "assets/img/apple-touch-icon.png",
  sameAs: SITE.sns.map(([, url]) => url),
};

/* ---------- 小さな関数 ---------- */
const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");
const write = (file, text) => fs.writeFileSync(path.join(ROOT, file), text);
const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
/* タグを取った、ふつうの文 */
const plain = (html) =>
  String(html)
    .replace(/<wbr>/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/* ---------- 検索エンジンに中身を伝えるデータ（構造化データ） ---------- */
const jsonLd = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
const breadcrumb = (items) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, file], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: SITE_URL + file,
  })),
});
const faqPage = (items) => ({
  "@type": "FAQPage",
  mainEntity: items.map(([question, answer]) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
});

/* ---------- 新しいページを1枚作る（ヘッダーや書体などの共通の行は、finish.js が足す） ---------- */
const version = () => read("index.html").match(/site\.css\?v=(\d+)/)[1];
const page = ({ file, title, desc, ogType = "website", key, css = [], data, main, scripts }) => {
  const v = version();
  const url = SITE_URL + file;
  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="noindex,nofollow">
<meta name="author" content="ライトルーム お笑い運営部">
<meta name="format-detection" content="telephone=no">
<meta name="theme-color" content="#ffc61a">
<script src="assets/js/prep.js?v=${v}"></script>
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${FULL_NAME}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE_URL}assets/img/ogp.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="ja_JP">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${SITE_URL}assets/img/ogp.jpg">
<link rel="icon" href="assets/img/favicon.png">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
${["site", ...css].map((name) => `<link rel="stylesheet" href="assets/css/${name}.css?v=${v}">`).join("\n")}
${jsonLd({ "@context": "https://schema.org", "@graph": data })}
</head>
<body data-page="${key}">
<main>
${main}
</main>
${scripts.map((name) => `<script src="assets/js/${name}.js?v=${v}" defer></script>`).join("\n")}
</body>
</html>
`;
};

/* ---------- ヘッダー・メニュー・下の欄 ---------- */
/* [ファイル, 英語の名前, 日本語の名前, <body data-page> の値] */
const MENU = [
  ["index.html", "HOME", "ホーム", "home"],
  ["news.html", "NEWS", "お知らせ", "news"],
  ["game.html", "GAME", "ゲーム紹介", "game"],
  ["characters.html", "CHARACTER", "キャラクター", "chara"],
  ["banzuke.html", "RANKING", "ランキング", "banzuke"],
  ["hall.html", "HALL", "殿堂", "hall"],
  ["support.html", "SUPPORT", "サポート", "support"],
];
const FOOTER_LINKS = [
  ["index.html", "ホーム"],
  ["news.html", "お知らせ"],
  ["game.html", "ゲーム紹介"],
  ["characters.html", "キャラクター"],
  ["support.html", "サポート"],
  ["terms.html", "利用規約"],
  ["banzuke.html", "ランキング"],
  ["hall.html", "みんなの殿堂"],
  ["privacy.html", "プライバシーポリシー"],
  ["tokushoho.html", "特定商取引法・資金決済法に基づく表示"],
  ["ogiri.html", "大喜利とは？"],
  ["odai.html", "大喜利のお題集"],
  ["boke.html", "画像でボケて！"],
  ["tsukkomi.html", "ツッコミとは？"],
];

const menuLinks = (page) =>
  MENU.map(
    ([file, en, jp, key]) =>
      `<a href="${file}"${key === page ? ' aria-current="page"' : ""}><b>${en}</b><small>${jp}</small></a>`,
  ).join("\n");

const header = (page) => `<header class="hd${page === "home" ? "" : " always"}">
<div class="hd-in">
<a class="hd-logo" href="index.html"><img src="assets/img/logo.webp" alt="お笑い道場 なんでやねん ホーム" width="900" height="515"></a>
<nav class="hd-nav" aria-label="メインメニュー">
${menuLinks(page)}
</nav>
<div class="hd-cta">${snsHTML("hd-sns")}${storeHTML("hd")}</div>
<button class="hd-menu" type="button" aria-label="メニューを開く" aria-expanded="false" aria-controls="spmenu"><i></i><i></i><i></i></button>
</div>
</header>
<div class="sp-menu" id="spmenu">
<nav aria-label="スマホのメニュー">
${menuLinks(page)}
${storeHTML()}
</nav>
</div>`;

const footer = () => `<footer class="ft">
<div class="wrap">
<div class="ft-top">
<div class="ft-logo">
<img src="assets/img/logo.webp" alt="お笑い道場 なんでやねん" width="900" height="515" loading="lazy">
<p>AIが採点する、スマホで遊べるお笑いゲーム。ボケて、ツッコんで、日本一のお笑いマスターを目指そう。</p>
${snsHTML("ft-sns")}
<p class="ft-mail">お問い合わせ：<span data-contact></span></p>
</div>
<nav class="ft-nav" aria-label="サイトの案内">
${FOOTER_LINKS.map(([file, name]) => `<a href="${file}">${name}</a>`).join("\n")}
</nav>
</div>
<div class="ft-bottom">
<p class="note">このホームページに出てくるキャラクター・絵・文章は、すべて本ゲームのオリジナルです。無断での転載・利用はご遠慮ください。</p>
<p>© ${SITE.year} ${SITE.operator}</p>
</div>
</div>
</footer>`;

/* 書体は、読みこみを待たずに文字を先に出す（media="print" で読み、終わったら画面に使う） */
const FONTS =
  "https://fonts.googleapis.com/css2?family=Bebas+Neue&amp;family=M+PLUS+Rounded+1c:wght@500;700;800;900&amp;family=Noto+Sans+JP:wght@500;700&amp;family=Shippori+Mincho+B1:wght@700;800&amp;display=swap";
const fonts = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="${FONTS}"></noscript>`;

const ANALYTICS_ID = "G-VZ29R3E1TW";
const analytics = `<script async src="https://www.googletagmanager.com/gtag/js?id=${ANALYTICS_ID}"></script>
<script>
window.dataLayer = window.dataLayer || [];
function gtag() {
  dataLayer.push(arguments);
}
gtag("js", new Date());
gtag("config", "${ANALYTICS_ID}");
</script>`;

module.exports = {
  ROOT,
  SITE_URL,
  FULL_NAME,
  ORG_DATA,
  read,
  write,
  esc,
  plain,
  jsonLd,
  breadcrumb,
  faqPage,
  page,
  header,
  footer,
  fonts,
  analytics,
};
