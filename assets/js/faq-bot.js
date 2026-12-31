/* =========================================================
   お問い合わせボット（葵が答える）
   ・今は「よくある質問」から一番近い答えを探して返す（お金はかからない）
   ・あとで本物のAIにするときは、site.js の SITE.aiEndpoint に
     サーバーのURLを入れる。よくある質問で答えられないときだけ、
     そこへ {q, history} を POST し、{answer} を受け取って表示する。
   ・答えを足すときは、下の FAQ に { q, k, a } を1つ足す。
       q＝質問の見出し / k＝ひっかける言葉（ひらがな・カタカナどちらでも可）/ a＝答え（HTML可）
   ========================================================= */
(() => {
  if (window.__owFaq) return;
  window.__owFaq = true; /* 2回読みこまれても1回だけ動く（BGMが2つ鳴らないように） */
  const FAQ = [
    {
      q: "お題合戦ってなに？",
      k: ["お題合戦", "おだいがっせん", "合戦", "がっせん", "点数勝負", "本先取", "目玉"],
      a: '<b>お題合戦</b>はこのゲームの一番の目玉や！2人に同じお題が出て、30秒以内に答える。AIの点数が高い方が1本取って、先に決めた本数を取ったら勝ちや。<b>ランクマッチ対応</b>で、友達やCPUとも対戦できるで。<a href="game.html#gassen">くわしくはこちら</a>',
    },
    {
      q: "どんなゲーム？",
      k: [
        "どんなゲーム",
        "ゲーム内容",
        "なにができる",
        "何ができる",
        "遊び方",
        "あそびかた",
        "概要",
        "どういう",
      ],
      a: 'お題にボケたりツッコんだりして、<b>AIが100点満点で採点</b>するお笑いゲームやで！<br>大喜利対戦、お笑いへの道、ランクマッチ、1先の鬼、笑神グランプリなど、遊び方がいっぱいあるで。くわしくは <a href="game.html">ゲーム紹介</a> を見てな。',
    },
    {
      q: "お金はかかる？無料？",
      k: ["無料", "むりょう", "ただ", "お金", "料金", "値段", "課金", "有料", "いくら"],
      a: "基本は<b>無料</b>で遊べるで。コインなどはアプリ内でも買えるで。買わんでも、ログインボーナスやごほうびでコインはたまるで。",
    },
    {
      q: "iPhoneアプリについて",
      k: [
        "アプリ",
        "iphone",
        "アイフォン",
        "appstore",
        "app store",
        "いつ",
        "配信",
        "リリース",
        "ダウンロード",
      ],
      a: 'iPhone アプリは App Store で配信するで！新しいことは <a href="news.html">お知らせ</a> で発表するで。',
    },
    {
      q: "Androidで遊べる？",
      k: ["android", "アンドロイド", "グーグルプレイ", "googleplay", "スマホ"],
      a: "Android 版は、決まったらお知らせするな。",
    },
    {
      q: "声で答えられない（マイク）",
      k: ["マイク", "声", "こえ", "音声", "しゃべ", "話せない", "認識"],
      a: "声で答えるには<b>マイクの許可</b>がいるで。iPhone の「設定」→「お笑い道場 なんでやねん」で、マイクと音声認識を許可してな。許可せんでも、文字の入力で遊べるで。",
    },
    {
      q: "採点に時間がかかる",
      k: ["採点", "遅い", "おそい", "時間がかか", "待た", "進まない", "固まる", "フリーズ"],
      a: "採点はネットを使ってAIがやってるから、混んでると時間がかかることがあるねん。電波のええ所で、もう一回ためしてみてな。",
    },
    {
      q: "点数がおかしい・同じ答えで点がちがう",
      k: ["点数", "てんすう", "おかしい", "低い", "ひくい", "ちがう", "変わる", "不公平", "納得"],
      a: "点数はAIの判定やから、同じ答えでも点数が変わることがあるねん。かんにんな！何回も挑戦して、AIを笑わせてな。",
    },
    {
      q: "記録が消えた",
      k: ["消えた", "きえた", "なくなった", "データ", "引き継", "ひきつぎ", "機種変", "セーブ", "リセット"],
      a: '記録が消えてしもたんやね…。前に<b>Appleでサインイン</b>してたら、同じ Apple でもう一回サインインすると戻るで。前の端末があるなら<b>引き継ぎコード</b>でも移せるで。<a href="help-lost.html">くわしくはこちら</a>。どっちもあかんときは、<b>芸名</b>と<b>いつごろ消えたか</b>を添えて、お問い合わせ先に連絡してな。',
    },
    {
      q: "ランキングについて",
      k: ["番付", "ばんづけ", "ランキング", "順位", "載らない", "のらない", "反映", "レート", "鬼"],
      a: "ランキングは<b>週間・月間・永世</b>があって、チャレンジ・エンドレス・格闘・お笑いへの道・コラボ・笑神・ミニゲーム・その他の部門ごとに分かれてるで。お題合戦のレート（永世だけ）や1先の鬼の連勝もあるで。週間は毎週、月間は毎月入れかわるから、いつからでも1位を目指せるで！",
    },
    {
      q: "ランクマッチ・対戦のしかた",
      k: ["ランクマッチ", "対戦", "たいせん", "バトル", "格闘", "かくとう", "勝負", "マッチング"],
      a: 'タイトル画面の<b>バトルモード</b>から、格闘王への道・格闘ランクマッチ・お題合戦ランクマッチ・1先の鬼・カスタムマッチ・友達と勝負が選べるで。お題に答えて、ウケた一言で勝負や！<a href="help-battle-modes.html">くわしくはこちら</a>',
    },
    {
      q: "友達と対戦したい",
      k: ["友達", "ともだち", "フレンド", "招待", "しょうたい", "line", "ライン"],
      a: "バトルモードの「<b>友達と勝負</b>」から、LINE などで招待リンクを送れるで。ルールも決められるし、スタンプで会話もできるで。",
    },
    {
      q: "お笑いへの道とは？",
      k: ["お笑いへの道", "道", "マス", "ステージ", "ボス", "エリア", "すごろく"],
      a: "マスを進んでステージをクリアしていく修行の旅や！5ステージ目には中ボス、エリアの最後にはボスが待ってるで。ライフがなくなっても、道場で修行したらまた挑戦できるで。",
    },
    {
      q: "お題の種類は？",
      k: [
        "お題",
        "おだい",
        "種類",
        "大喜利",
        "あるある",
        "ギャグ",
        "あだ名",
        "しばり",
        "漫画セリフ",
        "インタビュー",
      ],
      a: 'お題は<b>12種類</b>あるで！ボケ・ツッコミ・ボケツッコミ・大喜利・あるある・突撃インタビュー・あだ名つけ・一発ギャグ・しばりボケ・漫画セリフ・穴埋め・フルコース。<a href="game.html#odai">お題の一覧</a> も見てな。',
    },
    {
      q: "漫画は読める？",
      k: ["漫画", "まんが", "マンガ", "ストーリー", "読めない", "何話"],
      a: "オリジナル漫画（30話・随時更新）が読めるで。お笑いへの道でマスを制覇すると、1話ずつもらえるんや。",
    },
    {
      q: "コインの使い道",
      k: ["コイン", "こいん", "アイテム", "使い道", "ためる", "増やす"],
      a: 'コインは、アイテムや漫画、ライフの回復、ランクマッチなどに使えるで。<a href="help-coin-use.html">値段はこちら</a>。ログインボーナスやステージのごほうびでもらえるで。',
    },
    {
      q: "コラボイベントについて",
      k: ["コラボ", "イベント", "堕天使", "期間限定", "天使"],
      a: "今は「<b>希望の堕天使</b>」とのコラボを開催中や！全30ステージのコラボの道で、最後のボスを倒すとギャラリーが開くで。",
    },
    {
      q: "キャラクターについて",
      k: ["キャラ", "きねこ", "気猫", "あおい", "葵", "ももえ", "百萌", "シスターズ", "声優", "誰"],
      a: 'うちら<b>お笑いシスターズ</b>は、気猫・葵（うち）・百萌の3人や！<a href="characters.html">キャラクター紹介</a> で、アイドルやメイドの姿も見てってな。',
    },
    {
      q: "不適切な人を通報したい",
      k: ["通報", "つうほう", "迷惑", "荒らし", "悪口", "不適切", "下ネタ", "嫌がらせ", "いやがらせ"],
      a: "殿堂と笑神グランプリは、その答えの<b>「通報」</b>を押すと通報できるで。対戦の相手は、結果の画面の<b>「通報する」</b>や。通報した人とは、対戦で組まへんようになる。不適切な投稿・いやがらせは一切許さへん。運営が<b>24時間以内</b>に確かめて、内容を消したり利用を止めたりするからな。",
    },
    {
      q: "芸名を変えたい",
      k: ["芸名", "名前", "なまえ", "ニックネーム", "変更", "かえたい"],
      a: "芸名はタイトル画面の入力欄から変えられるで。無料で変えられるのは<b>3週間に1回</b>や。待たれへんときは、<b>500コイン</b>で今すぐ変えられるで。決めてから10分以内やったら、何回でも直せるで。",
    },
    {
      q: "データを消したい・退会したい",
      k: ["退会", "削除", "さくじょ", "消したい", "アカウント", "個人情報"],
      a: 'ゲームの設定の「その他」にある<b>「アカウントを消す」</b>から、いつでも自分で消せるで。消したら元にもどせへんから気いつけてな。殿堂と笑神グランプリのネタは「退会した芸人」の名前で残るから、それも消したいときや、ゲームを開けへんときは、<b>芸名</b>を添えて下のお問い合わせ先に連絡してな。くわしくは <a href="privacy.html">プライバシーポリシー</a> を見てな。',
    },
    {
      q: "返金してほしい",
      k: ["返金", "へんきん", "払い戻", "間違えて買", "まちがえて買", "購入", "課金トラブル"],
      a: "アプリ内での購入の返金は、<b>Apple の手続き</b>になるで。不具合でコインが減ったときは、記録で確かめられた分だけコインで返すで（現金では返されへん）。購入に困ったことがあったら、購入日と内容を添えて、下のお問い合わせ先に連絡してな。",
    },
    {
      q: "不具合（バグ）を見つけた",
      k: [
        "バグ",
        "不具合",
        "ふぐあい",
        "動かない",
        "うごかない",
        "エラー",
        "落ちる",
        "表示がおかしい",
        "おかしい画面",
      ],
      a: "教えてくれてありがとう！<b>機種・OSのバージョン・起きた画面・やったこと</b>を添えて、下のお問い合わせ先に送ってな。直すときの大事なヒントになるで。",
    },
    {
      q: "BGMや音を消したい",
      k: ["音", "bgm", "うるさい", "ミュート", "音量", "効果音", "曲"],
      a: "ゲームでは設定の「BGM」「効果音」「ボイス」で切りかえられるで。このホームページの曲は、右下の <b>BGM</b> ボタンで ON/OFF できるで。",
    },
    {
      q: "子どもでも遊べる？",
      k: ["子ども", "こども", "子供", "小学生", "中学生", "年齢", "何歳"],
      a: "だれでも遊べるで！13歳未満の人は、おうちの人といっしょに規約を読んで、OKをもらってから遊んでな。芸名や答えに本名や学校名は書いたらあかんで。",
    },
    {
      q: "取材・コラボの依頼",
      k: ["取材", "しゅざい", "コラボ依頼", "依頼", "ビジネス", "提携", "メディア", "掲載"],
      a: "取材やコラボのご相談は、下のお問い合わせ先にメールで連絡してください。運営から返事します。",
    },
  ];
  const kata2hira = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
  const norm = (s) =>
    kata2hira(String(s).normalize("NFKC").toLowerCase()).replace(
      /[\s、。，．・！？!?「」『』（）()\-ー〜~]/g,
      "",
    );
  const grams = (s) => {
    const g = new Set();
    for (let i = 0; i < s.length - 1; i++) g.add(s.slice(i, i + 2));
    return g;
  };
  FAQ.forEach((f) => {
    f.nk = f.k.map(norm);
    f.g = grams(norm(f.q + f.k.join("")));
  });
  const find = (text) => {
    const t = norm(text),
      tg = grams(t);
    let best = null,
      bs = 0;
    for (const f of FAQ) {
      let s = 0;
      f.nk.forEach((k) => {
        if (k && t.includes(k)) s += 2 + Math.min(k.length, 6) * 0.5;
      });
      let hit = 0;
      tg.forEach((x) => {
        if (f.g.has(x)) hit++;
      });
      s += tg.size ? (hit / tg.size) * 3 : 0;
      if (s > bs) {
        bs = s;
        best = f;
      }
    }
    return bs >= 2.6 ? best : null;
  };

  const contactHTML = () =>
    window.SITE && SITE.contact
      ? `<a href="mailto:${SITE.contact}">${SITE.contact}</a>`
      : "（メールアドレスは準備中です）";
  const FALLBACK = () =>
    `ごめんな、その質問はうちには分からへんかった…。<br>運営の人が答えるから、<b>お問い合わせ先</b>に送ってな。<br>メール：${contactHTML()}<br><small>芸名・機種・くわしい内容を書いてくれると早いで。</small>`;
  const GREET =
    "まいど！サポート担当の<b>水野葵</b>や。<br>ゲームのことで困ったら、なんでも聞いてな。下のボタンを押すか、質問を書いてな！";
  const CHIPS = [
    "お題合戦ってなに？",
    "どんなゲーム？",
    "iPhoneアプリはいつ出る？",
    "声で答えられない（マイク）",
    "記録が消えた",
    "ランクマッチ・対戦のしかた",
    "不適切な人を通報したい",
  ];

  const build = (inline) => {
    const el = document.createElement("section");
    el.className = "fb" + (inline ? " fb-inline" : "");
    el.setAttribute("aria-label", "お問い合わせボット");
    el.innerHTML = `<header class="fb-hd"><img src="assets/img/face_aoi.webp" alt=""><div><b>サポート担当 葵</b><small>よくある質問に すぐ答えるで</small></div>${inline ? "" : '<button class="fb-x" type="button" aria-label="閉じる">×</button>'}</header>
      <div class="fb-pin"></div>
      <div class="fb-log" aria-live="polite"></div>
      <form class="fb-f"><input type="text" maxlength="200" placeholder="質問を書いてな（例：アプリはいつ？）" aria-label="質問"><button type="submit">送る</button></form>
      <p class="fb-note">自動で答えています。答えがちがうときは、お問い合わせ先に送ってください。</p>`;
    const log = el.querySelector(".fb-log"),
      form = el.querySelector("form"),
      input = form.querySelector("input");
    const history = [];
    const add = (html, who) => {
      const m = document.createElement("div");
      m.className = "fb-m " + who;
      m.innerHTML = html;
      log.append(m);
      log.scrollTop = log.scrollHeight;
      return m;
    };
    const chips = (list) => {
      const c = document.createElement("div");
      c.className = "fb-chips";
      list.forEach((q) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = q;
        b.onclick = () => ask(q);
        c.append(b);
      });
      log.append(c);
      log.scrollTop = log.scrollHeight;
    };
    const esc = (s) =>
      s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    async function ask(q) {
      q = q.trim();
      if (!q) return;
      add(esc(q), "me");
      history.push({ role: "user", text: q });
      const t = add("…", "bot typing");
      await new Promise((r) => setTimeout(r, 450));
      const f = find(q);
      let ans = f ? f.a : null;
      window.owTrack && owTrack("bot_ask", { answered: !!f, topic: f ? f.q : "unknown" });
      if (!ans && window.SITE && SITE.aiEndpoint) {
        try {
          const r = await fetch(SITE.aiEndpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ q, history: history.slice(-8) }),
          });
          const j = await r.json();
          if (j && j.answer) ans = esc(j.answer).replace(/\n/g, "<br>");
        } catch {
          /* つながらないときは、よくある質問の答えだけを出す */
        }
      }
      if (window.HELP && HELP.search) {
        const R = HELP.search(q).slice(0, ans ? 2 : 3),
          L = R.map((x) => `・<a href="help-${x.id}.html">${esc(x.t)}</a>`).join(
            "<br>",
          ); /* サポートの質問（help-data.js）からもさがす */
        if (R.length)
          ans = ans
            ? `${ans}<br><br><small>くわしくはサポートのページも見てな：</small><br>${L}`
            : `サポートのページに、こんな答えがあったで！<br>${L}<br><small>ちがったら、ページの下の「メールで問い合わせる」から送ってな。</small>`;
      }
      t.classList.remove("typing");
      t.innerHTML = ans || FALLBACK();
      history.push({ role: "bot", text: t.textContent });
      log.scrollTop = log.scrollHeight;
      if (!f) chips(CHIPS.slice(0, 4));
    }
    form.onsubmit = (e) => {
      e.preventDefault();
      const q = input.value;
      input.value = "";
      ask(q);
    };
    /* あいさつとボタンは上に固定し、下の会話だけスクロールさせる */
    {
      const pin = el.querySelector(".fb-pin");
      const g = document.createElement("div");
      g.className = "fb-m bot";
      g.innerHTML = GREET;
      pin.append(g);
      const c = document.createElement("div");
      c.className = "fb-chips";
      CHIPS.forEach((q) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = q;
        b.onclick = () => ask(q);
        c.append(b);
      });
      pin.append(c);
    }
    return el;
  };

  /* サポートのページは、ページの中にも出す（ページを入れかえたときも site.js から呼ぶ） */
  window.owFaqMount = () => {
    const spot = document.querySelector("[data-faq-bot]");
    if (spot) spot.replaceWith(build(true));
  };
  owFaqMount();
  const box = build(false);
  document.body.append(box);
  const op = document.createElement("button");
  op.className = "fb-open";
  op.type = "button";
  op.innerHTML = `<img src="assets/img/face_aoi.webp" alt=""><span><small>なんでも聞いてな</small>質問する</span>`;
  op.setAttribute("aria-label", "質問する（サポート担当 葵）");
  document.body.append(op);
  op.onclick = () => {
    box.classList.add("open");
    op.hidden = true;
    setTimeout(() => box.querySelector("input").focus(), 300);
  };
  box.querySelector(".fb-x").onclick = () => {
    box.classList.remove("open");
    op.hidden = false;
  };
})();
