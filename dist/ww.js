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

/* DR-030. A drawing may opt into a short leader, a margin note and
   three real planes. Motion only changes the projection, never the data. */
(()=>{
 const quiet=matchMedia("(prefers-reduced-motion: reduce)");
 for(const root of document.querySelectorAll("[data-ww-plates]")){
  if(root.hasAttribute("data-ww-ready"))continue;
  const one=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s));
  const planes=all("[data-ww-plane]"),guides=all("[data-ww-pointer]"),stage=one(".ww-sheets__art");
  const slider=one("input[data-ww-gap]"),button=one("[data-ww-stack]"),pins=all("button[data-ww-pick]");
  const notes=all("[data-ww-caption]"),status=one("[data-ww-note]");
  if(!planes.length||!stage||!button||!slider||!status||!pins.length||pins.length!==notes.length)continue;
  let at=1,goal=1,frame=0,drag=null,discard=false;
  const bound=v=>Math.max(0,Math.min(1,v));
  function paint(v){
   at=v;
   for(const g of planes)g.setAttribute("transform","translate(0 "+((1-v)*Number(g.dataset.wwPlane))+")");
   for(const p of guides){
    const [x,y,tx,ty,dy]=p.dataset.wwPointer.split(" ").map(Number);
    const py=y+dy*(1-v);
    for(const path of p.querySelectorAll("path"))path.setAttribute("d","M"+x+" "+py+"L"+tx+" "+ty);
    p.querySelector("circle").setAttribute("cy",py);
   }
   slider.value=String(Math.round(v*100));
  }
  function open(v,animate=true){
   goal=bound(v);cancelAnimationFrame(frame);
   button.textContent=goal>.17?button.dataset.wwStack:button.dataset.wwSeparate;
   if(!animate||quiet.matches||root.closest("[data-paused]")||Math.abs(goal-at)<.001)return paint(goal);
   const ms=getComputedStyle(root).getPropertyValue("--ww-motion-duration-plate").trim();
   const duration=ms.endsWith("ms")?parseFloat(ms):ms.endsWith("s")?parseFloat(ms)*1000:1040;
   if(!(duration>0))return paint(goal);
   const start=performance.now(),from=at;
   function settle(now){
    const t=bound((now-start)/duration);
    if(t===1||quiet.matches||document.hidden||root.closest("[data-paused]"))return paint(goal);
    paint(from+(goal-from)*t*t*t*(10+t*(6*t-15)));
    frame=requestAnimationFrame(settle);
   }
   frame=requestAnimationFrame(settle);
  }
  function choose(i){
   if(!pins[i])return;
   pins.forEach((n,j)=>n.setAttribute("aria-pressed",String(i===j)));
   status.textContent=notes[i].textContent;
   root.dataset.wwActive=String(i);
  }
  for(const [i,pin] of pins.entries()){
   pin.addEventListener("click",()=>{choose(i);if(goal<.5)open(1);});
   new MutationObserver(()=>{if(pin.getAttribute("aria-pressed")==="true"&&root.dataset.wwActive!==String(i))choose(i);})
    .observe(pin,{attributes:true,attributeFilter:["aria-pressed"]});
  }
  const finish=()=>{
   if(!quiet.matches&&!document.hidden&&!root.closest("[data-paused]"))return;
   cancelAnimationFrame(frame);
   paint(goal);
  };
  quiet.addEventListener?.("change",finish);
  document.addEventListener("visibilitychange",finish);
  new MutationObserver(finish).observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:["data-paused"]});
  button.addEventListener("click",()=>open(goal>.17?0:1));
  slider.addEventListener("input",()=>open(Number(slider.value)/100,false));
  stage.addEventListener("pointerdown",e=>{
   if(!e.isPrimary||e.button!==0)return;
   discard=false;
   if(e.target.closest("button"))return;
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,initial:at,tracking:false};
  });
  stage.addEventListener("pointermove",e=>{
   if(!drag||e.pointerId!==drag.id)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!drag.tracking){
    if(Math.max(Math.abs(dx),Math.abs(dy))<6)return;
    if(Math.abs(dx)<Math.abs(dy)){drag=null;return;}
    drag.tracking=true;discard=true;stage.setPointerCapture(e.pointerId);
   }
   open(drag.initial+dx*1.85/stage.clientWidth,false);
  });
  stage.addEventListener("pointerup",e=>{if(drag?.id===e.pointerId)drag=null;});
  stage.addEventListener("pointercancel",()=>{drag=null;});
  stage.addEventListener("lostpointercapture",e=>{if(e.target===stage)drag=null;});
  stage.addEventListener("click",e=>{
   if(discard&&e.detail){discard=false;e.preventDefault();e.stopPropagation();return;}
   const layer=e.target.closest("[data-ww-layer]");
   if(layer)pins[+layer.dataset.wwLayer]?.click();
  },true);
  choose(Math.max(0,pins.findIndex(n=>n.getAttribute("aria-pressed")==="true")));
  root.setAttribute("data-ww-ready","");
  one(".ww-sheets__controls").hidden=false;
  open(1,false);
 }
})();

