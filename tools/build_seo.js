/* 検索エンジンとAI検索のための仕上げ。bash tools/bump.sh の最後に動く
   1 robots（準備中は全ページ noindex、公開中は決まりどおり）  2 sitemap.xml  3 llms.txt
   公開する：bash tools/bump.sh --open  準備中に戻す：bash tools/bump.sh --close */
const fs = require("fs");
const { ROOT, SITE_URL, FULL_NAME, read, write } = require("./layout.js");
const { stamp, save } = require("./lastmod.js");
require("../assets/js/help-data.js");

/* ---------- 準備中／公開中 ---------- */
const PREP_FILE = "assets/js/prep.js";
const mode = process.argv[2];
if (mode === "--open" || mode === "--close")
  write(
    PREP_FILE,
    read(PREP_FILE).replace(/const PREP = (true|false)/, `const PREP = ${mode === "--close"}`),
  );
const PREP = /const PREP = true/.test(read(PREP_FILE));

/* ---------- 1 robots ---------- */
const HIDDEN = ["article.html", "404.html", "help.html"]; /* 公開中も、検索には出さないページ */
const ROBOTS = {
  prep: "noindex,nofollow",
  hidden: "noindex,follow",
  open: "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1",
};
const files = fs
  .readdirSync(ROOT)
  .filter((file) => file.endsWith(".html"))
  .sort();
for (const file of files) {
  const rule = PREP ? ROBOTS.prep : HIDDEN.includes(file) ? ROBOTS.hidden : ROBOTS.open;
  const html = read(file);
  const next = html.replace(/(<meta name="robots" content=")[^"]*/, (all, start) => start + rule);
  if (next !== html) write(file, next);
}

/* ---------- 2 sitemap.xml ---------- */
const GUIDES = ["ogiri.html", "odai.html", "boke.html", "tsukkomi.html"];
/* 大事なページほど小さい数 */
const rank = (file) => {
  if (file === "index.html") return 0;
  if (/^(game|characters)\./.test(file)) return 1;
  if (GUIDES.includes(file)) return 2;
  if (/^news-/.test(file)) return 4;
  if (/^help-/.test(file)) return 5;
  return 3;
};
const pages = files.filter((file) => !HIDDEN.includes(file)).sort((a, b) => rank(a) - rank(b));
const urlOf = (file) => SITE_URL + (file === "index.html" ? "" : file);
const imagesOf = (file) => {
  if (file === "index.html") return ["assets/img/ogp.jpg"];
  if (!GUIDES.includes(file)) return [];
  return [...new Set([...read(file).matchAll(/src="(assets\/img\/odai\/[^"?]+)/g)].map((m) => m[1]))];
};
const urlBlock = (file) => `  <url>
    <loc>${urlOf(file)}</loc>
    <lastmod>${stamp(file, read(file)).last}</lastmod>
${imagesOf(file)
  .map((image) => `    <image:image><image:loc>${SITE_URL}${image}</image:loc></image:image>\n`)
  .join("")}  </url>`;
write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages.map(urlBlock).join("\n")}
</urlset>
`,
);
save();

/* ---------- 3 llms.txt（AI検索のための案内） ---------- */
const titleOf = (file) =>
  read(file)
    .match(/<title>([^<]*)/)[1]
    .split("｜")[0];
const descOf = (file) =>
  read(file)
    .match(/name="description" content="([^"]*)/)[1]
    .slice(0, 90);
write(
  "llms.txt",
  `# お笑い道場 なんでやねん

> 「お笑い道場 なんでやねん」（正式名：${FULL_NAME}）は、大喜利・ボケ・ツッコミの答えをAIが100点満点で採点する、スマホ向けのお笑いゲームです。基本無料。iPhoneアプリ版は配信準備中。運営はライトルーム お笑い運営部。

- 略称：お笑い道場
- お題：ボケ・ツッコミ・大喜利・あるある・突撃インタビュー・あだ名つけ・一発ギャグ・しばりボケ・漫画セリフ・穴埋めなど12種類、5,200問以上（リリース時）
- 対戦：お題合戦（同じお題に1問30秒で答え、AIの点数が高い方が1本。ランクマッチは3本先取）、格闘（ウケた一言で相手の体力をけずる）、格闘王への道、1先の鬼、カスタムマッチ、友達との対戦
- ほか：お笑いへの道、段位認定、笑神グランプリ、ミニゲーム16種類、フルボイス漫画 全30話、全国ランキング、みんなの殿堂
- キャラクター：日向気猫、水野葵、桜川百萌（お笑いシスターズ）
- 写真投稿サービス「bokete（ボケて）」とは別のもので、関係はありません

## おもなページ
${pages
  .filter((file) => rank(file) < 4)
  .map((file) => `- [${titleOf(file)}](${urlOf(file)})：${descOf(file)}`)
  .join("\n")}

## よくある質問
${HELP.ARTS.map((art) => `- [${art.t}](${SITE_URL}help-${art.id}.html)`).join("\n")}
`,
);

console.log(`${PREP ? "準備中（全ページ noindex）" : "公開中"}：sitemap ${pages.length} ページ`);
