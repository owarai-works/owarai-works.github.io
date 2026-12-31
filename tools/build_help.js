/* サポートの質問ページを作る。中身は assets/js/help-data.js、形は assets/js/help.js の R。
   ・support.html の <!--HELP-->〜<!--/HELP--> に、入口の中身（よく見られている質問・分類のカード）を書きこむ
   ・help.html（質問の一覧・検索の結果）、help-<質問>.html、help-c-<分類>.html を作る
   中身をはじめから HTML に書いておくので、プログラムが動かなくても読める。bash tools/bump.sh から動く */
const fs = require("fs");
const path = require("path");
const { ROOT, FULL_NAME, read, write, plain, jsonLd, breadcrumb, faqPage, page } = require("./layout.js");
require("../assets/js/help-data.js");
require("../assets/js/help.js");

const { ARTS, CATS, POP, byId, cat, R } = global.HELP;
const mark = (inner) => `<!--HELP-->${inner}<!--/HELP-->`;
const answer = (art) => plain(art.b);

const HOME = ["ホーム", ""];
const SUPPORT = ["サポート", "support.html"];

/* ---------- 質問・分類・一覧のページ ---------- */
const made = new Set();
const makePage = ({ file, title, desc, crumbs, inner, faq = [], kind = "page" }) => {
  made.add(file);
  const html = page({
    file,
    title: `${title}｜サポート｜${FULL_NAME}`,
    desc,
    key: "support",
    css: ["help"],
    data: [breadcrumb([HOME, SUPPORT, ...crumbs]), ...faq],
    scripts: ["site", "bgm", "help-data", "help", "sfx", "fun2", "catch", "fun"],
    main: `<header class="ph hp-ph hp-ph-s">
<i class="ph-bg" style="background-image:url(assets/img/ch_aoi_2.webp)"></i>
<div class="wrap">
<nav class="crumb" aria-label="サイトの中の場所"><a href="index.html">HOME</a><a href="support.html">SUPPORT</a></nav>
<span class="en" aria-hidden="true">SUPPORT</span>
</div>
</header>
<section class="sec hp-page">
<div class="hp" data-help="${kind}">${mark(inner)}</div>
</section>`,
  });
  write(file, html);
};

for (const art of ARTS) {
  const group = cat(art.c);
  const file = R.aUrl(art.id);
  makePage({
    file,
    title: art.t,
    desc: answer(art).slice(0, 110),
    crumbs: [
      [group.n, R.cUrl(group.id)],
      [art.t, file],
    ],
    inner: R.art(art),
    faq: [faqPage([[art.t, answer(art)]])],
  });
}
for (const group of CATS) {
  const file = R.cUrl(group.id);
  makePage({
    file,
    title: group.n,
    desc: `${group.n}（${group.d}）についてのよくある質問。`,
    crumbs: [[group.n, file]],
    inner: R.cat(group),
  });
}
makePage({
  file: "help.html",
  title: "質問の一覧",
  desc: "お笑い道場 なんでやねん のサポート。よくある質問の一覧と、言葉での検索。",
  crumbs: [["質問の一覧", "help.html"]],
  inner: R.list(""),
  kind: "search",
});

/* もう使わない質問のページを消す */
for (const file of fs.readdirSync(ROOT)) {
  if (!/^help-.+\.html$/.test(file) || made.has(file)) continue;
  fs.unlinkSync(path.join(ROOT, file));
  console.log("消した", file);
}

/* ---------- サポートの入口（support.html） ---------- */
const popular = POP.map((id) => [byId[id].t, answer(byId[id])]);
const support = read("support.html")
  .replace(/<!--HELP-->[\s\S]*?<!--\/HELP-->/, () => mark(R.home()))
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, (script) =>
    script.includes('"FAQPage"') ? jsonLd({ "@context": "https://schema.org", ...faqPage(popular) }) : script,
  );
write("support.html", support);

console.log(`サポート：質問 ${ARTS.length}・分類 ${CATS.length}・一覧 1 ＋ 入口`);