// Local fragment navigation. The browser handles movement, focus and history.
(() => {
  const groups = [...document.querySelectorAll("nav.ww-toc[data-ww-toc]")]
    .map(nav => [...nav.querySelectorAll('a[href^="#"]')]);
  if (!groups.length) return;
  function sync() {
    for (const group of groups) {
      const current = group.find(link => link.hash && link.hash === location.hash);
      for (const link of group) {
        if (link === current) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      }
    }
  }
  sync();
  window.addEventListener("hashchange", sync);
  window.addEventListener("pageshow", sync);
})();

/* DR-027. A story list remains readable in source order without JavaScript.
   With the script, each instance owns its tabs and optional reading steps. */
(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const instances = new WeakMap();
  for (const root of document.querySelectorAll("[data-ww-stories]")) {
    const group = root.querySelector(".ww-stories__tabs");
    if (!group || root.hasAttribute("data-enhanced")) continue;
    const tabs = Array.from(group.querySelectorAll("button[aria-controls]"));
    const panels = tabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));
    if (tabs.length < 2 || new Set(panels).size !== tabs.length ||
        panels.some((panel,i) => !tabs[i].id || !panel || panel.closest("[data-ww-stories]") !== root)) continue;
    const local = n => n?.closest("[data-ww-stories]") === root;
    const pieces = panels.map(n => Array.from(n.querySelectorAll("[data-ww-frame]")).filter(local));
    let index = -1;
    const keys = ["ArrowRight","ArrowLeft","Home","End"];
    // DR-030. A timed introduction is opt-in. A new tab may be selected by
    // a timer, but focus, scrolling and live announcements stay with the reader.
    const cycle = root.hasAttribute("data-ww-rotate")&&window.IntersectionObserver?root.querySelector("[data-ww-cycle]"):null;
    const live = root.querySelector("[data-ww-pages]");
    const interval = Math.max(6000,Number(root.dataset.wwRotate)||9000);
    let entered=false, stopped=false, timer=0, reading=false;
    function plan() {
      clearTimeout(timer);
      if (!cycle) return;
      const quiet=reduced.matches||root.closest("[data-paused]");
      const run=entered&&!reading&&!stopped&&!quiet&&!document.hidden&&!root.closest("[inert]")&&!document.querySelector("dialog[open]");
      cycle.hidden=!!quiet;
      root.dataset.wwPlayback=stopped?"stopped":run?"playing":"waiting";
      cycle.textContent=stopped?cycle.dataset.wwStart:cycle.dataset.wwPause;
      if(live) live.setAttribute("aria-live",run?"off":"polite");
      if (!run) return;
      timer=setTimeout(()=>{
        if(!document.hidden&&!root.closest("[inert],[data-paused]")&&!document.querySelector("dialog[open]")&&
           entered&&!reading&&!stopped&&!reduced.matches) select((index+1)%tabs.length,"0",false,"cycle");
        plan();
      },interval);
    }
    function idle(e) {
      if(!cycle||stopped||e?.target?.closest?.("[data-ww-cycle]"))return;
      stopped=true;
      plan();
    }
    const activeMotion = new Set();
    const stopMotion = () => { for (const a of activeMotion) a.cancel(); activeMotion.clear(); };
    const home = getComputedStyle(root);
    const length = (key,fallback) => {
      const s = home.getPropertyValue("--ww-motion-duration-"+key).trim();
      return s.endsWith("ms")?parseFloat(s):s.endsWith("s")?parseFloat(s)*1000:fallback;
    };
    const quietNow=()=>{ if(reduced.matches||document.hidden||root.closest("[data-paused]"))stopMotion(); };
    reduced.addEventListener?.("change",quietNow);
    document.addEventListener("visibilitychange",quietNow);
    new MutationObserver(quietNow).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:["data-paused"]});
    const animate = (n,keys,ms,delay=0) => {
      if (!n || reduced.matches || root.closest("[data-paused]")) return;
      const a=n.animate?.(keys,{duration:ms,delay,fill:"backwards",easing:home.getPropertyValue("--ww-motion-settling").trim()||"ease-out"});
      if (a) {
        activeMotion.add(a);
        a.onfinish=a.oncancel=()=>activeMotion.delete(a);
      }
    };
    function select(i, frame="0", focus=false, source="tab") {
      if (!tabs[i]) return;
      if (pieces[i].length && !pieces[i].some(n => n.dataset.wwFrame === frame)) return;
      if (index!==-1&&source!=="cycle") idle();
      const old = index;
      const changed = i !== old || String(root.dataset.frame) !== frame;
      index = i;
      root.dataset.frame = frame;
      for (let j=0;j<tabs.length;j++) {
        const active = i === j;
        tabs[j].tabIndex = active ? 0 : -1;
        tabs[j].setAttribute("aria-selected",String(active));
        panels[j].hidden = !active;
      }
      for (const item of pieces[i]) item.hidden = item.dataset.wwFrame !== frame;
      if (focus) tabs[i].focus({preventScroll:true});
      if (!changed || old === -1) return;
      stopMotion();
      if (source !== "link") {
        const rise = [{opacity:0,transform:"translateY(12px)"},{opacity:1,transform:"none"}];
        if (old !== i) animate(panels[i],rise,length("story",580));
        else for (const n of pieces[i]) if (!n.hidden) animate(n,rise,length("story",580),n.hasAttribute("data-ww-after")?length("instant",150):0);
        animate(panels[i].querySelector("[data-ww-seam]"),[{clipPath:"inset(0 46%)",opacity:.35},{clipPath:"inset(0 0)",opacity:1}],length("seam",790));
      }
      root.dispatchEvent(new CustomEvent("ww:story",{bubbles:true,detail:{panel:panels[i],tab:tabs[i],frame,source}}));
    }
    group.setAttribute("role","tablist");
    for (const [i,tab] of tabs.entries()) {
      const panel = panels[i];
      tab.setAttribute("role","tab");
      panel.setAttribute("role","tabpanel");
      panel.setAttribute("aria-labelledby",tab.id);
      panel.tabIndex = 0;
      tab.addEventListener("click", () => select(i));
      tab.addEventListener("keydown", e => {
        const vertical=group.getAttribute("aria-orientation")==="vertical";
        const key=vertical&&e.key==="ArrowDown"?"ArrowRight":vertical&&e.key==="ArrowUp"?"ArrowLeft":e.key;
        if (!keys.includes(key) || e.altKey || e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        const direction = getComputedStyle(group).direction === "rtl" ? -1 : 1;
        const delta = key === "ArrowRight" ? direction : -direction;
        const next = e.key === "Home" ? 0 : e.key === "End" ? tabs.length-1 : (i+delta+tabs.length)%tabs.length;
        select(next,"0",true,"key");
      });
      instances.set(panel,() => select(i,"0",false,"link"));
    }
    root.addEventListener("click", e => {
      const button = e.target.closest("button[data-ww-go],button[data-ww-show]");
      if (!button || !local(button)) return;
      const i = button.dataset.wwGo ? panels.findIndex(n => n.id === button.dataset.wwGo) : index;
      select(i,button.dataset.wwShow||"0",true,"step");
      if (!root.hasAttribute("data-ww-position")) {
        group.scrollIntoView({block:"nearest",behavior:"instant"});
      }
    });
    if(root.hasAttribute("data-ww-index")){
      const adapt=()=>group.setAttribute("aria-orientation",root.getBoundingClientRect().width>=608?"vertical":"horizontal");
      adapt();
      if(window.ResizeObserver)new ResizeObserver(adapt).observe(root);
    }
    root.setAttribute("data-enhanced","");
    select(Math.max(0,tabs.findIndex(t => t.hasAttribute("data-ww-default"))));
    if(cycle&&root.hasAttribute("data-ww-rotate")&&window.IntersectionObserver){
      // A service link or even a press on the current story ends the preview.
      // Re-entering the viewport never resets that choice.
      for(const name of ["pointerdown","focusin","keydown","click"])root.addEventListener(name,idle,true);
      root.addEventListener("pointerenter",e=>{ if (e.pointerType==="mouse"){ reading=true;plan(); } });
      root.addEventListener("pointerleave",()=>{ if (reading) {reading=false;plan();} });
      cycle.addEventListener("click",()=>{stopped=!stopped;reading=false;plan();});
      reduced.addEventListener?.("change",plan);
      document.addEventListener("visibilitychange",plan);
      new IntersectionObserver(([entry])=>{
        const ready=entry.isIntersecting&&entry.intersectionRatio>=.65;
        if(ready!==entered){entered=ready;plan();}
      },{threshold:[0,.65]}).observe(group);
      new MutationObserver(plan).observe(document.body,{subtree:true,attributes:true,attributeFilter:["data-paused","inert","open"]});
      plan();
    }
  }
  document.addEventListener("click", e => {
    const a = e.target.closest("a[data-ww-story-link]");
    if (!a || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || a.target === "_blank") return;
    const panel = document.getElementById(a.dataset.wwStoryLink);
    instances.get(panel)?.();
  },true);
})();

