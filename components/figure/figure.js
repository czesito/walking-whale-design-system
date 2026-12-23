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
