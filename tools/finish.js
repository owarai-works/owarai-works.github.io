/* HTML の仕上げ：bash tools/bump.sh の最後に、全ページへ同じことをする（何回動かしても同じ結果になる）
   1 <head> の行を、決まった順番と見出しに並べ直す
   2 ヘッダー・スマホのメニュー・下の欄を書きこむ（tools/layout.js）
   3 キャラクターのページに、はじめに見える紹介を書きこむ（assets/js/characters.js）
   4 絵の幅と高さ（読みこみ中に文がずれないように）と、表の見出しの向きを書く
   5 読みやすい段落ち（インデント）にそろえる（js-beautify） */
const fs = require("fs");
const path = require("path");
const layout = require("./layout.js");
require("../assets/js/characters.js");

const ROOT = path.join(__dirname, "..");
let beautify = null;
try {
  beautify = require("js-beautify").html;
} catch {
  console.log("js-beautify がないので、段落ちはそろえない（npm install --prefix tools で入る）");
}

/* ---------- 1 <head> ---------- */
const HEAD_GROUPS = [
  { name: "", pick: /^<meta charset|^<meta name="viewport"/ },
  {
    name: "",
    pick: /^<title|^<meta name="(description|robots|author|format-detection|theme-color)"|^<link rel="canonical"/,
  },
  {
    name: "公開前の「準備中」の幕と、パソコンの大きさ合わせ（画面が出る前に動かす）",
    pick: /^<script src="assets\/js\/prep\.js/,
  },
  { name: "SNS で紹介されたときの見え方", pick: /^<meta (property="og:|name="twitter:)/ },
  { name: "アイコン", pick: /^<link rel="(icon|apple-touch-icon)"/ },
  { name: "見た目", pick: /^<link rel="(preload|stylesheet)"/ },
  { name: "検索エンジンに中身を伝えるデータ（構造化データ）", pick: /^<script type="application\/ld\+json"/ },
];
const HEAD_ORDER = ["charset", "viewport", "<title", '"description"', '"canonical"', '"robots"'];
const order = (line) => {
  const i = HEAD_ORDER.findIndex((key) => line.includes(key));
  return i < 0 ? HEAD_ORDER.length : i;
};
const prettyJson = (script) => {
  const data = JSON.parse(script.replace(/^<script[^>]*>|<\/script>$/g, ""));
  const text = JSON.stringify(data, null, 2).replace(/</g, "\\u003c");
  return `<script type="application/ld+json">\n${text.replace(/^/gm, "    ")}\n  </script>`;
};
const buildHead = (head) => {
  const lines = (
    head
      .replace(/<!--[\s\S]*?-->|<noscript>[\s\S]*?<\/noscript>/g, "")
      .match(/<title>[\s\S]*?<\/title>|<script[\s\S]*?<\/script>|<(?:meta|link)[^>]*>/g) || []
  )
    .map((line) => (line.startsWith("<script type=") ? prettyJson(line) : line.replace(/\s+/g, " ")))
    /* 共通の行は、下で書き直す。http-equiv の Cache-Control は、いまの HTML の決まりにない書き方 */
    .filter((line) => !/googletagmanager|dataLayer|fonts\.g|http-equiv="Cache-Control"/.test(line));
  const groups = HEAD_GROUPS.map(({ name, pick }) => {
    const found = lines.filter((line) => pick.test(line)).sort((a, b) => order(a) - order(b));
    found.forEach((line) => lines.splice(lines.indexOf(line), 1));
    if (name === "見た目") found.unshift(layout.fonts);
    return found.length ? [name && `<!-- ${name} -->`, ...found].filter(Boolean).join("\n") : "";
  });
  if (lines.length) throw new Error("head に、どこに置くか決まっていない行がある： " + lines[0]);
  groups.push("<!-- アクセス解析（Google アナリティクス） -->\n" + layout.analytics);
  return groups
    .filter(Boolean)
    .join("\n\n")
    .replace(/(<meta name="viewport"[^>]*>)\n\n/, "$1\n");
};

