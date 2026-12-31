/* サポートの質問ページを作る（12-20）。help-data.js を直したら、homepage で  node tools/build_help.js
   ・support.html の <!--HELP-->〜<!--/HELP--> に入口の中身（よく見られている質問・分類のカード）を書きこむ
   ・help.html（検索の結果のページ）に、質問の一覧を書きこむ（検索しないで開いたとき用）
   ・help-<質問のid>.html（質問ごと）と help-c-<分類のid>.html（分類ごと）を、help.html を元に作る
   中身をはじめから HTML に書いておくので、スマホの中で組み立てなくても表示される（iPhone で中身が出なかったため） */
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), SITE_URL = "https://owarai-works.github.io/";
global.window = global;
require(path.join(ROOT, "assets/js/help-data.js")); require(path.join(ROOT, "assets/js/help.js"));
const H = global.HELP, R = H.R;
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const put = (html, inner) => html.replace(/<!--HELP-->[\s\S]*?<!--\/HELP-->/, () => `<!--HELP-->${inner}<!--/HELP-->`);
const NAME = "ボケて！ツッコんで！お笑い道場なんでやねん！";
const tpl = fs.readFileSync(path.join(ROOT, "help.html"), "utf8");
const page = ({file, title, desc, crumbs, inner, extraLd}) => {
  let h = tpl;
  const T = `${title}｜サポート｜${NAME}`, url = SITE_URL + file;
  h = h.replace(/<title>[^<]*<\/title>/, `<title>${esc(T)}</title>`);
  h = h.replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g, (m, a) => a + esc(desc) + '"');
  h = h.replace(/(<meta (?:property|name)="(?:og:title|twitter:title)" content=")[^"]*"/g, (m, a) => a + esc(T) + '"');
  h = h.replace(/(<meta property="og:url" content=")[^"]*"/, (m, a) => a + url + '"');
  h = h.replace(/(<link rel="canonical" href=")[^"]*"/, (m, a) => a + url + '"');
  const bc = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [["ホーム", SITE_URL], ["サポート", SITE_URL + "support.html"], ...crumbs].map(([n, u], i) => ({"@type": "ListItem", "position": i + 1, "name": n, "item": u}))};
  h = h.replace(/<script type="application\/ld\+json">\{"@context": "https:\/\/schema.org", "@type": "BreadcrumbList"[\s\S]*?<\/script>(\n<script type="application\/ld\+json">[\s\S]*?<\/script>)?/, () => `<script type="application/ld+json">${JSON.stringify(bc)}</script>` + (extraLd ? `\n<script type="application/ld+json">${JSON.stringify(extraLd)}</script>` : ""));
  h = h.replace('data-help="search"', 'data-help="page"');
  return put(h, inner);
};
const short = a => R.plain(a.b).replace(/\s+/g, " ").trim();
let n = 0;
const keep = new Set();
H.ARTS.forEach(a => { const C = H.cat(a.c), file = R.aUrl(a.id); keep.add(file);
  fs.writeFileSync(path.join(ROOT, file), page({file, title: a.t, desc: short(a).slice(0, 110), crumbs: [[C.n, SITE_URL + R.cUrl(C.id)], [a.t, SITE_URL + file]], inner: R.art(a),
    extraLd: {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": a.t, "acceptedAnswer": {"@type": "Answer", "text": short(a)}}]}})); n++; });
H.CATS.forEach(C => { const file = R.cUrl(C.id); keep.add(file);
  fs.writeFileSync(path.join(ROOT, file), page({file, title: C.n, desc: `${C.n}（${C.d}）についてのよくある質問。`, crumbs: [[C.n, SITE_URL + file]], inner: R.cat(C)})); n++; });
/* もう使わない質問のページを消す */
fs.readdirSync(ROOT).filter(f => /^help-.+\.html$/.test(f) && !keep.has(f)).forEach(f => { fs.unlinkSync(path.join(ROOT, f)); console.log("消した", f); });
fs.writeFileSync(path.join(ROOT, "help.html"), put(tpl, R.list("")));
const sp = path.join(ROOT, "support.html");
/* よくある質問の検索エンジン用のデータも、毎回 help-data.js から作り直す（01-01：手で入れた古い数字が残っていた） */
const popLd = `<script type="application/ld+json">${JSON.stringify({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": H.POP.map(id => H.byId[id]).map(a => ({"@type": "Question", "name": a.t, "acceptedAnswer": {"@type": "Answer", "text": short(a)}}))})}</script>`;
fs.writeFileSync(sp, put(fs.readFileSync(sp, "utf8"), R.home()).replace(/<script type="application\/ld\+json">\{"@context": ?"https:\/\/schema\.org", ?"@type": ?"FAQPage"[\s\S]*?<\/script>/, () => popLd));
console.log(`作った：質問 ${H.ARTS.length}・分類 ${H.CATS.length}（合計 ${n} ページ）＋ support.html・help.html`);
