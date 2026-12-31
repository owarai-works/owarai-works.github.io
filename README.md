# お笑い道場 なんでやねん 公式ホームページ

## いちばん大事な決まり（2027-01-01）
- **公開リポジトリにコピーする前に、必ず公開リポジトリの `git log` を見る。** ほかのチャットが、公開リポジトリを先に直していることがある（プライバシーポリシー・利用規約・通報の説明など）。知らないコミットがあったら、先に中身を `homepage/` に取りこんでからコピーする（12-27 と 12-31 のコピーで、12-21・12-30 の直しを消してしまった。01-01 に元にもどした）。
- **ゲームの数字が変わったら、ここを直す**（全部、版2990 と見くらべた）：`assets/js/help-data.js`（質問ページ64こ。直した記事は `u:` の日付も）・`assets/js/faq-bot.js`・`game.html`・`index.html`・`banzuke.html`・`hall.html`・`assets/js/ranking.js`・`tools/build_ranking.py`・`tools/build_seo.js`（llms.txt）。
  - とくに変わりやすい物：回答回数（ふつう100・CMカット150／180／200・動画＋5）、コインの値段、ライフ全回復500、修行＋30、芸名3週間、チャレンジの特典（合計400・500・600点）、笑神GPの決まり、レート（0から・永世だけ・級S〜D）、ええやんは5段階（10点満点の採点はなくなった）、バトルモード6つ（「CPU戦」というモードはもうない）。

GitHub Pages でそのまま公開できる、ふつうの HTML のホームページです。

## コードのしくみ（まずここを読む）
**直したら、公開の前に毎回 `bash tools/bump.sh`**（はじめてのチャットでは、先に `npm install --prefix tools`）。番号（`?v=`）・作るページ・ヘッダー・コードの形・sitemap.xml が全部そろう。何回動かしても同じ結果になる。最後に `npm run lint --prefix tools` で JavaScript を点検する（注意0件を保つ）。

### 手で直す物・道具が書く物
| 直したい所 | 直すファイル |
|---|---|
| ヘッダー・メニュー・下の欄・書体・アクセス解析 | `tools/layout.js`（HTML に書いてある分は、道具が毎回書き直す） |
| トップ・ゲーム紹介・キャラ・ランキング・殿堂・規約など | それぞれの `.html` の `<main>` の中と `<head>` |
| サポートの質問（help*.html） | `assets/js/help-data.js`（形は `assets/js/help.js` の `R`） |
| 読みもの（ogiri・odai・boke・tsukkomi） | `tools/seo/pages.js`・`tools/seo/odai.json` |
| お知らせ（news-*.html と一覧） | `assets/js/news-data.js` |
| キャラクター紹介の文と絵 | `assets/js/characters.js` の `CHARACTERS` |

### CSS（`assets/css/`）
- どのページも `site.css` → 共通の話題（`feature`・`ranking`・`wow`・`comic` のうち使う物だけ）→ ページ専用（`home`・`game`・`chara`・`guide`・`legal`・`help`）の順に読む。前の pop.css・type.css はなくなり、中身はこの中に分けた。
- 色・書体・影は `site.css` のはじめの変数（`:root`）。HTML に `style="…"` は書かない（絵の名前と、部品ごとの色 `--kc` などの変数だけはよい）。
- `!important` と `:not(#a)` は、これ以上ふやさない。効かないときは、同じ部品の前の書き方を直す。

### JavaScript（`assets/js/`・全部 `defer`。`prep.js` だけ `<head>` ですぐ動く）
| ファイル | 役目 |
|---|---|
| site.js | 設定（`SITE`・`OW_YT`）・メニュー・ページの移動・動画の小窓・字の大きさ |
| bgm.js / sfx.js | BGM と右下のボタン / 効果音 |
| hero.js・swipe.js | トップだけ：メインの絵と映像 / スマホの1スワイプ1話題 |
| wow.js・roam.js・catch.js・fun.js・fun2.js | 開演の演出・カットイン・キャッチコピー・飾り |
| waza.js・comic.js・ranking.js | 格闘の映像 / 漫画 / ランキングと殿堂 |
| characters.js・news.js・subnav.js・help.js | キャラ・お知らせ・ゲーム紹介の目次・サポートのページ専用 |
| faq-bot.js | 葵の質問ボット |
- ページを移っても動くように、ページ専用のファイルは `window.ow○○Mount` を作り、`site.js` の `MOUNTS` に名前を足す。

