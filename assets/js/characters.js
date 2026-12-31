/* =========================================================
   キャラクターのページ（characters.html だけで使う）
   ・CHARACTERS：3人のデータ（ゲームのプロフィールと同じ）
   ・CharaParts：HTML の部品。tools/shell.js も使い、はじめに見える分を HTML に書きこんでおく（検索に出るように）
   ========================================================= */
window.CHARACTERS = [
  {
    id: "kineko",
    tab: "気猫",
    name: "日向気猫",
    ruby: "ひなた きねこ",
    en: "KINEKO HINATA",
    role: "司会・盛り上げ担当",
    copy: "笑いの日本一、目指すでー！",
    colors: ["#f4b400", "#ff6a3d"],
    profile: [
      ["年齢", "15歳"],
      ["性格", "明るく元気なムードメーカー"],
      ["得意なお笑い", "一発ギャグ・司会のフリ"],
      ["趣味", "カラオケ・マイク集め"],
      ["苦手なもの", "シーンとした空気"],
    ],
  },
  {
    id: "aoi",
    tab: "葵",
    name: "水野葵",
    ruby: "みずの あおい",
    en: "AOI MIZUNO",
    role: "クールなツッコミ担当",
    copy: "ツッコミは、うちに任しとき。",
    colors: ["#2f7fe0", "#16b3c8"],
    profile: [
      ["年齢", "16歳"],
      ["性格", "クールだけど涙もろい"],
      ["得意なお笑い", "ツッコミ・しゃべくり漫才"],
      ["趣味", "昔の漫才の映像を見る"],
      ["苦手なもの", "早起き"],
    ],
  },
  {
    id: "momoe",
    tab: "百萌",
    name: "桜川百萌",
    ruby: "さくらがわ ももえ",
    en: "MOMOE SAKURAGAWA",
    role: "天然ボケ担当",
    copy: "ほな、みんなで行こか〜",
    colors: ["#e8558f", "#ff9ec4"],
    profile: [
      ["年齢", "17歳"],
      ["性格", "おっとり天然のほめ上手"],
      ["得意なお笑い", "天然ボケ・一発ギャグ"],
      ["趣味", "和菓子作り・お昼寝"],
      ["苦手なもの", "急かされること"],
    ],
  },
];

window.CharaParts = (() => {
  const picture = (c, n) => `assets/img/ch_${c.id}_${n + 1}.webp`;
  const speaker =
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.5a5 5 0 010 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M18.5 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  return {
    picture,
    /* 上の顔のタブ */
    tabs: () =>
      CHARACTERS.map(
        (c, i) =>
          `<button class="cs-tab" type="button" role="tab" id="tab-${c.id}" aria-controls="cs-info" aria-selected="${i === 0}" style="--tc:${c.colors[0]}" data-i="${i}"><img src="assets/img/face_${c.id}.webp" alt="" width="220" height="220"><span>${c.tab}</span></button>`,
      ).join(""),
    /* 1人分の紹介 */
    info: (i) => {
      const c = CHARACTERS[i];
      const letters = [...c.name].map((ch, n) => `<span style="animation-delay:${n * 0.06}s">${ch}</span>`);
      const last = c.profile.length - 1;
      const rows = c.profile.map(
        ([title, text], n) =>
          `<div${n === last ? ' class="wide"' : ""}><dt>${title}</dt><dd>${text}</dd></div>`,
      );
      return `<p class="cs-count"><b>0${i + 1}</b> / 0${CHARACTERS.length}</p>
        <span class="cs-grp">OWARAI SISTERS</span>
        <span class="cs-ruby">${c.ruby}</span>
        <h2 class="cs-name">${letters.join("")}</h2>
        <span class="cs-enname">${c.en}</span>
        <span class="cs-role">${c.role}</span>
        <div class="cs-voice"><p class="cs-quote">「${c.copy}」</p><button type="button" class="cs-vo" aria-label="${c.name}の声を聞く"><i class="vo-ic" aria-hidden="true">${speaker}</i><span>ボイス</span></button></div>
        <dl class="cs-stat">${rows.join("")}</dl>`;
    },
    /* 下の一覧のカード */
    cards: () =>
      CHARACTERS.map(
        (c, i) =>
          `<a class="cs-card rv d${i}" href="#${c.id}" style="--cc:${c.colors[0]}"><img src="${picture(c, 0)}" alt="${c.name}" loading="lazy"><span><small>${c.role}</small><b>${c.name}</b></span></a>`,
      ).join(""),
  };
})();

