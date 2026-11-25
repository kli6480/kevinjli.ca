// Shared content and behaviour for the three editorial mockups.
window.Mock = (() => {
  const ART = [
    { src: "assets/art/apples.webp", no: "01",        short: "Woman with tomatoes",    alt: "Painting of a woman lying back on checked fabric with a tomato balanced on her forehead.",
      desc: "Digital, 2025." },
    { src: "assets/art/portrait-hand.webp", no: "02", short: "Portrait, chin on hand", alt: "Portrait of a young woman with a blunt fringe resting her chin on her hand, wearing a blue patterned jacket." },
    { src: "assets/art/seascape.webp", no: "03",      short: "Low Tide",               alt: "Low Tide: a pink and violet seascape at sunset, with five small figures standing in the shallows.",
      desc: "Digital, 2026. Printed at 28 × 43 cm for the silent auction at the International Congress on Academic Medicine." },
    { src: "assets/art/flowerpot.webp", no: "04",     short: "Silent Blooms, Silent Struggles", alt: "Silent Blooms, Silent Struggles: a person whose head is a cracked terracotta flowerpot, with flowers, leaves, nerve cells and two small brains growing out of it, against a dark tangle of branches.",
      desc: "Mixed media, 2024.", credit: "Cover art, Academic Medicine, August 2025" },
    { src: "assets/art/oil-portrait.webp", no: "05",  short: "Untitled",               alt: "Oil portrait of a young person with curly red hair, a pink scarf and a white shirt, against a green ground.",
      desc: "Oil on panel, 30 × 41 cm, 2024." },
  ];
  const FOOD = [
    { src: "assets/food/apple-rose.webp",   short: "Apple rose tart",   alt: "Tart of thinly sliced red-skinned apples arranged into one large rose, on a white plate in low sun.", desc: "Just because. April 2024." },
    { src: "assets/food/black-forest.webp", short: "Black Forest cake", alt: "Chocolate layer cake topped with cream rosettes and cherries, one slice cut.", desc: "For my father's birthday. March 2024." },
    { src: "assets/food/fig-tart.webp",     short: "Fig and frangipane tart", alt: "Round frangipane tart on a white plate, covered in halved figs on mascarpone.", desc: "With mascarpone. Stress baking, September 2025." },
    { src: "assets/food/salmon.webp",       short: "Salmon crudo",      alt: "Salmon crudo with herbs, a green cilantro coconut sauce and chili oil.", desc: "With cilantro coconut sauce and chili oil. Birthday dinner, February 2025." },
    { src: "assets/food/table.webp",        short: "A table for friends", alt: "A birthday dinner from above: spaghetti alle vongole in a red pot, a fennel and blood-orange salad, melon wrapped in prosciutto with basil and balsamic, figs wrapped in prosciutto, clementines and candles.",
      desc: "Spaghetti alle vongole, fennel and citrus salad, and melon wrapped in prosciutto with basil and balsamic. Birthday dinner, February 2024." },
  ];

  function view(src, alt, caption = "") {
    const d = document.getElementById("view"); if (!d || !d.showModal) return;
    let img = d.querySelector("img"); if (!img) { img = document.createElement("img"); d.prepend(img); }
    img.src = src; img.alt = alt; img.classList.toggle("dish", /\/assets\/food\//.test(src));
    const c = d.querySelector(".cap"); if (c) c.textContent = caption;
    d.setAttribute("aria-label", caption ? `Enlarged: ${caption}` : "Enlarged image"); d.showModal();
  }
  document.addEventListener("click", e => { const d = document.getElementById("view"); if (d && e.target === d) d.close(); });

  // every painting and food photo has 480px and 960px copies beside it (name-480, -640 and -960.webp);
  // the grid and the cards load those, and only the enlarged view loads the full original
  const SIZED = /\/assets\/(art|food)\/(?!academic-medicine)[^/]+\.webp$/;
  const at = (src, w) => SIZED.test(src) ? src.replace(/\.webp$/, `-${w}.webp`) : src;
  const srcset = src => SIZED.test(src) ? ` srcset="${at(src, 480)} 480w, ${at(src, 640)} 640w, ${at(src, 960)} 960w"` : "";

  function works(id, items, caption, cls = "ph", sizes = "(max-width:900px) 46vw, 28vw") {
    const ul = document.getElementById(id); if (!ul) return;
    items.forEach((it, i) => {
      const li = document.createElement("li");
      li.innerHTML = `<figure><button type="button" class="zoom" aria-label="${it.no ? `No. ${it.no}, ` : ""}${it.short}. Enlarge" style="all:unset;cursor:zoom-in;display:block;width:100%">
        <div class="${cls}"><img src="${at(it.src, 480)}"${srcset(it.src)} sizes="${sizes}" alt="${it.alt}" loading="lazy" decoding="async"></div></button><figcaption>${caption(it, i)}</figcaption></figure>`;
      li.querySelector("button").addEventListener("click", () => view(it.src, it.alt, it.no ? `No. ${it.no} · ${it.short}` : it.short));
      ul.appendChild(li);
    });
  }

  function player() {
    const audio = document.getElementById("audio"), play = document.getElementById("play"); if (!audio || !play) return;
    const seek = document.getElementById("seek"), cur = document.getElementById("cur"), dur = document.getElementById("dur");
    let held = false;
    const t = s => isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "–:––";
    const sync = () => {
      const on = !audio.paused; play.setAttribute("aria-pressed", on); play.setAttribute("aria-label", on ? "Pause" : "Play");
      document.documentElement.classList.toggle("playing", on);
    };
    play.addEventListener("click", () => audio.paused ? audio.play() : audio.pause());
    ["play", "pause", "ended"].forEach(ev => audio.addEventListener(ev, sync));
    audio.addEventListener("loadedmetadata", () => { if (dur) dur.textContent = t(audio.duration); });
    audio.addEventListener("timeupdate", () => {
      if (cur) cur.textContent = t(audio.currentTime);
      if (seek && !held && audio.duration) seek.value = Math.round(audio.currentTime / audio.duration * 1000);
      if (seek) seek.setAttribute("aria-valuetext", `${t(audio.currentTime)} of ${t(audio.duration)}`);
    });
    if (seek) {
      seek.addEventListener("pointerdown", () => held = true); seek.addEventListener("pointerup", () => held = false);
      seek.addEventListener("input", () => { if (audio.duration) audio.currentTime = seek.value / 1000 * audio.duration; });
    }
  }

  // Pin each label to its object, using the camera projection Blender wrote next to the render.
  // from renders/bh_out/hero.json and zones.json (kevin_shots.py: Blender camera projection, % of the image)
  const SPOTS = { hero: {"easel": [5.0, 58.2], "oil": [25.87, 41.37], "hand": [18.78, 40.44], "journal": [5.22, 48.84], "seascape": [12.23, 18.24], "figtart": [54.21, 48.44], "rosetart": [47.26, 51.91], "record": [82.28, 40.23], "piano": [85.89, 22.91], "boxes": {"easel": [1.29, 57.79, 9.45, 74.97], "oil": [22.93, 41.07, 29.3, 59.06], "hand": [15.41, 40.31, 22.59, 56.07], "journal": [3.64, 48.66, 7.22, 57.27], "seascape": [7.17, 18.23, 17.93, 39.59], "figtart": [51.8, 48.2, 56.62, 51.11], "rosetart": [44.86, 51.49, 49.66, 54.22], "record": [78.38, 40.16, 85.86, 49.21], "piano": [68.54, 22.94, 99.09, 79.42]}},
    scenes: {"art": {"easel": [8.18, 65.01, 29.76, 86.15], "oil": [71.54, 45.29, 96.55, 69.98], "hand": [41.73, 44.08, 58.75, 61.65], "journal": [13.03, 53.6, 21.75, 63.13], "seascape": [21.6, 18.51, 47.43, 43.27]}, "food": {"figtart": [53.42, 41.47, 69.5, 49.28], "rosetart": [30.8, 45.21, 46.4, 53.22]}, "music": {"record": [35.76, 38.94, 56.2, 50.15], "piano": [9.85, 17.24, 92.15, 92.32]}} };
  function tags(name) {
    const spots = SPOTS[name]; if (!spots) return;
    document.querySelectorAll(".tag[data-k]").forEach(a => {
      const s = spots[a.dataset.k]; if (!s) return;
      a.style.left = s.top[0] + "%"; a.style.top = (s.top[1] - 0.6) + "%";
    });
  }

  // after jumping to a section, put keyboard focus on its first control (Music's play button) or its heading
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]'), id = a && a.getAttribute("href"); if (!id || id.length < 2) return;
    const s = document.querySelector(id); if (!s || s.tagName !== "SECTION") return;
    const h = s.querySelector("[data-land]") || s.querySelector("h2"); if (h) setTimeout(() => h.focus({ preventScroll: true }), 450);
  });

  return { ART, FOOD, works, player, tags, view, SPOTS, at };
})();
