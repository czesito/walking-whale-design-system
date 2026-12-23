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
