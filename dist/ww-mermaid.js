/* Walking Whale — Mermaid diagrams on web pages (DR-022). Optional; only pages with a .ww-diagram need it.

   <figure class="ww-figure ww-diagram">
     <div class="ww-figure__media ww-diagram__canvas">
       <pre class="ww-diagram__src">flowchart LR
     A[您的團隊]:::user --> B[Walking Whale]:::ours</pre>
     </div>
     <figcaption class="ww-figure__caption">…</figcaption>
     <details class="ww-diagram__text"><summary>文字版本</summary>…</details>
   </figure>

   What it does:
   - loads Mermaid v11 once, only when the page has a diagram: window.mermaid if the page already has it,
     otherwise the URL in data-ww-mermaid-src on this <script>, otherwise jsDelivr (mermaid@11)
   - themes every diagram from the --ww-* tokens read at runtime, in the diagram's own language
     (fonts follow :lang(zh), DR-006)
   - adds four node roles to flowcharts and state diagrams: ours, partner, official, user.
     Mermaid's classDef rejects rgba(), so translucent tokens are mixed onto the card color first
     and passed as opaque hex
   - waits for the glyphs the diagram uses, so label widths are measured with the real font
   - shrinks wide diagrams to fit, but never below 75%: past that the figure gets is-wide and scrolls
   - on failure, keeps the source hidden, opens the text version and warns in the console

   Mermaid writes a <style> and style attributes into the SVG it renders. That runtime output is the one
   exception to "no style" (DR-016, DR-022); the static page, including the diagram source, stays clean.

   WW.diagrams(root?) renders diagrams added later.
*/
(function () {
  var doc = document;
  var DEFAULT_SRC = "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs";
  var script = doc.currentScript;
  var src = (script && script.getAttribute("data-ww-mermaid-src")) || DEFAULT_SRC;
  var loading = null;
  var seq = 0;

  function load() {
    if (window.mermaid) return Promise.resolve(window.mermaid);
    if (!loading) loading = import(src).then(function (m) { return m.default || m; });
    return loading;
  }

  // ---- colors: any CSS color → opaque hex, translucent ones mixed onto the card color
  var probe = doc.createElement("canvas").getContext("2d");
  function rgba(css) {
    probe.fillStyle = "#000";
    probe.fillStyle = css.trim();
    var v = probe.fillStyle; // "#rrggbb" or "rgba(r, g, b, a)"
    if (v.charAt(0) === "#") return [parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16), 1];
    var n = v.match(/[\d.]+/g).map(Number);
    return [n[0], n[1], n[2], n.length > 3 ? n[3] : 1];
  }
  function hex(c) {
    return "#" + c.slice(0, 3).map(function (x) { return ("0" + Math.round(x).toString(16)).slice(-2); }).join("");
  }
  function solid(css, under) {
    var c = rgba(css), b = rgba(under), a = c[3];
    return hex([0, 1, 2].map(function (i) { return c[i] * a + b[i] * (1 - a); }));
  }

  function theme(el) {
    var cs = getComputedStyle(el);
    var t = function (name) { return cs.getPropertyValue("--ww-color-" + name); };
    var card = hex(rgba(t("background-card")));
    var c = function (name, under) { return solid(t(name), under || card); };
    var abyss = c("abyss"), pearl = c("pearl"), text = c("text-primary");
    var roles = {
      ours: { fill: abyss, stroke: abyss, color: pearl },
      partner: { fill: c("status-info-wash"), stroke: c("status-info"), color: text },
      official: { fill: c("background-warm"), stroke: c("text-muted"), color: text, dash: true },
      user: { fill: c("status-success-wash"), stroke: c("status-success"), color: text }
    };
    var defs = Object.keys(roles).map(function (k) {
      var r = roles[k];
      return "classDef " + k + " fill:" + r.fill + ",stroke:" + r.stroke + ",color:" + r.color +
        ",stroke-width:1px" + (r.dash ? ",stroke-dasharray:4 3" : "");
    }).join("\n");
    var vars = {
      background: card,
      fontFamily: cs.fontFamily,
      fontSize: cs.fontSize,
      textColor: text,
      titleColor: text,
      primaryColor: card,
      primaryTextColor: text,
      primaryBorderColor: abyss,
      secondaryColor: c("background-wash"),
      secondaryTextColor: text,
      secondaryBorderColor: c("text-muted"),
      tertiaryColor: c("background-page"),
      tertiaryTextColor: text,
      tertiaryBorderColor: c("border-decorative"),
      mainBkg: card,
      nodeBorder: abyss,
      nodeTextColor: text,
      lineColor: c("text-secondary"),
      clusterBkg: c("background-wash"),
      clusterBorder: c("border-decorative"),
      edgeLabelBackground: card,
      noteBkgColor: c("background-warm"),
      noteTextColor: text,
      noteBorderColor: c("bone"),
      actorBkg: card,
      actorBorder: abyss,
      actorTextColor: text,
      actorLineColor: c("text-muted"),
      signalColor: text,
      signalTextColor: text,
      labelBoxBkgColor: card,
      labelBoxBorderColor: abyss,
      labelTextColor: text,
      errorBkgColor: c("status-danger-wash"),
      errorTextColor: c("status-danger")
    };
    return { vars: vars, defs: defs, family: cs.fontFamily, size: cs.fontSize };
  }

  // Natural size: small diagrams are not blown up; wide ones scale down, or scroll in ww-figure--scroll.
  var natural = { useMaxWidth: false };
  var config = function (th) {
    return {
      startOnLoad: false,
      securityLevel: "strict",
      theme: "base",
      themeVariables: th.vars,
      fontFamily: th.family,
      flowchart: { useMaxWidth: false, curve: "linear", padding: 12 },
      sequence: { useMaxWidth: false, mirrorActors: false },
      state: natural, class: natural, er: natural, journey: natural, gantt: natural,
      timeline: natural, mindmap: natural, requirement: natural
    };
  };

  // The source as written: <br> inside the <pre> is parsed as an element, so put it back as text.
  function source(pre) {
    var copy = pre.cloneNode(true);
    Array.prototype.forEach.call(copy.querySelectorAll("br"), function (br) { br.replaceWith("<br>"); });
    return copy.textContent;
  }

  function dedent(s) {
    var lines = s.replace(/^\n+|\s+$/g, "").split("\n");
    var pad = Math.min.apply(null, lines.filter(function (l) { return l.trim(); }).map(function (l) { return l.match(/^\s*/)[0].length; }));
    return lines.map(function (l) { return l.slice(pad); }).join("\n");
  }

  function fail(fig, canvas, err) {
    canvas.classList.remove("is-rendering");
    fig.classList.add("is-failed");
    var text = fig.querySelector(".ww-diagram__text");
    if (text && text.tagName === "DETAILS") text.open = true;
    if (window.console) console.warn("ww-mermaid: diagram failed to render", err);
  }

  // Shrinking below 75% would take labels under 13px: then keep the natural size and scroll (is-wide),
  // and make the canvas a keyboard-scrollable region. Re-checked when the canvas is resized.
  var MIN_SCALE = 0.75;
  var ro = "ResizeObserver" in window ? new ResizeObserver(function (es) { es.forEach(function (e) { e.target._wwFit(); }); }) : null;
  function fit(fig, canvas, svg) {
    var w = parseFloat(svg.getAttribute("width")) || 0;
    canvas._wwFit = function () {
      if (fig.classList.contains("ww-figure--scroll")) return;
      var cs = getComputedStyle(canvas);
      var room = canvas.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var wide = w * MIN_SCALE > room;
      fig.classList.toggle("is-wide", wide);
      if (wide && !canvas.hasAttribute("tabindex")) {
        canvas.setAttribute("tabindex", "0");
        canvas.setAttribute("role", "region");
        if (!canvas.hasAttribute("aria-label")) canvas.setAttribute("aria-label", svg.getAttribute("aria-label") || "diagram");
        canvas._wwAuto = true;
      } else if (!wide && canvas._wwAuto) {
        canvas.removeAttribute("tabindex"); canvas.removeAttribute("role"); canvas.removeAttribute("aria-label");
        canvas._wwAuto = false;
      }
    };
    canvas._wwFit();
    if (ro) ro.observe(canvas);
  }

  async function renderOne(mermaid, fig) {
    var canvas = fig.querySelector(".ww-diagram__canvas");
    var pre = canvas && canvas.querySelector(".ww-diagram__src");
    if (!pre || fig.classList.contains("is-rendered")) return;
    canvas.classList.add("is-rendering");
    var th = theme(canvas);
    var code = dedent(source(pre));
    if (/^\s*(flowchart|graph|stateDiagram)/.test(code)) code += "\n" + th.defs;
    try {
      // Load the glyph subsets the labels use before Mermaid measures them (CJK fonts arrive in slices).
      if (doc.fonts && doc.fonts.load) await doc.fonts.load(th.size + " " + th.family, pre.textContent).catch(function () {});
      mermaid.initialize(config(th));
      var out = await mermaid.render("ww-diagram-" + (++seq), code);
      canvas.innerHTML = out.svg;
      var svg = canvas.querySelector("svg");
      svg.classList.add("ww-diagram__svg");
      var vb = svg.viewBox && svg.viewBox.baseVal;
      if (vb && vb.width) { svg.setAttribute("width", Math.ceil(vb.width)); svg.setAttribute("height", Math.ceil(vb.height)); }
      if (!svg.querySelector("title")) {
        var cap = fig.querySelector("figcaption");
        svg.setAttribute("role", "img");
        if (cap) svg.setAttribute("aria-label", cap.textContent.replace(/\s+/g, " ").trim());
      }
      if (out.bindFunctions) out.bindFunctions(svg);
      fit(fig, canvas, svg);
      canvas.classList.remove("is-rendering");
      fig.classList.add("is-rendered");
    } catch (err) {
      fail(fig, canvas, err);
    }
  }

  async function diagrams(root) {
    var figs = Array.prototype.slice.call((root || doc).querySelectorAll(".ww-diagram"));
    if (!figs.length) return;
    figs.forEach(function (f) { var c = f.querySelector(".ww-diagram__canvas"); if (c) c.classList.add("is-rendering"); });
    var mermaid;
    try { mermaid = await load(); } catch (err) {
      figs.forEach(function (f) { fail(f, f.querySelector(".ww-diagram__canvas") || f, err); });
      return;
    }
    if (doc.fonts && doc.fonts.ready) await doc.fonts.ready;
    // One at a time: initialize() is global and each diagram may be in a different language.
    for (var i = 0; i < figs.length; i++) await renderOne(mermaid, figs[i]);
  }

  window.WW = window.WW || {};
  window.WW.diagrams = diagrams;
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", function () { diagrams(); });
  else diagrams();
})();
