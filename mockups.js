// Shared content and behaviour for the three editorial mockups.
window.Mock = (() => {
  const ART = [
    { src: "assets/art/apples.webp", no: "01",        short: "Woman with tomatoes",    alt: "Painting of a woman lying back on checked fabric with a tomato balanced on her forehead." },
    { src: "assets/art/portrait-hand.webp", no: "02", short: "Portrait, chin on hand", alt: "Portrait of a young woman with a blunt fringe resting her chin on her hand, wearing a blue patterned jacket." },
    { src: "assets/art/seascape.webp", no: "03",      short: "Low Tide",               alt: "Low Tide: a pink and violet seascape at sunset, with five small figures standing in the shallows.",
      desc: "Selected as a silent auction piece at the ICAM conference, 2026." },
    { src: "assets/art/flowerpot.webp", no: "04",     short: "Flowerpot head",         alt: "Painting of a person whose head is a cracked terracotta flowerpot, with flowers, leaves, nerve cells and two small brains growing out of it, against a dark tangle of branches.",
      credit: "Cover art, Academic Medicine, August 2025" },
    { src: "assets/art/oil-portrait.webp", no: "05",  short: "Untitled",               alt: "Oil portrait of a young person with curly red hair, a pink scarf and a white shirt, against a green ground.",
      desc: "Oil on panel." },
  ];
  const FOOD = [
    { src: "assets/food/apple-rose.webp",   short: "Apple rose tart",   alt: "Tart of thinly sliced apples arranged into a rose." },
    { src: "assets/food/black-forest.webp", short: "Black Forest cake", alt: "Chocolate layer cake topped with cream rosettes and cherries, one slice cut." },
    { src: "assets/food/fig-tart.webp",     short: "Fig tart",          alt: "Round tart covered in halved figs." },
    { src: "assets/food/salmon.webp",       short: "Salmon",            alt: "Sliced salmon with herbs and a green sauce." },
    { src: "assets/food/small-plates.webp", short: "Small plates",      alt: "Long table set with trays of small plates and chopsticks." },
    { src: "assets/food/table.webp",        short: "A table for friends", alt: "A table from above with plates of food, flowers and glasses." },
  ];

  function view(src, alt, caption = "") {
    const d = document.getElementById("view"); if (!d || !d.showModal) return;
    let img = d.querySelector("img"); if (!img) { img = document.createElement("img"); d.prepend(img); }
    img.src = src; img.alt = alt;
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
  // from renders/zones_final/hero.json and zones.json (kevin_shots.py: Blender camera projection, % of the image)
  const SPOTS = { hero: {"easel": [32.42, 58.85], "oil": [18.4, 40.85], "hand": [9.81, 59.14], "journal": [8.62, 22.98], "seascape": [31.1, 23.32], "cake": [50.39, 47.21], "figtart": [53.8, 51.43], "rosetart": [56.53, 54.66], "prints": [57.97, 30.49], "record": [84.89, 39.98], "tomatoes": [31.92, 75.19], "piano": [82.48, 43.09], "envelope": [74.55, 44.89], "boxes": {"easel": [29.33, 58.59, 35.72, 72.33], "oil": [14.34, 40.67, 22.86, 59.33], "hand": [7.17, 58.86, 12.91, 72.38], "journal": [4.12, 22.98, 13.84, 43.66], "seascape": [26.67, 23.32, 35.77, 42.69], "cake": [47.28, 46.8, 53.5, 56.2], "figtart": [51.27, 51.15, 56.34, 54.32], "rosetart": [53.75, 54.12, 59.3, 57.39], "prints": [52.86, 30.48, 63.09, 42.67], "record": [79.54, 39.96, 90.27, 49.66], "piano": [66.9, 40.94, 95.32, 83.86], "envelope": [72.6, 44.79, 76.4, 49.51]}}, scenes: {"art": {"easel": [74.65, 66.9, 93.43, 85.18], "oil": [43.95, 44.21, 71.99, 74.76], "hand": [10.56, 67.24, 26.9, 85.29], "journal": [1.55, 19.34, 30.24, 47.62], "seascape": [69.89, 19.71, 97.92, 46.33]}, "food": {"cake": [30.0, 48.25, 50.64, 63.36], "figtart": [44.6, 50.09, 59.73, 56.44], "rosetart": [51.33, 59.41, 70.02, 68.35], "prints": [50.16, 20.22, 79.4, 35.85]}, "music": {"record": [46.08, 39.78, 78.41, 53.66], "piano": [6.15, 41.05, 94.29, 117.49], "envelope": [24.24, 46.66, 36.62, 53.46]}}, catalogue: {"cabinet":{"top":[20.14,13.23],"mid":[21.17,41.37]},"table":{"top":[50.54,51.79],"mid":[50.53,64.93]},"player":{"top":[82.1,46.0],"mid":[81.66,56.81]},"mint":{"top":[22.86,62.69],"mid":[23.29,75.0]},"chair":{"top":[73.56,44.89],"mid":[72.93,65.87]},"lamp":{"top":[50.56,19.29],"mid":[50.55,28.02]},"plant":{"top":[39.59,0.2],"mid":[40.0,32.58]}} };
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