/* ページの動き。ほかのページから移ってきたときも、site.js がもう一度呼ぶ */
window.owCharaMount = () => {
  const area = document.querySelector("#cs");
  if (!area || area.dataset.ready) return;
  area.dataset.ready = "1";

  const { picture, tabs, info } = CharaParts;
  const $ = (s) => area.querySelector(s);
  const tabBox = $(".cs-tabs");
  const frame = $(".cs-frame");
  const thumbs = $(".cs-thumbs");
  const infoBox = $(".cs-info");
  const VOICES = ["intro", "high1", "win", "pass1"]; /* 押すたびに、順番にちがうセリフを流す */
  let current = -1;
  let pictureNo = 0;
  let voiceNo = 0;
  let voice = null;

  const setPicture = (src) => {
    const old = frame.querySelector("img:not(.out)");
    if (old?.getAttribute("src") === src) return; /* はじめの1枚は HTML に書いてある */
    const img = new Image();
    img.src = src;
    img.alt = CHARACTERS[current].name;
    img.decoding = "async";
    img.className = "in";
    frame.append(img);
    if (!old) return;
    old.classList.add("out");
    setTimeout(() => old.remove(), 500);
  };

  const show = (next, writeHash = true) => {
    const i = (next + CHARACTERS.length) % CHARACTERS.length;
    if (i === current) return;
    const c = CHARACTERS[i];
    current = i;
    pictureNo = 0;
    voiceNo = 0;
    voice?.pause();
    area.style.setProperty("--c1", c.colors[0]);
    area.style.setProperty("--c2", c.colors[1]);
    $(".cs-en").textContent = c.en;
    tabBox.querySelectorAll(".cs-tab").forEach((t) => t.setAttribute("aria-selected", +t.dataset.i === i));
    infoBox.setAttribute("aria-labelledby", "tab-" + c.id);
    setPicture(picture(c, 0));
    thumbs.innerHTML = [0, 1, 2]
      .map(
        (n) =>
          `<button class="cs-th" type="button" aria-pressed="${n === 0}" aria-label="絵 ${n + 1}" data-n="${n}"><img src="${picture(c, n)}" alt="" loading="lazy"></button>`,
      )
      .join("");
    /* クラスを付け直して、出てくる動きをもう一度見せる */
    infoBox.classList.remove("cs-fx");
    void infoBox.offsetWidth;
    infoBox.innerHTML = info(i);
    infoBox.classList.add("cs-fx");
    if (writeHash) history.replaceState(null, "", "#" + c.id);
  };

  infoBox.addEventListener("click", (e) => {
    const button = e.target.closest(".cs-vo");
    if (!button) return;
    voice?.pause();
    voice = new Audio(`assets/vo/${CHARACTERS[current].id}_${VOICES[voiceNo++ % VOICES.length]}.mp3`);
    voice.volume = 0.9;
    button.classList.add("on");
    voice.onended = voice.onpause = () => button.classList.remove("on");
    voice.play().catch(() => button.classList.remove("on"));
  });

  tabBox.innerHTML = tabs();
  tabBox.addEventListener("click", (e) => {
    const tab = e.target.closest(".cs-tab");
    if (tab) show(+tab.dataset.i);
  });
  tabBox.addEventListener("keydown", (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    show(current + step);
    tabBox.querySelector('[aria-selected="true"]').focus();
  });

  thumbs.addEventListener("click", (e) => {
    const thumb = e.target.closest(".cs-th");
    if (!thumb || +thumb.dataset.n === pictureNo) return;
    pictureNo = +thumb.dataset.n;
    thumbs.querySelectorAll(".cs-th").forEach((t) => t.setAttribute("aria-pressed", t === thumb));
    setPicture(picture(CHARACTERS[current], pictureNo));
  });
  $(".cs-nav .prev").addEventListener("click", () => show(current - 1));
  $(".cs-nav .next").addEventListener("click", () => show(current + 1));

  /* 絵を左右にスワイプしても、となりのキャラクターへ */
  let startX = null;
  frame.parentElement.addEventListener("pointerdown", (e) => {
    if (!e.target.closest("button")) startX = e.clientX;
  });
  addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const move = e.clientX - startX;
    startX = null;
    if (Math.abs(move) > 50) show(current + (move < 0 ? 1 : -1));
  });

  /* アドレスの # で、はじめに見せるキャラクターを選べる（characters.html#aoi など） */
  const fromHash = () => {
    if (!area.isConnected) return;
    const i = CHARACTERS.findIndex((c) => c.id === location.hash.slice(1));
    show(Math.max(0, i), false);
    if (i >= 0 && scrollY > 200) scrollTo({ top: 0, behavior: "smooth" });
  };
  addEventListener("hashchange", fromHash);
  fromHash();
};
if (typeof document !== "undefined") owCharaMount();