/* ---------- 2 ヘッダーと下の欄 ---------- */
const COMMON_TOP = /<header class="hd[\s\S]*?<\/header>\s*<div class="sp-menu"[\s\S]*?<\/nav>\s*<\/div>\s*/;
const COMMON_END = /<footer class="ft">[\s\S]*?<\/footer>\s*/;
const putLayout = (body) => {
  const page = body.match(/<body data-page="([^"]*)"/)[1];
  return body
    .replace(COMMON_TOP, "")
    .replace(COMMON_END, "")
    .replace(/<main>/, () => `${layout.header(page)}\n\n<main>`)
    .replace(/<\/main>\s*/, () => `</main>\n\n${layout.footer()}\n\n`);
};

/* ---------- 3 キャラクターのページ ---------- */
const putCharacters = (body) => {
  const first = CHARACTERS[0];
  const put = (cls, inner) => {
    const start = new RegExp(`(<div class="${cls}"[^>]*>)[\\s\\S]*?(</div><!-- /${cls} -->)`);
    if (!start.test(body)) throw new Error(`characters.html に ${cls} を書く場所がない`);
    body = body.replace(start, (all, open, close) => open + inner + close);
  };
  put("cs-tabs", CharaParts.tabs());
  put("cs-frame", `<img class="in" src="${CharaParts.picture(first, 0)}" alt="${first.name}">`);
  put("cs-info", CharaParts.info(0));
  put("cs-cards", CharaParts.cards());
  return body;
};

/* ---------- 4 絵の幅と高さ・表の見出し ---------- */
const sizes = new Map();
const imageSize = (file) => {
  if (!sizes.has(file)) sizes.set(file, readSize(fs.readFileSync(path.join(ROOT, file))));
  return sizes.get(file);
};
const readSize = (b) => {
  if (b.toString("latin1", 1, 4) === "PNG") return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.toString("latin1", 8, 12) === "WEBP") {
    const kind = b.toString("latin1", 12, 16);
    if (kind === "VP8X") return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
    if (kind === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    const bits = b.readUInt32LE(21);
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
  }
  /* JPEG：大きさが書いてある所（SOF）をさがす */
  for (let i = 2; i < b.length; i += 2 + b.readUInt16BE(i + 2)) {
    if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(b[i + 1]))
      return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
  }
  return null;
};
const putSizes = (html) =>
  html.replace(/<img [^>]*>/g, (tag) => {
    if (/ width="/.test(tag)) return tag;
    const src = (tag.match(/ src="(assets\/[^"?]+)/) || [])[1];
    const size = src && imageSize(src);
    return size ? tag.replace(/>$/, ` width="${size[0]}" height="${size[1]}">`) : tag;
  });

/* 表の見出し（th）が、行の見出しか列の見出しかを書く（読み上げのため） */
const putScope = (html) =>
  html.replace(/<tr>[\s\S]*?<\/tr>/g, (row) =>
    row.replace(/<th>/g, `<th scope="${row.includes("<td") ? "row" : "col"}">`),
  );

/* ---------- 5 段落ち ---------- */
const STYLE = {
  indent_size: 2,
  indent_inner_html: false,
  wrap_line_length: 0,
  max_preserve_newlines: 1,
  extra_liners: [],
  unformatted: ["svg"],
  end_with_newline: true,
  js: { indent_size: 2, preserve_newlines: true, brace_style: "collapse,preserve-inline" },
};

/* ---------- 全ページ ---------- */
let changed = 0;
const files = fs.readdirSync(ROOT).filter((f) => f.endsWith(".html"));
for (const file of files) {
  const full = path.join(ROOT, file);
  const before = fs.readFileSync(full, "utf8");
  const [, head, rest] = before.match(/<head>([\s\S]*?)<\/head>([\s\S]*)$/);
  let body = putLayout(rest);
  if (file === "characters.html") body = putCharacters(body);
  let html = `<!DOCTYPE html>\n<html lang="ja">\n<head>\n${buildHead(head)}\n</head>\n${body.trim()}\n`;
  html = putScope(putSizes(html));
  if (beautify) {
    /* 構造化データ（JSON）は、もう形がそろっているので、そのまま残す */
    const data = [];
    html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, (script) => {
      data.push(prettyJson(script));
      return `<meta name="json-ld-${data.length - 1}">`;
    });
    html = beautify(html, STYLE).replace(/<meta name="json-ld-(\d+)">/g, (all, i) => data[i]);
  }
  if (html === before) continue;
  fs.writeFileSync(full, html);
  changed++;
}
console.log(`HTML の仕上げ：${files.length} ページ（書きかえた ${changed}）`);
