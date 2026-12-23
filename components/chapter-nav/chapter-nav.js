/* Move one list of links between the rail and a modal. No copy of
   the chapter data or permanent global page state is needed. */
(() => {
  const coarse = matchMedia("(pointer: coarse)");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const svgNS = "http://www.w3.org/2000/svg";
  function svgNode(tag, attrs) {
    const n = document.createElementNS(svgNS, tag);
    for (const [name, value] of Object.entries(attrs)) n.setAttribute(name, value);
    return n;
  }

  // The optional contour is allocated only when a comparison requests it.
  function shoreline() {
    const svg = svgNode("svg", {viewBox:"0 0 94 820", preserveAspectRatio:"none", "aria-hidden":"true"});
    svg.classList.add("ww-chapters__shore");
    const arc = a => Array.from({length:75}, (_, i) => {
      const t = i / 74;
      const x = 68 - 38 * Math.exp(-(((t - .29 - a * .12) / .16) ** 2))
        - 25 * Math.exp(-(((t - .79 + .17 * a) / .113) ** 2)) + 7 * Math.sin(14 * t + 2 * a) - 17 * a;
      return (i ? "L" : "M") + x.toFixed(1) + " " + (820 * t).toFixed(1);
    }).join("");
    svg.append(svgNode("path", {d:arc(.98) + "L97 820L97 0Z", fill:"currentColor"}));
    for (let j = 0; j < 22; ++j) {
      svg.append(svgNode("path", {d:arc(j/22), fill:"none", stroke:"currentColor",
        "stroke-width":j % 5 ? .85 : 1.4, opacity:(.22 + j * .018).toFixed(2)}));
    }
    return svg;
  }

  function chapters(root) {
    const find = s => root.querySelector(".ww-chapters__" + s);
    const rail = find("rail"), row = find("row"), nav = find("links"), open = find("trigger");
    const box = find("sheet"), page = find("drawer"), slot = find("slot"), close = find("close");
    if (!rail || !row || !nav || !open || !box?.showModal || !page || !slot || !close || root.dataset.mode) return;
    const links = Array.from(nav.querySelectorAll("a[href]"));
    if (!links.length) return;
    const first = links[0].hasAttribute("data-ww-surface") ? 0 : 1;
    const settings = root.dataset;
    settings.wwCut ||= "n2";
    settings.wwTempo ||= "t2";
    settings.wwLocator ||= "h1";
    settings.wwEmblem ||= "k2";
    let stroke;
    links.forEach((a,i) => {
      a.draggable = false;
      const no = document.createElement("span");
      no.className = "ww-chapters__number";
      no.setAttribute("aria-hidden", "true");
      no.textContent = String(first + i).padStart(2,"0");
      const here = document.createElement("span");
      here.className = "ww-chapters__here";
      here.setAttribute("aria-hidden","true");
      here.textContent = nav.dataset.wwHere || "Here";
      const arrow = svgNode("svg", {viewBox:"0 0 24 24", width:20, height:20, fill:"none",
        stroke:"currentColor", "stroke-width":1.5, "stroke-linejoin":"round", "aria-hidden":"true"});
      arrow.append(svgNode("path", {d:"M14 4.75L21.125 12L14 19.25M18.25 12L2.75 12"}));
      const label = document.createElement("span");
      label.className = "ww-chapters__label";
      while (a.firstChild) label.append(a.firstChild);
      a.append(no,label,here,arrow);
    });

    const fit = x => Math.max(0,Math.min(1,x));
    const still = () => reduce.matches || !!root.closest("[data-paused]") || document.hidden;
    let loop = 0, phase = 0, finish = null, tracks = [], hold = null, block = false;
    let lastPull = -Infinity, target = null, pending = null;
    function clearMotion() {
      cancelAnimationFrame(loop);
      loop = 0;
      finish = null;
      for (const {animation} of tracks) animation.cancel();
      tracks = [];
    }
    function track(n, keys, begin=0, end=1) {
      if (!n.animate) return;
      const animation = n.animate(keys, {duration:1000,easing:style.getPropertyValue("--ww-motion-sheet").trim()||"cubic-bezier(.21,.66,.24,1)",fill:"both"});
      animation.pause();
      tracks.push({animation,begin,end});
    }
    // Animate the entire page as a unit. Read the attributes again on
    // each opening so a specimen can switch treatments in place.
    const cut = () => root.dataset.wwCut;
    const style = getComputedStyle(root);
    const ms = (name,fallback) => {
      const value = style.getPropertyValue("--ww-motion-duration-"+name).trim();
      return value.endsWith("ms") ? parseFloat(value) : value.endsWith("s") ? 1000*parseFloat(value) : fallback;
    };
    function pace(kind,original) {
      if (!cut()) return original;
      const times = {t1:[220,165,130], t2:[ms("sheet-in",310),ms("sheet-out",215),ms("sheet-go",155)], t3:[130,105,90], t4:[0,0,0]};
      return (times[root.dataset.wwTempo] || times.t2)[kind];
    }
    function prepare() {
      if (cut()) {
        const fade = root.dataset.wwTempo==="t3";
        const origin = cut()==="n2" ? "translateX(16px)" : cut()==="n3" ? "translateY(-20px)" : "translateX(100%)";
        track(box,[{backgroundColor:"transparent"},{backgroundColor:getComputedStyle(box).backgroundColor}]);
        track(page,[{opacity:fade||["n2","n3"].includes(cut())?0:1,transform:fade?"none":origin},
                    {opacity:1,transform:"none"}]);
        return;
      }
      if (!stroke) {
        stroke = shoreline();
        page.prepend(stroke);
      }
      track(box, [{backgroundColor:"transparent"}, {backgroundColor:getComputedStyle(box).backgroundColor}],0,.91);
      track(page, [{transform:"translateX(124%)"}, {transform:"translateX(0%)"}],0,.89);
      track(stroke, [{transform:"scaleX(.36)"}, {transform:"scaleX(1.17)",offset:.49}, {transform:"scaleX(1)"}]);
      links.forEach((n,i) => {
        const start = .09 + Math.min(i,7) * .037;
        track(n, [{opacity:.03,transform:"translateX(36px)"}, {opacity:1,transform:"none"}],start,start+.62);
      });
    }
    function draw(value) {
      phase = fit(value);
      for (const {animation,begin,end} of tracks) animation.currentTime = fit((phase-begin)/(end-begin)) * 1000;
    }
    function slide(to, duration, done) {
      cancelAnimationFrame(loop);
      const start = phase, now = performance.now(), ms = Math.abs(to - start) * duration;
      box.dataset.phase = to ? "opening" : "closing";
      const complete = () => {
        cancelAnimationFrame(loop);
        loop = 0;
        finish = null;
        draw(to);
        box.dataset.phase = to ? "open" : "closed";
        done?.();
      };
      finish = complete;
      if (still() || !tracks.length || ms < 3) return complete();
      function frame(t) {
        const p = fit((t - now) / ms);
        if (p >= 1) return complete();
        draw(start + (to - start) * p);
        loop = requestAnimationFrame(frame);
      }
      loop = requestAnimationFrame(frame);
    }
    function resolve(a) {
      if (!a?.hash || !a.getAttribute("href").startsWith("#")) return null;
      try { return document.getElementById(decodeURIComponent(a.hash.slice(1))); }
      catch { return null; }
    }
    function navigate(a, drawer) {
      const section = resolve(a);
      if (!section) return;
      const detail = {link:a, target:section, drawer};
      if (!root.dispatchEvent(new CustomEvent("ww:navigate", {bubbles:true,cancelable:true,detail}))) return;
      for (const link of links) {
        if (link === a) link.setAttribute("aria-current","location");
        else link.removeAttribute("aria-current");
      }
      if (!section.hasAttribute("tabindex")) section.tabIndex = -1;
      section.focus({preventScroll:true});
      const offset = ["fixed","sticky"].includes(getComputedStyle(root).position) ? root.offsetHeight : 0;
      const top = window.scrollY + section.getBoundingClientRect().top - offset;
      window.scrollTo({top:Math.max(0,top),behavior:still() || drawer ? "instant" : "smooth"});
    }
    const focus = n => n?.focus({preventScroll:true});
    function clean() {
      clearMotion();
      hold = null;
      block = false;
      const a = target;
      target = null;
      if (box.open) box.close();
      if (nav.parentElement !== row) row.append(nav);
      open.setAttribute("aria-expanded","false");
      box.dataset.phase = "closed";
      if (a) navigate(a,true);
      else focus(open.hidden ? nav.querySelector("[aria-current]:not([data-ww-surface])") || nav.querySelector("a:not([data-ww-surface])") : open);
    }
    function shut(a=null) {
      if (!box.open) return;
      target = a;
      slide(0, pace(a ? 2 : 1, a ? 235 : 315), clean);
    }
    function show() {
      if (box.open || open.hidden || !root.isConnected) return;
      target = null;
      hold = null;
      block = false;
      if (first === 0 && !nav.querySelector("[aria-current]")) links[0].setAttribute("aria-current","location");
      slot.append(nav);
      open.setAttribute("aria-expanded","true");
      box.showModal();
      focus(close);
      slot.scrollTop = 0;
      const active = nav.querySelector("[aria-current]");
      if (active) {
        const delta = active.getBoundingClientRect().bottom - slot.getBoundingClientRect().bottom;
        if (delta > 0) slot.scrollTop = delta + 12;
      }
      prepare();
      draw(0);
      slide(1,pace(0,580));
    }

    // The measured width also handles side panes and zoomed desktop text.
    let demand = 0;
    function layout() {
      if (!root.isConnected) return;
      const width = root.clientWidth;
      if (!width) return;
      if (!box.open) demand = nav.scrollWidth;
      const css = getComputedStyle(rail);
      const others = Array.from(rail.children).filter(n => n !== row && n !== open && n.offsetWidth);
      const used = others.reduce((sum,n) => sum + n.offsetWidth, 0)
        + (parseFloat(css.columnGap)||0) * others.length + parseFloat(css.paddingLeft) + parseFloat(css.paddingRight);
      const compact = width <= 1024 || coarse.matches || demand + used > rail.clientWidth + .5;
      const next = compact ? "compact" : "wide";
      if (root.dataset.mode === next) return;
      const focusInRow = nav.contains(document.activeElement);
      const wasTrigger = document.activeElement === open;
      root.dataset.mode = next;
      open.hidden = !compact;
      if (box.open && !compact) {target = null; clean();}
      if (compact && focusInRow) focus(open);
      if (!compact && wasTrigger) focus(nav.querySelector("a:not([data-ww-surface])"));
    }
    root.dataset.mode = "measuring";
    layout();
    if ("ResizeObserver" in window) {
      // Swapping the links changes the measured row itself. Schedule that
      // write outside the observer delivery, including on WebKit text zoom.
      let resizeFrame = 0;
      const observer = new ResizeObserver(() => {
        if (resizeFrame) return;
        resizeFrame = requestAnimationFrame(() => {resizeFrame = 0; layout();});
      });
      for (const n of [root, rail, nav, ...rail.children]) observer.observe(n);
    } else window.addEventListener("resize", layout);
    coarse.addEventListener?.("change",layout);
    document.fonts?.ready.then(layout);

    if (root.hasAttribute("data-ww-track")) {
      const anchors = links.map(a => [a,resolve(a)]).filter(([,n]) => n);
      const sync = () => {
        if (!root.isConnected || box.open || !anchors.length) return;
        const cutoff = root.clientHeight + Math.min(innerHeight * .18,130);
        let current = anchors[0][0];
        for (const [a,n] of anchors) if (n.getBoundingClientRect().top <= cutoff) current = a;
        if (window.scrollY + innerHeight >= document.documentElement.scrollHeight-2) current = anchors.at(-1)[0];
        for (const [a] of anchors) {
          if (a === current) a.setAttribute("aria-current","location");
          else a.removeAttribute("aria-current");
        }
      };
      window.addEventListener("scroll",sync,{passive:true});
      window.addEventListener("resize",sync);
      sync();
    }

    open.addEventListener("click", () => {clearTimeout(pending);show();});
    // Some touch browsers omit the click immediately following a quick pull.
    let start;
    open.addEventListener("pointerdown", e => {
      start = e.pointerType === "touch" && e.isPrimary && performance.now() - lastPull < 480 ? e : null;
    });
    open.addEventListener("pointercancel", () => {start = null;});
    open.addEventListener("pointerup", e => {
      const p = start;
      start = null;
      if (!p || p.pointerId !== e.pointerId || Math.hypot(p.clientX-e.clientX,p.clientY-e.clientY)>8 || e.timeStamp-p.timeStamp>350) return;
      clearTimeout(pending);
      pending = setTimeout(() => {if (!document.hidden) show();},65);
    });
    close.addEventListener("click", () => shut());
    nav.addEventListener("click", e => {
      const a = e.target.closest("a[href]");
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target === "_blank" || a.hasAttribute("download")) return;
      if (!resolve(a)) {if (box.open) clean();return;}
      e.preventDefault();
      if (box.open) shut(a);
      else navigate(a,false);
    });
    box.addEventListener("click", e => {
      if (block && e.detail) {e.preventDefault();e.stopImmediatePropagation();block=false;}
      else if (e.target === box) shut();
    },true);
    box.addEventListener("cancel", e => {e.preventDefault();shut();});
    box.addEventListener("close", () => {if (!box.open && nav.parentNode === slot) clean();});
    box.addEventListener("keydown", e => {
      if (e.key !== "Tab") return;
      const stops = Array.from(page.querySelectorAll("a[href],button:not(:disabled),[tabindex='0']")).filter(n => n.offsetWidth);
      if (e.shiftKey && document.activeElement === stops[0]) {e.preventDefault();focus(stops.at(-1));}
      else if (!e.shiftKey && document.activeElement === stops.at(-1)) {e.preventDefault();focus(stops[0]);}
    });
    page.addEventListener("dragstart", e => e.preventDefault());
    page.addEventListener("pointerdown", e => {
      if (e.button || !e.isPrimary || loop || phase < 1 || e.target.closest("button")) return;
      block = false;
      hold = {id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,drag:false,dx:0};
    });
    page.addEventListener("pointermove", e => {
      if (!hold || hold.id !== e.pointerId) return;
      const dx=e.clientX-hold.x, dy=e.clientY-hold.y;
      if (!hold.drag) {
        if (Math.hypot(dx,dy)<9) return;
        if (dx <= Math.abs(dy)*1.12) {hold=null;return;}
        hold.drag = block = true;
        if (page.hasPointerCapture?.(e.pointerId) === false) page.setPointerCapture(e.pointerId);
      }
      hold.dx = Math.max(0,dx);
      if (!still()) draw(1 - (cut() ? fit(hold.dx/page.offsetWidth) : Math.pow(fit(hold.dx/page.offsetWidth),.36)*.86));
    });
    for (const type of ["pointerup","pointercancel","lostpointercapture"]) page.addEventListener(type, e => {
      if (type === "lostpointercapture" && e.target !== page) return;
      if (!hold || hold.id !== e.pointerId) return;
      const p = hold;
      hold = null;
      if (!p.drag) return;
      if (type === "pointerup") lastPull = performance.now();
      if (type === "pointerup" && (p.dx > Math.min(99,page.clientWidth*.25) ||
          p.dx>42 && p.dx/Math.max(1,e.timeStamp-p.t)>.5)) shut();
      else slide(1,pace(1,445));
      setTimeout(() => {block=false;},160);
    });
    const settle = () => {if (still()) finish?.();};
    reduce.addEventListener?.("change",settle);
    document.addEventListener("visibilitychange",settle);
    new MutationObserver(settle).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:["data-paused"]});
  }
  document.querySelectorAll("[data-ww-chapters]").forEach(chapters);
})();
