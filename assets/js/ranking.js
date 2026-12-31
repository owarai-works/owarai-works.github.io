/* =========================================================
   ランキングと殿堂（ゲームと連動）
   ・assets/data/ranking.json を読む。毎週日曜の19時ごろに自動で更新される
   ・ランキング＝お題合戦のレート（級 S〜D）・1先の鬼の連勝・笑神グランプリ
   ・芸名は出さない（ランキングは順位と数だけ、殿堂と笑神グランプリはお題と回答だけ）
   ・本物の記録がまだないときは「見本」と書いた見本を出す（本物が入ると自動で入れかわる）
   ・出す場所：トップの小さな欄（#rankbox）・ランキング（#banzuke-page）・殿堂（#hall-page）
   ========================================================= */
(() => {
  const esc = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const P = [
    ["week", "週間"],
    ["month", "月間"],
    ["all", "永世"],
  ];
  const KIND = {
    b: "ボケ",
    t: "ツッコミ",
    m: "ボケツッコミ",
    o: "大喜利",
    oogiri: "大喜利",
    a: "あるある",
    aruaru: "あるある",
    d: "あだ名",
    adana: "あだ名",
    h: "一発ギャグ",
    gag: "一発ギャグ",
    k: "しばり",
    shibari: "しばり",
    n: "穴埋め",
    anaume: "穴埋め",
    x: "フルコース",
    g: "漫画セリフ",
    manga: "漫画セリフ",
    s: "インタビュー",
    intv: "インタビュー",
  };
  /* お題の種類は、ゲームと同じアイコン（assets/img/ki_*.webp）で出す */
  const KIC = {
    b: "boke",
    t: "tsk",
    m: "mix",
    o: "og",
    oogiri: "og",
    a: "ar",
    aruaru: "ar",
    s: "intv",
    intv: "intv",
    d: "adana",
    adana: "adana",
    h: "gag",
    gag: "gag",
    k: "shibari",
    shibari: "shibari",
    g: "manga",
    manga: "manga",
    n: "anaume",
    anaume: "anaume",
    x: "all",
  };
  const kindIc = (k) =>
    KIC[k]
      ? `<img class="k-ic" src="assets/img/ki_${KIC[k]}.webp" alt="${kindName(k)}" title="${kindName(k)}" width="40" height="40">`
      : "";
  const kindName = (k) => KIND[k] || (k && String(k).length < 8 ? k : "お題");

  /* ---------- 見本（本物の記録がないときだけ） ---------- */
  const SH = [
    ["b", "現場に到着した消防車ですが……", "消す前にまず自分な", 98, 42, "fire"],
    ["t", "金魚鉢をのぞいてみると……", "猫と金魚、住所交換すな！", 98, 40, "cat"],
    ["g", "ラーメンをひと口食べた男。吹き出しのセリフは？", "大将、これ……去年の味や", 97, 39, "mg_food"],
    ["b", "回転寿司に来てみたら……", "すみません、サーモンの隣の人ください", 97, 38, "sushi"],
    ["b", "休日の動物園で……", "サル「人間、今日もかわいいな」", 96, 36, "zoo"],
    ["t", "会社の飲み会のあとのカラオケ", "大根で歌うな、おろせ！", 96, 35, "karaoke"],
    ["b", "お化け屋敷に入ってみたら", "こっちが成仏しそう", 95, 34, "obake"],
    ["g", "美容院で鏡を見た客。吹き出しのセリフは？", "これ、髪型ちゃう。警報や", 95, 32, "mg_biyou"],
    ["b", "就職の面接で……", "ニワトリも御社の面接官ですか", 94, 31, "mensetsu"],
    ["t", "こだわりのラーメン屋", "湯切りでお客さんまで切るな！", 94, 30, "ramen"],
    ["b", "静かにしなければいけない図書館で", "本も静かにできへん", 93, 29, "sumo"],
    ["b", "今日は快晴。", "俺専用の梅雨", 93, 27, "umbrella"],
    ["g", "面接で立ち上がった就活生。吹き出しのセリフは？", "御社、ぼくが買います！", 92, 26, "mg_mensetsu"],
    ["t", "絶叫マシンに乗ったおばあちゃん", "急降下中に一目ずつ進めるな！", 92, 25, "coaster"],
    ["b", "朝の満員電車", "一番ちゃんと休んでる", 91, 23, "sloth"],
    ["b", "苦労して山頂にたどり着くと……", "肉まん温めますか？", 91, 22, "summit"],
    ["t", "公園で鳩にエサをあげるおじいさん", "パンくずのサイズ合ってへんやろ！", 90, 21, "dacho"],
    [
      "g",
      "満員電車で寄りかかられたサラリーマン。吹き出しのセリフは？",
      "よだれの家賃、払ってもらいます",
      90,
      19,
      "mg_train",
    ],
    ["b", "今日は授業参観の日", "「お父さんそっくりね」", 89, 18, "sankan"],
    ["b", "引っ越し業者がやってきた", "荷造り、いらんかったな", 89, 17, "hikkoshi"],
    ["t", "駅のホームで電車を待っていると……", "通勤するな、南極に帰れ！", 88, 16, "eki"],
    ["b", "美容院で「おまかせで」と頼んだら……", "おまかせって言うたけど", 88, 14, "biyoin"],
    ["d", "この人にあだ名をつけよう！", "紅白ネギ番長", 87, 13, "adana_001"],
    ["b", "コンビニでお釣りをもらったら……", "お釣りは江戸時代でお願いします", 87, 12, "konbini"],
    ["t", "運動会の親子リレー", "親子リレーで宇宙行く気か！", 86, 10, "undokai"],
    ["b", "病院の待合室で……", "おとなしく笹で待ちましょう", 86, 9, "byoin"],
    ["b", "キャンプの朝、テントを開けたら……", "クマ「あと五分…」", 85, 8, "camp"],
    ["d", "この人にあだ名をつけよう！", "ひとり正月", 85, 6, "adana_008"],
    ["t", "スポーツジムで……", "うさぎと勝負する前に休め！", 84, 5, "gym"],
    ["b", "ボウリング場で……", "種まで全部スペア", 84, 4, "bowling"],
  ];
  const sampleHall = () => {
    const all = SH.filter((x) => x[5]).map(([kind, odai, text, score, likes, pic]) => ({
      kind,
      odai,
      text,
      score,
      likes,
      pic: pic ? "assets/img/odai/" + pic + ".webp" : "",
    }));
    return {
      all,
      month: all
        .filter((_, i) => i % 3 !== 2)
        .slice(0, 20)
        .map((v) => ({ ...v, likes: Math.ceil(v.likes * 0.6) })),
      week: all
        .filter((_, i) => i % 3 === 0 || i % 5 === 1)
        .slice(0, 12)
        .map((v) => ({ ...v, likes: Math.ceil(v.likes * 0.3) })),
    };
  };
  /* 見本のランキング（top＝1位の数・n＝人数・step＝下がり方） */
  const sampleRank = (top, n, step, oni) => {
    const out = [];
    let w = top,
      rk = 1;
    for (let i = 0; i < n; i++) {
      if (i && (i * 7) % 5 !== 0) w = Math.max(1, w - Math.max(1, Math.round(step * (1 + (i % 3) * 0.4))));
      if (!i || w !== out[i - 1].v) rk = i + 1;
      out.push({ rank: rk, v: w, ...(oni ? { ttl: ONI(w) } : {}) });
    }
    return out;
  };
  const ONI_TTL = [
    [0, "子鬼"],
    [3, "黄鬼"],
    [5, "青鬼"],
    [7, "赤鬼"],
    [10, "紫鬼"],
    [15, "黒鬼"],
    [20, "夜叉"],
    [30, "羅刹"],
    [40, "修羅"],
    [50, "覇鬼"],
    [75, "鬼神"],
    [100, "閻魔"],
  ];
  const ONI = (n) => ONI_TTL.filter((x) => n >= x[0]).pop()[1];
  const SAMPLE_GP = {
    no: 1,
    odai: "こんな結婚式はいやだ。どんな結婚式？",
    kind: "t",
    pic: "",
    n: 214,
    rows: [
      ["誓いのキスが顔認証", 48, 4.5],
      ["ケーキ入刀のあと、新郎が反省会を始める", 41, 4.4],
      ["神父がずっと「異議あり」を待っている", 37, 4.3],
      ["ブーケトスが野球の始球式", 33, 4.1],
      ["指輪の交換が物々交換", 30, 4.0],
      ["親族席がアウェイの応援団", 26, 3.9],
      ["乾杯の発声が10分ある", 22, 3.8],
      ["引き出物がほぼ請求書", 19, 3.6],
      ["新郎の父が泣きながらラップ", 15, 3.5],
      ["チャペルの鐘が目覚まし時計", 12, 3.4],
    ].map(([text, likes, av], i) => ({ rank: i + 1, text, likes, av })),
  };
  const SAMPLE = {
    updated: "見本",
    rate: { all: sampleRank(386, 50, 6) },
    oni: { week: sampleRank(23, 30, 1, 1), month: sampleRank(41, 50, 1, 1), all: sampleRank(108, 50, 2, 1) },
    gp: SAMPLE_GP,
    hall: sampleHall(),
  };
  const BOARDS = [
    ["rate", "レート"],
    ["oni", "1先の鬼"],
    ["gp", "笑神GP"],
  ];
  const UNIT = { rate: "", oni: "連勝" };
  const VNAME = {
    rate: { all: "いまのレート" },
    oni: { week: "今週の最高連勝", month: "今月の最高連勝", all: "最高連勝" },
  };

  /* お題合戦のレートの級（ゲームのルールの表と同じ：レートと順位の両方で決まる） */
  const KYU = [
    ["S", 300, 10],
    ["A", 200, 30],
    ["B", 100, 60],
    ["C", 50, 100],
  ];
  const kyu = (r) => (KYU.find((k) => r.v >= k[1] && r.rank <= k[2]) || ["D"])[0] + "級";

  /* 読む（同じページの中では1回だけ） */
  let load = null;
  const getData = () =>
    load ||
    (load = fetch("assets/data/ranking.json?t=" + Math.floor(Date.now() / 6e5))
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((d) => {
        const has = (o) => o && ["week", "month", "all"].some((p) => (o[p] || []).length);
        const x = { d, up: d ? d.updated : "" };
        for (const k of ["rate", "oni", "hall"]) {
          const ok = has(d && d[k]);
          x[k] = ok ? d[k] : SAMPLE[k];
          x[k + "S"] = !ok;
        }
        const gok = !!(d && d.gp && (d.gp.rows || []).length);
        x.gp = gok ? d.gp : SAMPLE.gp;
        x.gpS = !gok;
        return x;
      }));

  const medal = (r) => (r === 1 ? "🥇" : r === 2 ? "🥈" : r === 3 ? "🥉" : r);
  const tabs = (cur, k, list = P) =>
    `<div class="rk-tabs" role="tablist">${list.map(([p, n]) => `<button type="button" role="tab" data-${k}="${p}" aria-selected="${p === cur}">${n}</button>`).join("")}</div>`;
  const sampleNote = (s) =>
    s
      ? `<p class="rk-sample"><b>見本</b>まだ記録がないため、見本を表示しています。本物の記録が入ると自動で入れかわります。</p>`
      : "";
  const upLine = (x) =>
    `<p class="rk-up">${x.up && x.up !== "見本" ? `${esc(x.up)} 更新（毎週日曜の19時ごろ）` : "毎週日曜の19時ごろ更新"}・芸名は表示していません</p>`;
  const AV = (r) =>
    `<span class="bz-av r${Math.min(r, 4)}" aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="20" cy="15" r="8"/><path d="M5 38c1-9 7-14 15-14s14 5 15 14z"/></svg></span>`;
  const hallCard = (v, i, big) =>
    `<li class="hc ${big ? "big" : ""} k-${esc(v.kind || "x")} ${v.pic ? "has-pic" : ""}"><span class="hc-no">${i + 1}</span>${v.pic ? `<figure class="hc-pic"><img src="${esc(v.pic)}" alt="お題の絵" loading="lazy"></figure>` : ""}<em class="hc-k">${kindIc(v.kind) || esc(kindName(v.kind))}</em>${v.odai ? `<small class="hc-o">お題：${esc(v.odai)}</small>` : ""}<p class="hc-t">${esc(v.text)}</p><div class="hc-f"><span class="hc-like">♥ ええやん ${v.likes || 0}</span><b class="hc-sc"><i>${v.score}</i>点</b></div></li>`;
  /* 笑神グランプリの結果 */
  const gpBox = (
    g,
    S,
    n = 10,
  ) => `<div class="gp-res">${S ? `<p class="rk-chip">見本</p>` : ""}<div class="gp-odai"><span class="gp-no">第${esc(g.no)}回</span>${g.pic ? `<img src="${esc(g.pic)}" alt="お題の絵" loading="lazy">` : ""}<p>${esc(g.odai).replace(/\n/g, "<br>")}</p><small>${g.n ? `答えた人 ${esc(g.n)}人・` : ""}ええやんの合計で順位が決まる</small></div>
    <ol class="gp-list">${(g.rows || [])
      .slice(0, n)
      .map(
        (r) =>
          `<li class="r${r.rank}"><b>${medal(r.rank)}</b><p>「${esc(r.text)}」</p><span>♥ ${r.likes}${r.av ? `<small>平均 ${r.av}</small>` : ""}</span></li>`,
      )
      .join("")}</ol></div>`;

  /* ---------- トップの小さな欄 ---------- */
  window.owRankMount = () => {
    const root = document.getElementById("rankbox");
    if (root && !root.dataset.on) {
      root.dataset.on = "1";
      let hp = "week";
      getData().then((x) => {
        const draw = () => {
          const g = (x.rate.all || []).slice(0, 5),
            h = (x.hall[hp] || []).slice(0, 3);
          root.innerHTML = `<div class="rk-grid">
          <div class="rk-card rk-g"><h3><span>お題合戦ランクマッチ</span><small>レートランキング TOP5</small></h3>${x.rateS ? `<p class="rk-chip">見本</p>` : ""}
            <ol class="rk-list">${g.map((r) => `<li class="r${r.rank}"><b>${medal(r.rank)}</b><span>${VNAME.rate.all}<i class="rk-kyu k${kyu(r)[0]}">${kyu(r)}</i></span><em>${r.v}</em></li>`).join("")}</ol>
            <a class="btn sm rk-more" href="banzuke.html">ランキングをすべて見る <span class="arw" aria-hidden="true">→</span></a></div>
          <div class="rk-card rk-h"><h3><span>みんなの殿堂</span><small>AIが80点以上をつけた名回答</small></h3>${tabs(hp, "h")}${x.hallS ? `<p class="rk-chip">見本</p>` : ""}
            <ol class="rk-hall">${h.map((v, i) => `<li class="${v.pic ? "has-pic" : ""}"><i>${i + 1}</i>${v.pic ? `<img class="rk-pic" src="${esc(v.pic)}" alt="" loading="lazy">` : ""}<div class="rk-hb">${kindIc(v.kind)}<div class="rk-ht">${v.odai ? `<small>${esc(v.odai)}</small>` : ""}<p>「${esc(v.text)}」</p><span><b>${v.score}点</b>・ええやん ${v.likes || 0}</span></div></div></li>`).join("")}</ol>
            <a class="btn sm rk-more" href="hall.html">殿堂をすべて見る <span class="arw" aria-hidden="true">→</span></a></div></div>
          ${upLine(x)}`;
          root.querySelectorAll("[data-h]").forEach(
            (b) =>
              (b.onclick = () => {
                hp = b.dataset.h;
                draw();
              }),
          );
          if (window.owSnap) owSnap();
        };
        draw();
      });
    }

    /* ---------- ランキングのページ（レート・1先の鬼・笑神グランプリ） ---------- */
    const bz = document.getElementById("banzuke-page");
    if (bz && !bz.dataset.on) {
      bz.dataset.on = "1";
      const h0 = location.hash.slice(1).split("-");
      let k = BOARDS.some((b) => b[0] === h0[0]) ? h0[0] : "rate",
        p = P.some((q) => q[0] === h0[1]) ? h0[1] : "all";
      getData().then((x) => {
        const draw = () => {
          let body = "";
          if (k === "gp") body = `${sampleNote(x.gpS)}${gpBox(x.gp, false)}`;
          else {
            const q = k === "rate" ? "all" : p,
              rows = x[k][q] || [],
              top = rows.slice(0, 3),
              rest = rows.slice(3),
              max = rows.length ? rows[0].v : 1,
              u = UNIT[k];
            const ti = (r) => (k === "oni" ? r.ttl || ONI(r.v) : kyu(r));
            const pod = [top[1], top[0], top[2]]
              .map((r, j) =>
                r
                  ? `<div class="pd pd${r.rank > 3 ? 3 : r.rank} ${j === 1 ? "c" : ""}"><span class="pd-crown" aria-hidden="true">${r.rank === 1 ? "👑" : ""}</span>${AV(r.rank)}<b class="pd-t">${ti(r)}</b><em><i>${r.v}</i>${u}</em><div class="pd-base"><span>${r.rank}</span></div></div>`
                  : `<div class="pd empty"></div>`,
              )
              .join("");
            body = `${k === "rate" ? "" : tabs(p, "p")}${sampleNote(x[k + "S"])}<p class="bz-what">${VNAME[k][q]}</p>
          <div class="bz-pod">${pod}</div>
          ${rest.length ? `<div class="bz-paper"><div class="bz-head"><span>順位</span><span>${k === "oni" ? "鬼の称号" : "級"}</span><span>${k === "oni" ? "連勝" : "レート"}</span></div><ol class="bz-list">${rest.map((r) => `<li class="${r.rank <= 10 ? "san" : r.rank <= 20 ? "mae" : "ju"}"><b>${r.rank}</b><span class="bz-ti">${ti(r)}</span><span class="bz-bar"><i style="width:${Math.max(4, (r.v / max) * 100)}%"></i><em>${r.v}${u}</em></span></li>`).join("")}</ol></div>` : ""}
          ${!rows.length ? `<p class="rk-empty">この期間のランキングは、まだありません。</p>` : ""}`;
          }
          bz.innerHTML = `${tabs(k, "k", BOARDS)}${body}${upLine(x)}`;
          bz.querySelectorAll("[data-k]").forEach(
            (b) =>
              (b.onclick = () => {
                k = b.dataset.k;
                history.replaceState(null, "", "#" + k + (k === "oni" ? "-" + p : ""));
                draw();
              }),
          );
          bz.querySelectorAll("[data-p]").forEach(
            (b) =>
              (b.onclick = () => {
                p = b.dataset.p;
                history.replaceState(null, "", "#" + k + "-" + p);
                draw();
              }),
          );
          if (window.watchReveal) watchReveal(bz);
        };
        draw();
      });
    }

    /* ---------- 殿堂のページ ---------- */
    const hl = document.getElementById("hall-page");
    if (hl && !hl.dataset.on) {
      hl.dataset.on = "1";
      let p = (location.hash.match(/week|month|all/) || ["all"])[0],
        kf = "";
      getData().then((x) => {
        const draw = () => {
          const all = x.hall[p] || [],
            kinds = [...new Set(all.map((v) => kindName(v.kind)))],
            list = kf ? all.filter((v) => kindName(v.kind) === kf) : all;
          hl.innerHTML = `${tabs(p, "p")}${sampleNote(x.hallS)}
          <div class="hl-filter" role="group" aria-label="お題の種類でしぼる"><button type="button" data-k="" aria-pressed="${!kf}">すべて</button>${kinds.map((k) => `<button type="button" data-k="${esc(k)}" aria-pressed="${kf === k}">${esc(k)}</button>`).join("")}</div>
          ${
            list.length
              ? `<ol class="hl-top">${list
                  .slice(0, 3)
                  .map((v, i) => hallCard(v, i, true))
                  .join("")}</ol><ol class="hl-grid">${list
                  .slice(3)
                  .map((v, i) => hallCard(v, i + 3))
                  .join("")}</ol>`
              : `<p class="rk-empty">この期間の殿堂入りは、まだありません。</p>`
          }
          ${upLine(x)}`;
          hl.querySelectorAll("[data-p]").forEach(
            (b) =>
              (b.onclick = () => {
                p = b.dataset.p;
                kf = "";
                history.replaceState(null, "", "#" + p);
                draw();
              }),
          );
          hl.querySelectorAll("[data-k]").forEach(
            (b) =>
              (b.onclick = () => {
                kf = b.dataset.k;
                draw();
              }),
          );
        };
        draw();
      });
    }
  };
  owRankMount();
})();
