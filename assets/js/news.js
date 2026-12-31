/* =========================================================
   お知らせの一覧（news.html だけで使う）：種類でしぼりこむ
   お知らせの中身は news-data.js
   ========================================================= */
window.owNewsMount = () => {
  const buttons = document.querySelector(".nf");
  const list = document.getElementById("nl");
  if (!buttons || buttons.dataset.ready) return;
  buttons.dataset.ready = "1";

  const kinds = [
    ["all", "すべて"],
    ...Object.entries(NEWS_TAG).filter(([kind]) => NEWS.some((n) => n.tag === kind)),
  ];
  let current = new URLSearchParams(location.search).get("tag") || "all";

  const draw = () => {
    buttons.innerHTML = kinds
      .map(
        ([kind, name]) =>
          `<button type="button" data-k="${kind}" aria-pressed="${kind === current}">${name}</button>`,
      )
      .join("");
    const items = NEWS.filter((n) => current === "all" || n.tag === current);
    list.innerHTML = items.length
      ? items.map(newsItemHTML).join("")
      : '<p class="news-empty">お知らせはまだありません。</p>';
    watchReveal(list);
  };
  buttons.addEventListener("click", (e) => {
    const button = e.target.closest("button");
    if (!button) return;
    current = button.dataset.k;
    history.replaceState(null, "", current === "all" ? "news.html" : "?tag=" + current);
    draw();
  });
  draw();
};
owNewsMount();
