/* 格闘のとどめの演出・ドキドキ演出の動画（01-01）
   ・[data-autov] の動画は、画面に見えている間だけ流す（見えるまで読みこまない）
   ・とどめは1人終わったら次の人へ。キャラを押すとその人を流す */
(() => {
  if (window.__owWaza) return; window.__owWaza = true;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const play = v => { const p = v.play(); if (p) p.catch(() => {}); };
  const io = new IntersectionObserver(es => es.forEach(e => { const v = e.target; v._see = e.isIntersecting; if (e.isIntersecting && !calm) play(v); else v.pause(); }), {threshold: .35});
  function mount(){
    document.querySelectorAll("video[data-autov]:not([data-w])").forEach(v => { v.dataset.w = 1; v.muted = true; io.observe(v); if (calm) v.controls = true; });
    document.querySelectorAll(".wz:not([data-w])").forEach(w => { w.dataset.w = 1;
      const v = w.querySelector(".wz-v"), cap = w.querySelector(".wz-cap"), B = [...w.querySelectorAll("[data-waza]")];
      const show = (b, go) => { B.forEach(x => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); });
        cap.querySelector("b").textContent = b.querySelector("b").textContent; cap.querySelector("span").textContent = b.dataset.t; w.style.setProperty("--wc", b.style.getPropertyValue("--wc"));
        v.poster = `assets/img/dot/p_${b.dataset.waza}.webp`; v.src = `assets/vid/fin_${b.dataset.waza}.mp4`; if (go) play(v); };
      B.forEach(b => b.addEventListener("click", () => { show(b, true); window.owTrack && owTrack("waza_play", {label: b.dataset.waza}); }));
      v.addEventListener("ended", () => setTimeout(() => { if (v._see && v.ended) show(B[(B.findIndex(b => b.classList.contains("on")) + 1) % B.length], true); }, 500));
    });
  }
  mount(); addEventListener("ow:page", mount);
})();
