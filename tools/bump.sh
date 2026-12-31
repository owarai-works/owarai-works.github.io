#!/bin/bash
# 公開の前に毎回動かす： bash tools/bump.sh [--open|--close]
#   ?v=（キャッシュの番号）を今の時刻にそろえて、作るページを全部作り直し、コードの形をそろえる
set -e
cd "$(dirname "$0")/.."

V=$(TZ=Asia/Tokyo date +%m%d%H%M)
sed -i -E "s#(assets/(js|css)/[A-Za-z0-9_.-]+\.(js|css))(\?v=[0-9]+)?#\1?v=$V#g" ./*.html

if [ -d tools/node_modules/prettier ]; then
  npm run --silent --prefix tools format # CSS と JavaScript の形をそろえる
else
  echo "prettier がないので、CSS と JavaScript の形はそろえない（npm install --prefix tools で入る）"
fi

node tools/build_help.js  # サポートの質問ページ
node tools/build_guide.js # 読みもの（大喜利とは？ など）
node tools/build_news.js  # お知らせ
node tools/finish.js      # 全ページの仕上げ（ヘッダー・下の欄・形）
node tools/build_seo.js "$1" # robots・sitemap.xml・llms.txt
