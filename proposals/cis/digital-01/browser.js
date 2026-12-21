// File-safe navigation. Without JS the same document reads from top to bottom.
(() => {
  const $ = (selector, element=document) => element.querySelector(selector);
  const $$ = (selector, element=document) => Array.from(element.querySelectorAll(selector));
  const home = $("[data-index]");
  const pages = $$("[data-story]");
  const panels = $$("[data-project]");
  const picks = $$("[data-picker] button");
  const viewer = $("[data-viewer]");
  const binder = $(".ww-folio__binder");
  const label = $(".ww-index__count", viewer);
  const title = document.title;
  const number = n => String(n).padStart(2, "0");
  const projectIndex = slug => panels.findIndex(p => p.dataset.project === slug);
  let active = 0;
  const showPlate = figure => {
    if (!figure) return;
    figure.removeAttribute("data-reveal");
    if (!figure.getClientRects().length) return;
    void figure.offsetWidth;
    figure.setAttribute("data-reveal", "");
  };
  function select(index, animate=true) {
    active = (index + panels.length) % panels.length;
    for (const [i,panel] of panels.entries()) {
      panel.setAttribute("aria-hidden", String(i !== active));
      panel.inert = i !== active;
      picks[i].setAttribute("aria-pressed", String(i === active));
    }
    $$(".ww-layers i",viewer).forEach((l, i) => {
      l.classList.toggle("is-current",i === active);
      l.classList.toggle("is-done",i < active);
    });
    label.textContent = number(active+1)+" / "+number(panels.length);
    if (animate) showPlate($("figure",panels[active]));
  }
  binder.dataset.bound = "";
  viewer.hidden = false;
  $("[data-picker]").hidden = false;
  select(0,false);
  picks.forEach((button, i) => {
    button.addEventListener("click", () => select(i));
    button.addEventListener("keydown", e => {
      const next = {ArrowRight: i+1, ArrowLeft: i-1, Home: 0, End: panels.length-1}[e.key];
      if (typeof next !== "number") return;
      e.preventDefault();
      select(next);
      picks[active].focus();
    });
  });
  $$("[data-dir]", viewer).forEach(b => b.addEventListener("click", () => select(active + Number(b.dataset.dir))));
  // A horizontal swipe is optional. All actions also have labelled buttons.
  let touch;
  binder.addEventListener("touchstart", e => { touch = e.touches.length===1 ? e.touches[0] : null; }, {passive:true});
  binder.addEventListener("touchend", e => {
    if (!touch || e.touches.length) return;
    const to=e.changedTouches[0], dx=to.clientX-touch.clientX, dy=to.clientY-touch.clientY;
    if (Math.abs(dx)>64 && Math.abs(dx)>2*Math.abs(dy)) select(active+(dx<0?1:-1));
    touch=null;
  }, {passive:true});
  if ("IntersectionObserver" in window) {
    const entry = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      const current=$("figure",panels[active]);
      if (!current.hasAttribute("data-reveal")) showPlate(current);
      entry.disconnect();
    }, {threshold: .15});
    entry.observe(binder);
  }
  // Clone a rendered plate so each large image is encoded just once.
  for (const slot of $$("[data-portrait]")) {
    const original = $("figure",panels[projectIndex(slot.dataset.portrait)]);
    slot.append(original.cloneNode(true));
  }
  function route(initial=false) {
    const id=location.hash.slice(1) || "home";
    const target=document.getElementById(id) || document.body;
    const story=target.closest("[data-story]");
    const portfolio = initial ? null : pages.find(p=>!p.hidden);
    if (id !== "contact" || initial) {
      home.hidden=!!story;
      pages.forEach(p=>p.hidden=p!==story);
      const index=story ? projectIndex(story.id) : -1;
      if (index>=0) select(index,false);
      document.title=story ? story.dataset.title+" · Walking Whale" : title;
      $(".ww-skip-link").href=story ? "#"+$("h1",story).id : "#main";
      $(".ww-folio__contact .ww-folio__back").href=story ? "#"+story.id : "#home";
      $$(".ww-folio__toc a").forEach(link => {
        if (link.hash === "#"+id) link.setAttribute("aria-current","location");
        else link.removeAttribute("aria-current");
      });
      if (story) showPlate($(".ww-folio__plate",story));
      if (!story && portfolio && id==="work" && !initial) showPlate($("figure",panels[active]));
    }
    const highlight=story ? (story.id==="handoff" ? "notes":"work") : id;
    $$(".ww-topbar__link, .ww-drawer__nav a").forEach(a=>{
      if (a.hash==="#"+highlight) a.setAttribute("aria-current","page");
      else a.removeAttribute("aria-current");
    });
    const point = (story === target || target === document.body) ? document.body : target;
    if (point === document.body) window.scrollTo(0,0);
    else point.scrollIntoView({block:"start",behavior:"instant"});
    if (!initial || location.hash) {
      const focus=story===target ? $("h1",story) : target===document.body ? $(".ww-topbar__brand") : target;
      if (!focus.hasAttribute("tabindex") && !focus.matches("a,button")) focus.tabIndex=-1;
      focus.focus({preventScroll:true});
    }
  }
  route(true);
  addEventListener("hashchange",()=>route());
  // Native links (including the drawer links) retain Back and Forward.
  document.addEventListener("click",e=>{
    const link=e.target.closest('a[href^="#"]');
    if (link && link.hash && link.hash===location.hash && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      route();
    }
  });
  const copy = $("[data-copy]");
  for (const example of $$("[data-example]")) {
    const plan = $(".ww-table",example);
    const caption = $("[data-explain]",example);
    const switches = $$("[data-view]",example);
    const text = {seats:"The booking record shows a party of six and six available seats.", room:caption.textContent};
    function switchPlan(state) {
      plan.dataset.state = state;
      $("title",plan).textContent=state==="seats"?"A table set for six":"One chair removed to make space at the table";
      caption.textContent=text[state];
      switches.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.view===state)));
    }
    $(".ww-folio__switch",example).hidden=false;
    switches.forEach(b=>b.addEventListener("click",()=>switchPlan(b.dataset.view)));
    switchPlan("seats");
  }
  copy.hidden=false;
  let timer;
  copy.addEventListener("click",async()=>{
    const address=$(".ww-folio__email");
    const text=address.textContent.trim();
    let done=false;
    try { await navigator.clipboard.writeText(text); done=true; } catch {
      const r=document.createRange();
      r.selectNodeContents(address);
      const selection=getSelection();
      selection.removeAllRanges();
      selection.addRange(r);
      try { done=document.execCommand("copy"); } catch { /* Selection remains available. */ }
      if(done) selection.removeAllRanges();
    }
    $("span",copy).textContent=done ? "Email copied" : "Select and copy the email";
    clearTimeout(timer);
    timer=setTimeout(()=>$("span",copy).textContent="Copy email",3200);
  });
})();
