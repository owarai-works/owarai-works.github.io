/* =========================================================
   ゲーム紹介の目次（game.html だけで使う）：いま見ている話題の札を光らせる
   ========================================================= */
window.owSubnavMount = () => {
  const list = document.querySelector(".subnav ol");
  if (!list || list.dataset.ready) return;
  list.dataset.ready = "1";

  const links = [...list.querySelectorAll("a")];
  const sections = links.map((a) => document.querySelector(a.getAttribute("href")));
  let last = -1;
  const update = () => {
    if (!list.isConnected) return;
    const line = innerHeight * 0.35; /* 画面の上から35%の線をこえた、いちばん下の話題 */
    const now = Math.max(
      0,
      sections.findLastIndex((s) => s.getBoundingClientRect().top < line),
    );
    if (now === last) return;
    last = now;
    links.forEach((a, i) => a.classList.toggle("on", i === now));
    /* 札がはみ出しているとき（スマホ）は、光った札を左から24pxの所まで動かす */
    if (list.scrollWidth <= list.clientWidth + 2) return;
    const x = links[now].getBoundingClientRect().left - list.getBoundingClientRect().left;
    list.scrollTo({ left: Math.max(0, x + list.scrollLeft - 24), behavior: "smooth" });
  };
  addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  update();
};
owSubnavMount();
