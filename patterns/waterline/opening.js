// Optional runtime. One local clock per surface. No autoplay on repeat visits
// within a document, no scroll handlers and no alteration to the brand mark.
(() => {
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = x => Math.max(0, Math.min(1, x));
  const smooth = x => { const t = clamp(x); return t * t * t * (10 + t * (-15 + 6 * t)); };
  for (const panel of document.querySelectorAll("[data-ww-tide]")) {
    const button = panel.querySelector("[data-play-tide]");
    const drawing = panel.querySelector(".ww-waterline__current");
    const crest = drawing.querySelector("[data-crest]");
    const closing = panel.dataset.tideEnding === "current";
    const time = closing ? 5200 : 3800;
    const paths = Array.from(drawing.querySelectorAll("[data-tide]"), path => {
      const wipe = path.hasAttribute("data-wipe");
      const tail = wipe ? "V-470H-40Z" : path.classList.contains("ww-waterline__hair") ? "" : "V980H-40Z";
      const desktop = path.dataset.tide.split(" ").map(Number);
      const portrait = desktop.slice();
      portrait[2] = 355 + desktop[2]*.55;
      portrait[3] = 300 + desktop[3]*.62;
      portrait[5] = 293 + desktop[5]*.64;
      return { path, wipe, tail, desktop, portrait };
    });
    let start = 0, elapsed = 0, tick = 0;
    function draw(ms) {
      // A small proof can close the aperture, retaining the same first pose.
      const p = closing ? (ms <= 3050 ? Math.min(.71,ms/3800) : .71*(1-clamp((ms-3050)/2150))) : clamp(ms / time);
      const small = panel.clientWidth <= 768;
      if (crest) crest.setAttribute("opacity", (1 - smooth((p - .419) / .101)).toFixed(3));
      for (const [i, {path, wipe, tail, desktop, portrait}] of paths.entries()) {
        const coords = small ? portrait : desktop;
        // Stagger the control points, letting the high edge move before the foot.
        const shift = wipe ? .055 : .017 * ((i - 4) % 10);
        const values = [];
        for (let j = 0; j < 6; j++) {
          const phase = .038 * (2 - Math.floor(j / 2));
          const lift = smooth((p - shift - phase) / (wipe ? .56 : .51));
          const settle = smooth((p - .5 - shift * .62 - phase) / .32);
          values.push(+(coords[j] + (coords[j+6]-coords[j])*lift + (coords[j+12]-coords[j+6])*settle).toFixed(2));
        }
        const liftOff = wipe ? smooth((p - .23) / .43) : 0;
        const origin = (-40 + liftOff * 310).toFixed(2) + " " + (947 - liftOff * 1080).toFixed(2);
        path.setAttribute("d", "M" + origin + "C" + values.join(" ") + tail);
      }
    }
    function state(s) {
      panel.dataset.wwTide = s;
      if (!button) return;
      button.hidden = media.matches;
      const zh = panel.matches(":lang(zh)");
      const labels = zh ? ["暫停開場","繼續開場","重播開場"] : ["Pause opening","Resume opening","Replay opening"];
      button.querySelector("span").textContent = labels[["playing","paused","still"].indexOf(s)];
    }
    function end() {
      cancelAnimationFrame(tick);
      elapsed = time;
      draw(time);
      state("still");
    }
    function frame(now) {
      elapsed = Math.min(now - start, time);
      if (elapsed >= time || media.matches || panel.closest("[hidden]")) return end();
      draw(elapsed);
      tick = requestAnimationFrame(frame);
    }
    function play() {
      if (media.matches) return end();
      cancelAnimationFrame(tick);
      if (elapsed >= time) elapsed = 0;
      draw(elapsed);
      state("playing");
      start = performance.now() - elapsed;
      tick = requestAnimationFrame(frame);
    }
    function pause() {
      cancelAnimationFrame(tick);
      state("paused");
    }
    button?.addEventListener("click", () => panel.dataset.wwTide === "playing" ? pause() : play());
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && panel.dataset.wwTide === "playing") end();
    });
    media.addEventListener("change", end);
    if (closing) addEventListener("resize", () => { if (panel.dataset.wwTide !== "playing") draw(elapsed); });
    if (media.matches || (location.hash && location.hash !== "#home") || panel.closest("[hidden]")) end();
    else play();
  }
})();