## 引き継ぎ（2026-11-22 時点・ゲーム版2145の内容に更新ずみ）
- **公開先**：https://owarai-works.github.io/ （公開リポジトリ `owarai-works/owarai-works.github.io` の main。GitHub Pages）。
- **元のファイル**：ゲームのリポジトリ `owarai-works/owarai-dojo` のブランチ `claude/determined-ride-5ngwy8` の `homepage/`。直したら homepage/ にコミット → 公開リポジトリに `cp -r homepage/. ../owarai-works.github.io/` して push（両方に入れる）。
  - 公開リポジトリだけにあるもの：`assets/data/ranking.json`（毎週日曜19時の自動更新が書く。homepage/ には置かない）。
- **今は「準備中」**：`assets/js/prep.js` の `PREP = true`。全ページ「ただいま準備中！」の幕・検索に出さない（noindex）。運営が中身を見る：`?preview=nandeyanen`（そのタブのあいだだけ）。**公開するとき**は「準備中の幕（公開前）」の手順。
- **毎回の決まり（ユーザーの希望）**：返事は日本語・初心者向け。更新したら返事の最後に毎回ホームページのリンク。幅390px・320px・パソコンで確かめる（Playwright＋`python3 -m http.server`）。直したら `bash tools/bump.sh`（古いファイルが残らないように、番号もそろう）
- **デザインの決まり**：明るい爆笑お笑い（クリーム・黄・朱・太い黒ふち）。文字は重ねない・影やふち取りで読みにくくしない（読ませる文は Noto Sans JP）。芸名は出さない。殿堂はイラストのあるお題だけ。運営者名は「ライトルーム お笑い運営部」。黒田・紫音はキャラ紹介に出さない。
- **スケジュールのタスク**：「お笑い道場 ランキング・殿堂の更新」（trig_01RQjzWrXThVZFmS3oGexnFB、毎週日曜19時 日本時間）。ゲームのデータベースを読むだけ → `tools/build_ranking.py` → ranking.json を push。
  - 11-03〜11-21 は「push が 403」で失敗していた（タスクのセッションにこのリポジトリが入っていなかった）。11-22 にタスクの手順のはじめで `add_repo`（push）を呼ぶように直した。次の実行で push できたか、公開リポジトリのコミット「ランキング・殿堂を更新」で確かめる。
- **アクセス解析**：Google アナリティクス `G-VZ29R3E1TW`（全ページの head）。Search Console は登録済み（アナリティクスのタグで確認）。公開したらサイトマップ `sitemap.xml` を送る。

