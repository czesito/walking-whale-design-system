/* Walking Whale — optional behavior. Pages work without it; this adds motion and small interactions.
   Hooks are data attributes, so markup stays valid under the output validator (DR-016).

   .ww-rise .ww-reveal .ww-stagger     entrance plays once when the element first enters the viewport
   [data-ww-open="dialog-id"]         opens a <dialog> (Drawer); [data-ww-close] inside closes it;
                                      an in-page link inside closes it and focuses the target section
   [data-ww-toggle]                   toggles aria-pressed; inside [data-ww-single] only one stays pressed
   .ww-layers[data-ww-progress="id"]  fills layers with the reading progress of element #id
   [data-ww-toast="toast-id"]         shows a .ww-toast for 4 seconds
*/
(function () {
  var doc = document, root = doc.documentElement;
  root.classList.add("ww-js");
  var preference = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  function still(el) { return !!(preference && preference.matches || el.closest("[data-paused]")); }

  function all(sel, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(sel)); }

  // Entrances play once: rise, reveal, stagger
  var reveals = all(".ww-reveal, .ww-rise, .ww-stagger");
  if (reveals.length && "IntersectionObserver" in window) {
    // Hide only registered nodes. Later insertions without an observer stay readable.
    var pending = new Set();
    function show(el, instant) {
      if (!pending.delete(el)) return;
      io.unobserve(el);
      el.classList.remove("is-awaiting");
      if (!instant) el.classList.add("is-revealed");
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) show(e.target, still(e.target));
      });
    }, {threshold: 0});
    reveals.forEach(function (el) {
      var alert = ".ww-toast, .ww-error, .ww-callout--warn, .ww-callout--danger, [role=alert]";
      if (still(el) || el.matches(".is-revealed") || el.closest(alert) || el.querySelector(alert)) return;
      pending.add(el);
      el.classList.add("is-awaiting");
      io.observe(el);
    });
    function settle() {
      reveals.forEach(function (el) {
        if (still(el)) {
          show(el, true);
          el.classList.remove("is-revealed");
        }
      });
    }
    preference?.addEventListener?.("change",settle);
    new MutationObserver(settle).observe(root, {attributes:true,subtree:true,attributeFilter:["data-paused"]});
    doc.addEventListener("focusin",function (e) {
      for (var p = e.target; p; p = p.parentElement) {
        if (pending.has(p)) show(p,true);
        if (p.matches(".ww-reveal,.ww-rise,.ww-stagger")) p.classList.remove("is-revealed");
      }
    });
  }

  // Keep focus on an unavailable action while blocking pointer and keyboard activation.
  function guard(ev) {
    var el = ev.target.closest("button,a,[role=button]");
    if (!el || !el.matches("[aria-disabled=true],[aria-busy=true]")) return;
    if (ev.type === "keydown" && ev.key !== "Enter" && ev.key !== " ") return;
    ev.preventDefault();
    ev.stopImmediatePropagation();
  }
  doc.addEventListener("click",guard,true);
  doc.addEventListener("keydown",guard,true);

  // The chapter index owns its modal, focus transfer and closing animation.
  doc.addEventListener("click", function (ev) {
    if (ev.defaultPrevented || ev.target.closest("dialog.ww-chapters__sheet")) return;
    var open = ev.target.closest("[data-ww-open]");
    if (open) {
      var d = doc.getElementById(open.getAttribute("data-ww-open"));
      if (d && d.showModal) { d.showModal(); open.setAttribute("aria-expanded", "true"); d._wwOpener = open; }
      return;
    }
    var close = ev.target.closest("[data-ww-close]");
    var dlg = ev.target.closest("dialog");
    if (close && dlg) { dlg.close(); return; }
    var anchor = ev.target.closest('a[href^="#"]');
    if (anchor && dlg && anchor.getAttribute("href").length > 1) {
      // In-page link inside the drawer: close it and hand focus to the section, not back to the menu button.
      if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.altKey || ev.shiftKey) return;
      var hash = anchor.getAttribute("href").slice(1);
      try { hash = decodeURIComponent(hash); } catch { return; }
      var target = doc.getElementById(hash);
      if (target && !dlg.contains(target)) {
        ev.preventDefault();
        dlg._wwFocusTarget = target;
        dlg.close();
      }
      return;
    }
    if (dlg && ev.target === dlg && dlg._wwOpener) {
      var bounds = dlg.getBoundingClientRect();
      if (ev.clientX < bounds.left || ev.clientX > bounds.right || ev.clientY < bounds.top || ev.clientY > bounds.bottom) dlg.close();
    }
  });
  all("dialog:not(.ww-chapters__sheet)").forEach(function (d) {
    d.addEventListener("close", function () {
      if (d._wwOpener) d._wwOpener.setAttribute("aria-expanded", "false");
      var t = d._wwFocusTarget; d._wwFocusTarget = null;
      if (t) {
        if (!t.hasAttribute("tabindex")) t.setAttribute("tabindex", "-1");
        t.scrollIntoView({ behavior: still(t) ? "instant" : "smooth", block: "start" });
        t.focus({ preventScroll: true });
      } else if (d._wwOpener) d._wwOpener.focus();
    });
  });

  // Toggles (filter chips)
  doc.addEventListener("click", function (ev) {
    var t = ev.target.closest("[data-ww-toggle]");
    if (!t) return;
    if (t.matches(":disabled,[aria-disabled=true]")) return;
    var on = t.getAttribute("aria-pressed") !== "true";
    var group = t.closest("[data-ww-single]");
    if (group) all("[data-ww-toggle]", group).forEach(function (b) { if (b !== t && b.closest("[data-ww-single]") === group) b.setAttribute("aria-pressed", "false"); });
    t.setAttribute("aria-pressed", String(group ? true : on));
    if (on || !group) t.dispatchEvent(new CustomEvent("ww:toggle",{bubbles:true, detail:{pressed:!!group || on}}));
  });

  // Reading progress on growth layers
  var bars = all(".ww-layers[data-ww-progress]");
  function progress() {
    bars.forEach(function (bar) {
      var target = doc.getElementById(bar.getAttribute("data-ww-progress"));
      if (!target) return;
      var r = target.getBoundingClientRect(), vh = window.innerHeight;
      var total = r.height - vh, p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : (r.top < vh ? 1 : 0);
      var layers = bar.children, k = Math.round(p * layers.length);
      for (var i = 0; i < layers.length; i++) layers[i].classList.toggle("is-done", i < k);
      var label = bar.getAttribute("data-ww-progress-label");
      if (label && doc.getElementById(label)) doc.getElementById(label).textContent = Math.round(p * 100) + "%";
    });
  }
  if (bars.length) {
    var queued = false;
    function tick() {
      if (!queued) requestAnimationFrame(function () {queued = false; progress();});
      queued = true;
    }
    window.addEventListener("scroll",tick,{passive:true});
    window.addEventListener("resize",tick);
    if (window.ResizeObserver) new ResizeObserver(tick).observe(doc.body);
    progress();
  }

  // Toast
  doc.addEventListener("click", function (ev) {
    var t = ev.target.closest("[data-ww-toast]");
    if (!t) return;
    var toast = doc.getElementById(t.getAttribute("data-ww-toast"));
    if (!toast) return;
    toast.hidden = false;
    clearTimeout(toast._wwTimer);
    if (!toast.matches("[data-ww-persist]") && !toast.querySelector("button, a, input")) {
      toast._wwTimer = setTimeout(function () { toast.hidden = true; }, 4000);
    }
  });
})();