/* DR-030. Integer fields opt into Q2 individually. Keep direct input,
   the owner's validation and the action itself separate from stepping. */
(()=>{
 for(const entry of document.querySelectorAll(".ww-entry--step")){
  const input=entry.querySelector("input[data-ww-quantity]");
  const keys=Array.from(entry.querySelectorAll("button[data-ww-step-by]"));
  if(!input||!keys.length||entry.hasAttribute("data-ww-stepped"))continue;
  entry.setAttribute("data-ww-stepped","");
  const limits=()=>[Number(input.dataset.wwMin??1),Number(input.dataset.wwMax??Number.MAX_SAFE_INTEGER)];
  const numeric = value => {
    const text=value.trim().replace(/[０-９]/g,d=>String(d.charCodeAt(0)-0xff10));
    return /^-?\d+$/.test(text)?Number(text):NaN;
  };
  function update(){
   const [min,max]=limits(),value=numeric(input.value);
   const known=input.value.trim()!==""&&Number.isSafeInteger(value)&&value>=min&&value<=max;
   for(const key of keys){
    const delta=Number(key.dataset.wwStepBy);
    key.disabled=!Number.isSafeInteger(min)||!Number.isSafeInteger(max)||!Number.isSafeInteger(delta)||delta===0||input.readOnly||input.disabled||max<min||(known&&(delta<0?value<=min:value>=max));
   }
  }
  function step(button){
   if(input.readOnly||input.disabled)return;
   const [min,max]=limits(),n=numeric(input.value),delta=Number(button.dataset.wwStepBy);
   if(!Number.isSafeInteger(delta)||!Number.isSafeInteger(min)||!Number.isSafeInteger(max)||min>max)return;
   if (input.value.trim() && !Number.isSafeInteger(n)) {input.focus({preventScroll:true});input.select();return;}
   const next=Number.isSafeInteger(n)&&input.value.trim()?Math.min(max,Math.max(min,n+delta)):min;
   if(String(next)===input.value)return;
   input.value=String(next);
   input.dispatchEvent(new Event("input",{bubbles:true}));
   input.dispatchEvent(new Event("change",{bubbles:true}));
   if(button.disabled&&button===document.activeElement)input.focus({preventScroll:true});
  }
  for(const b of keys)b.addEventListener("click",()=>step(b));
  input.addEventListener("input",update);
  input.addEventListener("change",update);
  input.form?.addEventListener("reset",()=>requestAnimationFrame(update));
  new MutationObserver(update).observe(input,{attributes:true,attributeFilter:["data-ww-min","data-ww-max","disabled","readonly"]});
  update();
 }
})();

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
