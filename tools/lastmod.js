/* ページの文や絵が変わった日を覚えておく（tools/seo/lastmod.json）。
   くらべるのは、題名・説明・<main> の中の文と絵だけ。コードの形や ?v= の番号が変わっても、日付は変わらない */
const crypto = require("crypto");
const { read, write } = require("./layout.js");

const FILE = "tools/seo/lastmod.json";
const days = JSON.parse(read(FILE));
/* 日本時間の今日 */
const today = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);

const contentOf = (html) => {
  const title = html.match(/<title>([^<]*)/)[1];
  const desc = html.match(/name="description" content="([^"]*)/)[1];
  const main = html.match(/<main>([\s\S]*)<\/main>/)[1].replace(/<!--DATE-->[\s\S]*?<!--\/DATE-->/g, "");
  const images = [...main.matchAll(/ src="([^"?]+)/g)].map((m) => m[1]);
  return [title, desc, main.replace(/<!--[\s\S]*?-->|<[^>]+>|\s+/g, ""), ...images].join("|");
};

/* 返す物：{ first: はじめて作った日, last: 最後に中身が変わった日 } */
const stamp = (file, html) => {
  const hash = crypto.createHash("md5").update(contentOf(html)).digest("hex");
  const day = (days[file] ??= { first: today, last: today });
  if (day.hash && day.hash !== hash) day.last = today;
  day.hash = hash;
  return day;
};
const save = () => write(FILE, JSON.stringify(days, null, 2) + "\n");

module.exports = { stamp, save, today };
