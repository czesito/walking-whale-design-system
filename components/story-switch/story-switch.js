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
    const animate = (n,keys,ms,delay=0) => {
      if (!n || reduced.matches || root.closest("[data-paused]")) return;
      n.animate?.(keys,{duration:ms,delay,fill:"backwards",easing:"cubic-bezier(.2,.65,.25,1)"});
    };
    function select(i, frame="0", focus=false, source="tab") {
      if (!tabs[i]) return;
      if (pieces[i].length && !pieces[i].some(n => n.dataset.wwFrame === frame)) return;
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
      if (source !== "link") {
        const rise = [{opacity:0,transform:"translateY(12px)"},{opacity:1,transform:"none"}];
        if (old !== i) animate(panels[i],rise,580);
        else for (const n of pieces[i]) if (!n.hidden) animate(n,rise,580,n.hasAttribute("data-ww-after")?148:0);
        animate(panels[i].querySelector("[data-ww-seam]"),[{clipPath:"inset(0 46%)",opacity:.35},{clipPath:"inset(0 0)",opacity:1}],790);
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
        if (!keys.includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        const direction = getComputedStyle(group).direction === "rtl" ? -1 : 1;
        const delta = e.key === "ArrowRight" ? direction : -direction;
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
    root.setAttribute("data-enhanced","");
    select(Math.max(0,tabs.findIndex(t => t.hasAttribute("data-ww-default"))));
  }
  document.addEventListener("click", e => {
    const a = e.target.closest("a[data-ww-story-link]");
    if (!a || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || a.target === "_blank") return;
    const panel = document.getElementById(a.dataset.wwStoryLink);
    instances.get(panel)?.();
  },true);
})();