### 11-22 にやったこと（ゲーム版2145に合わせた）
- 名前：番付→**ランキング**、道場破り→**格闘王への道**、梅竹松（難しさ）→**初級・中級・上級**、MIX→**ボケツッコミ**、全部→**フルコース**、オプション→設定。四択は消した（ゲームから消えた）。お題は**12種類**（穴埋めを足した）。ミニゲームは今も16種類。
- ランキング（`banzuke.html`・`ranking.js`・`build_ranking.py`）：**お題合戦レート／1先の鬼の連勝／笑神グランプリ**（11-22 ユーザーが選んだ）。ゲームの記録は `rank/<uid>`（v=2）から読む（前の boards/pvppoint_* は古い）。笑神GPは `news/gp` と `gpres/<回>`。
- モードの紹介：HOME の「腕だめしモードもたっぷり！」（#newmode・11-22 ユーザー「NEWモードではない、最初からあるものとして」）、ゲーム紹介の「格闘王への道」（#djroad）・「段位認定・称号」（#dan）・「難しさとモード」（#odai2）。ロゴは `lg_*.webp`、段位と称号の絵は `dan_sheet.webp`・`ttl_sheet.webp`（ゲームの img/logo・img/ic から）。
- 絵をキャラクターシートどおりに直した（11-22 ユーザー「気猫のマイク・扇子の柄・百萌の襟の柄・草履の鼻緒の色」）：hero・hero_m・ogp・pv_poster・pv.mp4（Vidu Q4 オフピーク）・kv_poster・kv_sp.mp4（ゲームの kv.webp・title_kv.mp4）・ch_*_1・st_*・fun のちびキャラ7枚・boss・battle・bn_*・m_mix・m_tsk・wp_area4・wp_area6・hd_banzuke。**気猫はマイクを持たない**（シートにない）。アイドル衣装の ch_*_2 は手持ちマイクのまま（衣装の絵）。
- **スマホ（幅760px以下）の HOME とゲーム紹介は、下にスワイプするたびに1つの話題が1画面に収まる**（11-22 ユーザー）。`swipe.js` の `owSnap`（html.snap・横スワイプのカード `HS`・入りきらない話題は .wrap を zoom で縮める・0.6まで）と `site.css`・`home.css` の「html.snap」。話題を足すときは、1画面（390×844 で 786px、Safari のバーありで約606px）に入るか `panels.js` 方式で確かめる。
- **TOP（index.html）の並び（11-22 ユーザー）**：メインビジュアル → NEWS → FOR YOU → HOT POINT → ODAI → ODAI GASSEN → RANKING → MINI GAME → 配信のお知らせ。話題ごとに地の色を 黄・ピンク（百萌）・青（葵）で変える（site.css の bg-y・bg-p・bg-b・はっきりした色＋上に黒い線）。パソコン（幅1024px以上）はページ全体を zoom 1.25 で大きく（11-22 ユーザー「PCで文字が小さすぎる」）。ダウンロードの帯は 11-22 に消した。
- **スマホは1スワイプで1話題（scroll-snap mandatory）・中身は縮めない**（zoom は iPhone で幅がはみ出すので使わない）：1画面に入るように、スマホでは出す物をしぼる（site.css・home.css の「html.snap」の所）。数字の欄は別の話題（#facts）。上の「おしらせまで」の帯の分も --hdh に入れる。英語のタイトルはどの地でも影・ふちなし。欄の最後のひと言（呼びかけ）とボタンは大きく。
- **字体（11-22 ユーザー「読みやすいフォントに」）**：見出しも本文も M PLUS Rounded 1c（見出し900・本文500）。英語の大見出しは Bebas Neue のまま。パソコンは字を20px以上（owMinFont）。
- **字の色の点検**：`node tools/contrast.js <url> out 1440 900` → `python3 tools/contrast.py out`（字と、その下の地の明るさの差・暖色に暖色＝WW を全部の字で出す。11-22 ユーザー「暖色に暖色を使うな。全ページ調べて直せ」）。パソコンでは site.js の `owMinFont` が16pxより小さい字を16pxにする。
- **X と YouTube**（11-22）：`site.js` の `SITE.sns`。トップの絵の中（data-sns）と、全ページのフッターにアイコン。
- **やりたくなる仕かけ（11-22・assets/js/wow.js）**：開演の演出（毎回・約2.9秒・タップで飛ばせる）／お試しで1問（#try・見本の点数）／シスターズのカットイン（話題ごと・BGM ON なら声）／週間ランキングのリセットまでの残り時間（data-reset）／数字のカウントアップ。
- **TOP（index.html）には PLAY・キャラクター・ムービーの欄を置かない**（11-22 ユーザー。PLAY とキャラクターは専用ページ、ムービーはトップの絵の「ムービーを見る」ボタンだけ）。
- 01-01：数字が変わった画面写真9枚（ss_menu・ss_home_ios・gs_road_full・ss_dan・ss_board・gs_rank・ss_board_pt・pt_rank・ss_djroad）を版2990で撮り直した。殿堂のお題の絵 `assets/img/odai/` も1,400枚（ゲームの絵のお題ぜんぶ）に作り直した（前は600枚で、あだ名の200枚は古い絵だった）。
- 画面写真はゲーム版2715（12-19）で撮り直した（od_*・gs_*・pt_*・ss_*・fight_rank・mg/*。2倍の大きさ・縦横の比は前と同じ。ss_home_ios は 12月に撮った物のまま）。撮り方：ゲームの tools/appstore/explore_lib.js（見本のデータ）で 390×844 を開いて撮る。カスタムマッチの部屋は roomNS を何もしない物に置きかえると開ける。

### まだのこと・決めてもらうこと
1. **X の自動投稿**：お笑い道場の公式 X アカウントをユーザーが作る → X の開発者キー4つ（環境の Network secrets：`X_API_KEY`・`X_API_SECRET`・`X_ACCESS_TOKEN`・`X_ACCESS_SECRET`、`api.x.com` を許可）。投稿の種類・時間・下書きにするかはユーザーの答え待ち。
2. **Google ログインの会員登録**（Firebase）：①〜⑥の案を出した。ユーザーの答え待ち。
3. 問い合わせのメールアドレス（`SITE.contact`）・App Store の URL（`SITE.appStoreUrl`）は、決まったら入れる。
4. ゲームの中にも、シートとちがう絵が残っている（img/mg/clear_k・clear_a の鼻緒と扇子、img/sel/m_tsk・m_adana・m_gag、img/ui/btn_battle、img/wp/area6 のマイク、ちびキャラ sis_tsk の白い扇子・sis_dokan のマイクなど）。ゲームを直すかはユーザーが決める。

## ページ
| ファイル | 中身 |
|---|---|
| index.html | HOME（メイン画面・こんな人ほどハマる・お題合戦・ランキングと殿堂・3つの売り・お題・ミニゲーム・お知らせ・みどころ・キャラ・ムービー） |
| news.html / article.html | お知らせの一覧 / 1つずつの記事（`article.html?id=記事のid`） |
| game.html | ゲーム紹介（お題合戦・遊び方・お題・難しさとモード・ランキング・対戦・格闘王への道・段位認定・お笑いへの道・ミニゲーム・漫画など） |
| characters.html | キャラクター紹介（気猫・葵・百萌。絵は晴れ着・アイドル・メイド、ボイス、つつくと反応） |
| banzuke.html | ランキング（お題合戦レート＝永世だけ・1先の鬼＝週間・月間・永世・笑神グランプリ。上位50。記録がないあいだは見本） |
| hall.html | みんなの殿堂（イラストのお題だけ・30件。記録がないあいだは見本） |
| support.html | サポートの入口（検索・よく見られている質問・分類のカード・葵の質問ボット・お問い合わせ。App Store の「サポートURL」） |
| help.html・help-*.html | サポートの質問ページ。`help-<質問>.html`（63）・`help-c-<分類>.html`（11）・`help.html`（検索の結果）。中身は `assets/js/help-data.js`（数字はゲームと同じにする）。**直したら `bash tools/bump.sh` で作り直す**（中身を前もって HTML に書きこむ。iPhone で中身が出なかったため・12-20）。動きは `assets/js/help.js`・見た目は `assets/css/help.css` |
| privacy.html / terms.html | プライバシーポリシー（App Store の URL）／利用規約 |
| tokushoho.html | 特定商取引法・資金決済法に基づく表示（ゲームの TOKU と同じ文。フッターからリンク） |
| 404.html | ページが見つからないとき |

## よく書きかえる所
- **お知らせを足す**：`assets/js/news-data.js` のいちばん上に1つ足す。
- **問い合わせのメール・運営の名前・App Store のURL**：`assets/js/site.js` のいちばん上の `SITE`。
  - `contact` を入れると、プライバシーポリシー・利用規約・サポートのページに出ます（空のあいだは「準備中」）。
  - `appStoreUrl` を入れると、「App Store 準備中」のボタンが本物のリンクに変わります。
- **効果音**：`assets/js/sfx.js`（押すとハリセン・拍子木・ポン、マウスを乗せるとポコッ。BGM を OFF にすると鳴らない）
- **BGM**：`assets/bgm/title.mp3`（ゲームのメニュー画面の曲「開演のテーマ」）。右下のボタンで ON/OFF。はじめから ON（ブラウザの決まりで、最初に画面をタップしたときに流れ始める）。音量は右下の🔊のつまみ（はじめはゲームと同じ 0.5。開いて3秒で閉じる。`ow-bgm-vol` に保存）。ゲームと同じく、頭とおしりの無音を切って終わりの1.2秒を次の頭と重ねてループ（`XF`）。

## 絵・動画
- `assets/img/hero.webp`：パソコンのメイン画像（Higgsfield で作成。元は `docs/homepage/gen/hero_a.png`）
- `assets/vid/pv.mp4`：ムービー（Vidu Q4 で hero_a から作成）
- `assets/vid/kv_sp.mp4`：スマホのメイン動画（ゲームのタイトル動画）
- そのほかは、ゲームの絵（`img/`）を小さくしたもの。ゲームの画面写真 `ss_*.webp` は Playwright で撮影。

## お問い合わせボット（葵）
- `assets/js/faq-bot.js`：よくある質問から一番近い答えを返す（お金はかからない）。全ページの左下に「質問する」ボタン、サポートのページには中に表示。
- 答えを足す：`faq-bot.js` の `FAQ` に `{q: 見出し, k: [ひっかける言葉], a: 答え}` を1つ足す。
- 本物のAIにする（あとで）：サーバー（例：Cloudflare Workers）で Claude API を呼ぶ口を作り、`site.js` の `SITE.aiEndpoint` にそのURLを入れる。よくある質問で答えられないときだけ `{q, history}` を POST し、`{answer}` を表示する。APIキーはサーバー側だけに置く（ページに書かない）。

## ページの切りかえ（BGM を止めない）
- `site.js` の最後：サイトの中のリンクを押すと、ページを読み直さずに `<main>` だけ入れかえる（BGM が続く）。新しいページを作ったら、`<main>` の中に中身、`<body data-page="…">` を付ける。ページ専用の動きは、`window.ow○○Mount` を作って `MOUNTS` に足す（上の「JavaScript」）。
- SEO：各ページの title・description・OGP・canonical・構造化データ（JSON-LD）、`sitemap.xml`・`robots.txt`。

## 見てるだけで楽しい演出（`assets/js/fun.js`）
- 背景に2頭身のシスターズと小物（`assets/img/fun/`、元の素材シートは `docs/homepage/gen/sheet/`）がふわふわ降る。
- 何もないところを押すと「なんでやねん！」とハリセンの衝撃。画面上の「笑いメーター」。ときどきシスターズがひょっこり顔を出して体験コーナーへさそう。スマホは「30秒で体験する」ボタン。
- ミニゲーム16種類の画面は `assets/img/mg/`（ゲームを動かして撮影）。

## アクセス解析
- Google アナリティクス（測定 ID `G-VZ29R3E1TW`）を全ページの `<head>` に入れた。見るのは https://analytics.google.com （あなたの Google アカウントだけ）。
- 送っているイベント：`demo_open`・`demo_start`・`demo_finish`（体験コーナー）、`share`（結果のポスト）、`store_click`（App Store）、`movie_play`、`bot_ask`（質問ボット）、`peek_click`・`cta_demo_click`、`gate_open`、`collab_click`、`bgm_toggle`、`button_click`。
- Search Console の確認タグは、もらったら各ページの `<head>` に入れる。

## 準備中の幕（公開前）
- `assets/js/prep.js` の `PREP = true` のあいだは、どのページも「ただいま準備中！」だけが出る。BGM も流さない。
- 運営だけ中身を見る：`https://owarai-works.github.io/?preview=nandeyanen` で開く（そのタブを閉じるまで幕なし。タブを閉じたら、また準備中の幕が出る）。
- 準備中は全ページ `<meta name="robots" content="noindex,nofollow">`（検索に出さない）。
- **公開するとき**：`bash tools/bump.sh --open`（PREP を false にして、全ページの robots・sitemap.xml を決まりどおりに書きかえる）→ コミットして公開。準備中に戻すときは `--close`。

## ランキング・殿堂（ゲームと連動・毎週日曜に自動更新）
- 表示：トップの「ゲームと連動！ランキングと殿堂」（レート TOP5＋殿堂3件）と、専用ページ `banzuke.html`（レート／1先の鬼／笑神グランプリのタブ・週間／月間／永世・上位50）、`hall.html`（みんなの殿堂・30件）。全部 `assets/js/ranking.js` が `assets/data/ranking.json` を読む。芸名は出さない（ユーザーの希望）。
- `assets/data/ranking.json` は **公開リポジトリ owarai-works.github.io にだけ**ある（毎週の自動更新が書く）。homepage/ からコピーするときに上書きしないよう、homepage/ には置かない。
- 作り方：ゲームのデータベース（公開先 https://claude.ai/artifact/W4qyooRmevxFq3XxpyfxM3 ）を ArtifactData で**読むだけ**して out_dir に保存 → `python3 -I tools/build_ranking.py <dump> assets/data/ranking.json`。
  - 読むもの：rank（limit 1000）・gpres・boards（limit 1000）・hall（score の降順に300件）・news/ban・news/bdhide・news/gp。
  - 数え方はゲームの `bpRows` と同じ：レートは 永世＝いまのレートだけ（`rkratep`。0から始まる。前の `rkrate`＝1500から は使わない）。1先の鬼は その期間の最高連勝（鬼の称号つき）。笑神GPは、いちばん新しい終わった回の TOP10。利用停止の人・かくした記録（bdhide）・通報3件以上は出さない。
- 本物の記録がないあいだは、`ranking.js` の中の見本（「見本」と表示）を出す。本物が入ると自動で入れかわる。
- 殿堂は**イラストのあるお題だけ**（ユーザーの希望。build_ranking.py で絵のない行は外す）。
- 殿堂のお題の絵：ゲームのお題の絵1,400枚を `assets/img/odai/`（480px・webp）に入れた。`tools/odai_pics.json` がお題のid（sid）→ファイル名。`build_ranking.py` が殿堂の行に `pic` を付ける。ゲームに絵のお題を足したら、ここにも足す。

## あそぶ（PLAY のページ）
- 11-22 ユーザー「PLAY のページを消して」で消した（play.html・assets/js/play.js・assets/data/daily.json）。前の中身は owarai-dojo の git の履歴にある。

## 装飾・演出（`assets/js/fun2.js`）
- 1 欄が出るたびに客席の笑い声（合成・BGMがONのときだけ）と「ワハハ」／2 画面左下でシスターズが欄に合わせて実況／4 時間帯（朝・昼・夕・夜・夜中）で背景と提灯、夜中は百萌が居眠り／5 季節の飾り（春＝桜・夏＝花火・秋＝紅葉・冬＝雪、正月・ハロウィン・クリスマスはロゴの横に印）／6 ページを移るときの幕（site.js の go から owCurtainClose/Open）／8 1分20秒見た人へのお礼と紙吹雪（見はじめて20秒でメニューの下に横いっぱいの帯が出て60秒カウントダウン。3人×3種類＝9種類からランダム・1回の訪問で1度）。

## YouTube の動画（11-22）
- 動画のIDは `assets/js/site.js` の `OW_YT`（pv＝PV、op＝オープニング。h＝横・v＝縦のショート）。差しかえはここだけ直す。
- ボタンやカードに `data-yt="pv"` か `data-yt="op"` を付けると、押したときに画面いっぱいの小窓で再生する。スマホ（幅760px以下・縦向きのタブレット）は縦のショート、パソコンは横。再生中は BGM を止め、閉じたら戻す。
- 置いている場所：トップの一番上（PVの再生ボタン・「オープニング映像」の小さなボタン）、ゲーム紹介の見出し（PVのカード）、キャラクターの一覧の上（オープニングのカード）。
- 検索向けに、index・game・characters の head に VideoObject（JSON-LD）を書いている。

## アクセスカウンター（11-22）
- トップの赤いキャッチコピーの帯の左はし（`assets/js/catch.js` の `counter`）。数えるのは無料の外のサービス counterapi.dev（`owarai-works-github-io/top`）。同じタブでは1回だけ数える。読めないときは出さない。5桁（99999の次は00000に戻る）。

## 漫画のコーナー（11-22）
- トップのミニゲームの下（#comic）。表紙 cm_cover・第1話の4ページ cm_e01_p1〜4・各話の1コマ目 cm_th01〜05（ゲームの img/comic から）。表紙を押すと漫画プレーヤー（comic.js）が開く。
- トップの背景：パソコンは YouTube のOP（横）を音なしで流す（hero.js の .hero-yt）、スマホは assets/vid/op_sp.mp4。BGM は assets/bgm/op.mp3（OPソング）。
- 漫画プレーヤー（11-22）：assets/js/comic.js。「今すぐ読む」([data-comic-play]) で第1話をコマ送り＋声（assets/comic/k01.mp3）＋音楽（bgm01.mp3）。コマの位置と声の時間は assets/comic/e01.json（ゲームの COMIC_KOMA[1]）。再生中はホームページのBGMを止め、閉じたら再開。第2〜5話の小さな絵はぼかし済み。
- **12-28 作り直し**：ゲーム（版2912）の `comicRead` のコマ送りを移した。絵 `assets/comic/e01.webp`・声 `k01.mp3`・音楽 `bgm01.mp3`・データ `e01.json`（ゲームの `COMIC_KOMA[1]`）は、ゲームのファイルと同じ。ゲームで第1話を直したら、4つまとめて入れかえて `comic.js` の `V` の数字も変える。

## パソコンの大きさと文字（12-31）
- **倍率**：`assets/js/prep.js` の先頭が、画面の幅から `--z`（幅2880pxで1.25倍）を決める。どのパソコンでも、ブラウザの拡大率が100％でも50％でも、画面の幅に対して同じ割合で見える（ユーザー「ノートパソコンの50％表示がちょうどよい」）。
- CSS で画面の幅・高さを使うときは、`3vw` ではなく `calc(var(--vw,1vw)*3)`、画面いっぱいは `calc(100vw / var(--z,1))` と書く。
- **文字の大きさ・強弱・余白**：パソコンは `site.css` の `--t-` の変数と、各CSSの `@media (min-width: 1024px)` にある（見出し54・決めのひと言48・カード見出し34/28・説明27・本文24・注意書き20）。スマホには効かない。
- HOME の「お試しで1問」「数字で見る お笑い道場」は、ユーザーの希望で消した。

## 検索・AI検索の対策（01-01 ユーザー「ボケて・大喜利・お笑い道場で上に来るように」）
- **HTML を直したら、公開の前に毎回 `bash tools/bump.sh`**（?v= の番号・サポート・読みもの・お知らせの記事・robots・sitemap.xml・llms.txt を全部そろえる）。
- 読みもの4ページ（`ogiri.html`＝大喜利とは・`odai.html`＝お題集・`boke.html`＝画像でボケて・`tsukkomi.html`＝ツッコミとは）は手で直さない。中身は `tools/seo/pages.js`、お題は `tools/seo/odai.json`（ゲームの OOGIRI・ARUARU・ANAUME から。ほかの作品の名前が入ったお題は外す）、見た目は `assets/css/guide.css`。
- お知らせは `news-data.js` に足すと `news-<id>.html` ができる（前の `article.html?id=` は、そこへ送るだけ）。
- トップの「お笑い道場 なんでやねん とは？」（`#about`）の質問は、head の FAQPage と同じ文にそろえる。
- 「ボケて（bokete）」は別の会社の有名なサービス。まぎらわしい書き方はしない（boke.html と llms.txt に「関係ない」と書いてある）。うその評価・かくし文字・同じ言葉のくり返しは入れない（検索から消される）。

## 格闘のとどめ・ドキドキ演出の動画（01-01・ゲーム版2988）
- トップとゲーム紹介の `#waza`・`#doki`。動きは `assets/js/waza.js`、動画は `assets/vid/fin_<キャラ>.mp4`・`doki_pt.mp4`・`doki_hall.mp4`、顔とはじめの絵は `assets/img/dot/`（顔はゲームの img/dotfx から切り出し）。
- 撮り方：ゲームを `python3 -m http.server 8123` で開き、とどめ＝docs/mock/dotfx_1778/shiken/lv.js で CPU 戦を始め、Playwright の clock を止めて 40ms ずつ進めて撮る（自分の体力25％・相手40・72点の答え）。ドキドキ＝`dkFx(...)` の `frame(時刻)` を1枚ずつ撮る。8人のうち気猫と葵のほかは、名前の行をかくして撮った（相手の名前が合わないため）。
- `#battle`＝試合の流れ（`battle.mp4`。気猫 対 葵のCPU戦。ボタンの `data-at` は場面の始まる秒数）。`s1_`〜`s3_<キャラ>.mp4`＝必殺技3種×8人、`dk/<名前>.mp4`＝ドキドキ20種を1つずつ（名前はゲームの DKF のキー。`heart` だけ `fxDokiH`）。技の短い説明は `waza.js` の `T`。
- とどめ・大技・必殺技の演出は、版2989 から人との格闘とリプレイにも出る（「CPUとの対戦で出ます」の注意書きは 01-01 に消した）。
