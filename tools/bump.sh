#!/bin/bash
# キャッシュの番号を今の時刻にそろえて、作るページを全部作り直す（公開の前に毎回）： bash tools/bump.sh [--open|--close]
cd "$(dirname "$0")/.." && V=$(TZ=Asia/Tokyo date +%m%d%H%M) python3 - <<'P'
import glob,os,re
for f in glob.glob('*.html'):
    s=open(f).read();open(f,'w').write(re.sub(r'(assets/(?:js|css)/[\w.-]+\.(?:js|css))(\?v=\d+)?',r'\1?v='+os.environ['V'],s))
P
node tools/build_help.js && node tools/build_seo.js $1
