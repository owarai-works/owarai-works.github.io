/* =========================================================
   格闘バトルの映像・必殺技・ドキドキ演出の動画
   ・[data-autov] の動画は、画面に見えている間だけ流す（見えるまで読みこまない）
   ・必殺技：技（とどめ・爆笑の一撃・お題チェンジ・お茶でひと息）×8人。1人終わったら次の人へ
   ・ドキドキ：「まとめて」か、1種類を選んで流す（assets/vid/dk/）
   ========================================================= */
(() => {
  if (window.__owWaza) return;
  window.__owWaza = true;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T = {
    s1: {
      kineko: "扇子で、するどくツッコミ！",
      aoi: "冷たい目で、手刀一閃！",
      momoe: "花びらの投げキッス！",
      kuroda: "指パッチンで金だらい！",
      shion: "フランスパンで一発！",
      hori: "特大の手でツッコミ！",
      nozomu: "メガネの光線！",
      nozomi: "全力の飛びげり！",
    },
    s2: {
      kineko: "扇子でお題を吹き飛ばす！",
      aoi: "大波でお題を流す！",
      momoe: "桜ふぶきで入れかえ！",
      kuroda: "布をかけて手品！",
      shion: "フランスパンで打ち飛ばす！",
      hori: "ちゃぶ台返し！",
      nozomu: "数式で計算し直し！",
      nozomi: "バイクで新しいお題を配達！",
    },
    s3: {
      kineko: "一気飲みで飛びはねる！",
      aoi: "正座で、静かに一服。",
      momoe: "お花見で、お茶とだんご♪",
      kuroda: "手品でお茶がわく！",
      shion: "カフェ風に、お茶とパン。",
      hori: "特大の湯のみで豪快に！",
      nozomu: "本を読みながら一杯。",
      nozomi: "水筒で一気飲み！",
    },
  };
  const play = (v) => {
    const p = v.play();
    if (p) p.catch(() => {});
  };
  const pick = (B, b) =>
    B.forEach((x) => {
      const on = x === b;
      x.classList.toggle("on", on);
      x.setAttribute("aria-pressed", on);
    });
  const track = (n, l) => window.owTrack && owTrack(n, { label: l });
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        const v = e.target;
        v._see = e.isIntersecting;
        if (e.isIntersecting && !calm) play(v);
        else v.pause();
      }),
    { threshold: 0.35 },
  );
  function mount() {
    document.querySelectorAll("video[data-autov]:not([data-w])").forEach((v) => {
      v.dataset.w = 1;
      v.muted = true;
      io.observe(v);
      if (calm) v.controls = true;
    });
    document.querySelectorAll(".wz:not([data-w])").forEach((w) => {
      w.dataset.w = 1;
      const v = w.querySelector(".wz-v"),
        cap = w.querySelector(".wz-cap"),
        B = [...w.querySelectorAll("[data-waza]")],
        M = [...w.parentElement.querySelectorAll(".wz-tabs [data-m]")];
      let m = "fin",
        tm = 0;
      const cur = () => B.find((b) => b.classList.contains("on"));
      const show = (b, go) => {
        clearTimeout(tm);
        pick(B, b);
        const k = b.dataset.waza;
        cap.querySelector("b").textContent = b.querySelector("b").textContent;
        cap.querySelector("span").textContent = m === "fin" ? b.dataset.t : T[m][k];
        w.style.setProperty("--wc", b.style.getPropertyValue("--wc"));
        v.poster = `assets/img/dot/p_${k}.webp`;
        v.src = `assets/vid/${m}_${k}.mp4`;
        if (go) play(v);
      };
      M.forEach((x) =>
        x.addEventListener("click", () => {
          m = x.dataset.m;
          pick(M, x);
          show(cur(), true);
          track("waza_play", m);
        }),
      );
      B.forEach((b) =>
        b.addEventListener("click", () => {
          show(b, true);
          track("waza_play", m + "_" + b.dataset.waza);
        }),
      );
      v.addEventListener("ended", () => {
        tm = setTimeout(() => {
          if (v._see && v.ended) show(B[(B.indexOf(cur()) + 1) % B.length], true);
        }, 500);
      });
    });
    document.querySelectorAll(".fl:not([data-w])").forEach((w) => {
      w.dataset.w = 1;
      const v = w.querySelector("video"),
        B = [...w.querySelectorAll("[data-at]")];
      B.forEach((b) =>
        b.addEventListener("click", () => {
          const go = () => {
            v.currentTime = +b.dataset.at + 0.02;
            play(v);
          };
          if (v.readyState) go();
          else {
            v.addEventListener("loadedmetadata", go, { once: true });
            v.load();
          }
          track("battle_step", b.dataset.at);
        }),
      );
      v.addEventListener("timeupdate", () => {
        const b = B.filter((b) => +b.dataset.at <= v.currentTime).pop();
        if (b && !b.classList.contains("on")) B.forEach((x) => x.classList.toggle("on", x === b));
      });
    });
    document.querySelectorAll(".dk:not([data-w])").forEach((w) => {
      w.dataset.w = 1;
      for (const [g, c] of [
        ["pt", "dkpt"],
        ["hall", "dkhl"],
      ]) {
        const v = w.querySelector(`.dk-ph.${c} video`),
          B = [...w.querySelectorAll(`.dk-g.${c} [data-dk]`)];
        B.forEach((b) =>
          b.addEventListener("click", () => {
            pick(B, b);
            v.src = b.dataset.dk ? `assets/vid/dk/${b.dataset.dk}.mp4` : `assets/vid/doki_${g}.mp4`;
            play(v);
            track("doki_play", b.dataset.dk || g);
            if (v._see === false) v.closest("figure").scrollIntoView({ block: "center", behavior: "smooth" });
          }),
        );
      }
    });
  }
  mount();
  addEventListener("ow:page", mount);
})();
