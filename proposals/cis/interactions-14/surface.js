// The stage is attached to ordinary document scrolling. Timings affect ink,
// never the ability to follow a link, type or stop a movement.
const stage=id("stage"),surface=id("surface"),ocean=id("ocean"),letter=id("letter");
const intro=id("thought"),cue=id("cue"),dive=id("dive"),mast=id("mast");
const orb=id("orb"),chat=id("companion"),brush=id("motion");
const reduce=matchMedia("(prefers-reduced-motion: reduce)"),touch=matchMedia("(pointer: coarse)");
const chapters=["surface","thought","services","conversation","work","journal","contact"].map(id);
const navLinks=all("#mast nav a");
const axis=q=>({q,v:0,target:q}),x=axis(.714),y=axis(.43),shape=axis(0);
const cap=n=>Math.max(0,Math.min(1,n));
const smooth=(a,b,n)=>{const u=cap((n-a)/(b-a));return u*u*(3-2*u);};
function drift(a,dt,w,d=.79) {
 for(let left=dt;left>0;left-=1/120){
  const h=Math.min(1/120,left);
  a.v+=h*((a.target-a.q)*w*w-2*d*w*a.v);
  a.q+=h*a.v;
 }
}
const snap=a=>{a.q=a.target;a.v=0;};
let still=false,t=3.6,last=0,clock=0,sched=0,layout=0,p=0,live=false,dirty=true,shade=false;
let drag=null,frame=null,renderCost=0,hover=false,stopped=false,axisName="",chatStart;
const viewport=()=>mast.getBoundingClientRect().bottom;
const shortPage=()=>document.body.hasAttribute("data-flow");
const span=()=>Math.max(1,surface.offsetHeight-stage.offsetHeight);
const elevated=()=>!!document.querySelector('dialog[open]:not(#companion)');
function targetTop(node){
 if(node===surface)return 0;
 if(node===intro&&shortPage())return scrollY+intro.getBoundingClientRect().top-viewport();
 const at=node===intro?surface:node;
 return scrollY+at.getBoundingClientRect().top-viewport()+(node===intro?span():0);
}
function jump(node,focus=true){
 if(!node)return;
 if(node===intro)intro.inert=false;
 if(node===surface)letter.inert=false;
 if(focus){if(!node.hasAttribute("tabindex"))node.tabIndex=-1;node.focus({preventScroll:true});}
 const y=targetTop(node);
 scrollTo({top:Math.max(0,y),behavior:still?"instant":"smooth"});
 queue();
}
mast.addEventListener("ww:navigate",e=>{e.preventDefault();jump(e.detail.target);});
for(const a of all('a[href^="#"]')){
 if(a.closest("#mast,dialog")||a.classList.contains("ww-skip-link"))continue;
 a.addEventListener("click",e=>{
  if(e.altKey||e.shiftKey||e.metaKey||e.ctrlKey||e.defaultPrevented)return;
  const target=id(a.hash.slice(1));
  if(target){e.preventDefault();jump(target);}
 });
}
function showSection(n) {
 const dest=chapters[n].id;
 if(dest===axisName)return;
 axisName=dest;
 navLinks.forEach(a=>a.hash==="#"+dest?a.setAttribute("aria-current","location"):a.removeAttribute("aria-current"));
}
function opaque(el,value,dy) {
 const q=Number(value.toFixed(3));
 el.style.opacity=q;
 el.style.transform=dy?"translateY("+dy.toFixed(1)+"px)":"none";
 el.inert=q<.44;
}
// Keep the conversation in the right margin without putting it over text or controls.
let liftTimer=0;
const boundary=document.createRange();
function dock(){
 if(orb.hidden)return;
 const gap=Math.min(41.6,Math.max(9.6,innerWidth*.0212));
 const rects=[],right=innerWidth-gap,base=innerHeight-16;
 const horizon=Math.max(viewport()+8,base-Math.min(420,innerHeight*.61));
 const record=r=>{if(r.right>right-83&&r.top<base&&r.bottom>horizon&&r.width)rects.push(r);};
 for(const node of all("main :is(button,a,input,summary,p,h2,h3,blockquote,figcaption,legend,label,.ww-quotes__control),footer :is(a,p,span)")){
   if(node.closest("[inert]"))continue;
   const r=node.getBoundingClientRect();
   if(!r.width||r.right<right-83||r.top>base||r.bottom<horizon)continue;
   if(node.matches("a,button,input,label,summary,legend"))record(r);
   else{
     boundary.selectNodeContents(node);
     for(const row of boundary.getClientRects())record(row);
   }
 }
 let cost=Infinity,best=0,compact=false;
 for(const w of [innerWidth>760?76:58,46]){
  for(let lift=0;lift<=base-horizon;lift+=8){
   if(base-lift-w<viewport()+10)break;
   const hits=rects.filter(r=>r.right>=right-w-4&&r.bottom>=base-lift-w-5&&r.top<=base-lift+5);
   let value=lift+(w===46?58:0)+hits.length*1000;
   if(value<cost){cost=value;best=lift;compact=w===46;}
   if(!hits.length)break;
  }
 }
 // On a very dense mobile page keep a full tap target next to the menu.
 // Never cover a line of text just to keep the sphere at its preferred height.
 const parked=cost>=1000&&mast.dataset.mode==="compact";
 mast.toggleAttribute("data-room",parked);
 orb.toggleAttribute("data-parked",parked);
 if(parked){
   const r=one(".ww-chapters__trigger",mast).getBoundingClientRect();
   orb.style.setProperty("--menu",Math.round(innerWidth-r.left+5)+"px");
 }
 orb.toggleAttribute("data-compact",parked||compact);
 orb.style.setProperty("--lift",best+"px");
 const line=parked?viewport()-24:base-best-orb.clientHeight/2;
 shade=parked?mast.classList.contains("ww-chapters--dark"):line<id("conversation").getBoundingClientRect().top?p>.54:line>=id("contact").getBoundingClientRect().top;
 orb.toggleAttribute("data-dark",shade);
 dirty=true;request();
}
function place(){
 clearTimeout(liftTimer);liftTimer=setTimeout(dock,100);
}
function position(){
 if(!frame)return;
 const w=stage.getBoundingClientRect(),bar=viewport(),s=surface.getBoundingClientRect();
 const flow=shortPage();
 const slide=flow?cap((bar-s.top)/Math.max(1,letter.offsetHeight)*1.75-.75):cap((bar-s.top)/span());
 const level=still?Number(slide>.43):slide;
 if(level!==p){p=level;dirty=true;}
 live=w.bottom>0&&w.top<innerHeight;
 const a=smooth(.045,.36,p),b=smooth(.46,.846,p);
 opaque(letter,flow?1:1-a,flow||still?0:-30*a);opaque(intro,flow?1:b,flow||still?0:(1-b)*38);
 opaque(dive,flow?1:1-smooth(.02,.22,p),0);cue.toggleAttribute("hidden",p>.18);cue.setAttribute("visibility",p>.18?"hidden":"visible");
 ocean.tabIndex=p>.24?-1:0;
 const coords=chapters.map(n=>n.getBoundingClientRect().top);
 const paper=coords[3]<=bar+2&&coords[6]>bar+2;
 mast.classList.toggle("ww-chapters--dark",p>.63&&!paper);
 id("mark").hidden=p<.4;
 const now=coords.reduce((best,n,i)=>i>1&&n<bar+innerHeight*.21?i:best,p>.4?1:0);
 showSection(scrollY+innerHeight>=document.documentElement.scrollHeight-3?6:now);
 const line=orb.hasAttribute("data-parked")?bar-20:innerHeight-44;
 shade=line<coords[3]?p>.54:line>=coords[6];
 orb.toggleAttribute("data-dark",shade);
 const wasHidden=orb.hidden;
 orb.hidden=chat.open||elevated()||(!hasNotes&&p<.46);
 if(orb.hidden)mast.removeAttribute("data-room");
 else if(wasHidden)dock();
 else place();
 const note=["note-text","note-two","note-three"].filter(k=>id(k).getBoundingClientRect().top<bar+innerHeight*.24).pop()||"note-text";
 all(".ww-essay aside a").forEach(a=>a.hash==="#"+note?a.setAttribute("aria-current","location"):a.removeAttribute("aria-current"));
 request();
}
function measure(){
 const h=shortPage()?letter.offsetHeight:stage.clientHeight,w=stage.clientWidth;
 if(shortPage())stage.style.setProperty("--sea-height",h+"px");
 const rect=id("opening").getBoundingClientRect(),wrap=stage.getBoundingClientRect();
 const safeY=shortPage()?letter.offsetHeight-parseFloat(getComputedStyle(letter).paddingBottom):letter.offsetHeight-10;
 frame={w,h,keepY:safeY,left:rect.left-wrap.left,right:rect.right-wrap.left};
 cue.setAttribute("viewBox","0 0 "+w+" "+h);
 dirty=true;position();
}
function fitStage(){
 const reading=Math.ceil(intro.querySelector(".ww-chapter-page__inner").getBoundingClientRect().height+138);
 const old=stage.style.getPropertyValue("--extra-room");
 const need=letter.offsetHeight-parseFloat(getComputedStyle(letter).paddingBottom)+138;
 const isShort=innerHeight-viewport()<need;
 document.body.toggleAttribute("data-flow",isShort);
 const needed=Math.ceil(Math.max(522,reading,letter.offsetHeight+183));
 const measured=needed+"px";
 if(measured!==old){
  stage.style.setProperty("--extra-room",measured);
  document.body.style.setProperty("--extra-room",measured);
 }
 measure();
}
function queue(){if(!layout)layout=requestAnimationFrame(()=>{layout=0;position();});}
function pointer(crest){
 if(shortPage()||p>.18)return;
 const xx=frame.w*crest.x,yy=frame.h*crest.y;
 const dir=xx<frame.w*.51?1:-1;
 const roof=xx>frame.left-96&&xx<frame.right+96?frame.keepY+21:120;
 const base=Math.min(frame.h-38,Math.max(roof,yy-42));
 const end=xx+dir*132;
 const show=yy>roof+7&&base<frame.h-36&&end>4&&end<frame.w-4;
 cue.setAttribute("visibility",show?"visible":"hidden");
 if(!show)return;
 one("circle",cue).setAttribute("cx",xx);one("circle",cue).setAttribute("cy",yy);
 one("path",cue).setAttribute("d","M"+xx+" "+yy+"L"+(xx+dir*24)+" "+base+"H"+end);
 one("text",cue).setAttribute("x",xx+dir*78);one("text",cue).setAttribute("y",base-8);
}
function request(){
 if(!sched&&!document.hidden&&frame)sched=requestAnimationFrame(draw);
}
function draw(ms){
 sched=0;
 if(!frame||document.hidden)return;
 const waiting=elevated(),freeze=still||waiting;
 const dt=last?Math.min(.08,(ms-last)/1000):0;
 if(!dirty&&!freeze&&ms-clock<30){request();return;}
 clock=ms;last=ms;
 if(!freeze){t+=dt;drift(x,dt,drag?6.8:4.55);drift(y,dt,drag?6.8:4.55);drift(shape,dt,5.5);}
 else if(still){[x,y,shape].forEach(snap);}
 if(live&&(!freeze||dirty)){
  const start=performance.now();
  const {w,h,keepY,left,right}=frame;
  const scale=Math.min(devicePixelRatio||1,2.25,Math.sqrt(2230000/(w*h)));
  const f=sea.paint(ocean,{pure:true,time:t*.78,focus:cap(x.q),level:cap(y.q),progress:p,pressure:0,keepLeft:left,keepX:right,keepY:keepY*(1-smooth(.12,.61,p)),economy:still?0:renderCost>37?1:0},w,h,scale);
  pointer(f.crest);
  renderCost=renderCost*.87+(performance.now()-start)*.13;
  ocean.setAttribute("aria-valuenow",Math.round(100*cap(x.q)));
  ocean.dataset.depth=p.toFixed(3);
 }
 if(!orb.hidden||chat.open){
   const glyph=id(chat.open?"fluke":"ball");
   sea.sculpture(glyph,{t,reply:shape.q,look:x.q-.5,shade:!chat.open&&shade,hover:hover?.7:0,css:glyph.offsetWidth||64});
 }
 dirty=false;
 if(!freeze&&(live||!orb.hidden||chat.open))request();
}
function pause(){
 still=stopped||reduce.matches;
 document.body.toggleAttribute("data-paused",still);
 brush.setAttribute("aria-pressed",String(still));
 one("span",brush).textContent=reduce.matches?"減少動態":still?"繼續動態":"暫停動態";
 brush.disabled=reduce.matches;
 dirty=true;last=0;position();
}
brush.onclick=()=>{stopped=!stopped;pause();};
reduce.addEventListener?.("change",pause);
function change(a,b){
 x.target=cap(a);y.target=cap(b);
 if(still){snap(x);snap(y);}
 dirty=true;request();
}
const gesture=tactile=>{one("text",cue).textContent=tactile?"左右撥動水面":"移動滑鼠推浪";};
gesture(touch.matches);
ocean.addEventListener("keydown",e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const a=x.target,b=y.target;
 const to={ArrowLeft:[a-.09,b],ArrowRight:[a+.09,b],ArrowUp:[a,b-.13],ArrowDown:[a,b+.13],Home:[0,b],End:[1,b]}[e.key];
 if(to){e.preventDefault();change(...to);}
});
ocean.addEventListener("pointerdown",e=>{
 if(!e.isPrimary||e.pointerType==="mouse"||p>.2||e.button!==0)return;
 gesture(true);
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:x.q,b:y.q,lock:false};
});
stage.addEventListener("pointermove",e=>{
 if(!e.isPrimary||p>.2)return;
 if(e.pointerType==="mouse"){
  if(e.target.closest("form,a,button"))return;
  gesture(false);
  const rect=stage.getBoundingClientRect();
  return change((e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height);
 }
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.lock){
   if(Math.max(Math.abs(dx),Math.abs(dy))<8)return;
   if(Math.abs(dy)>Math.abs(dx)*.82){drag=null;return;}
   drag.lock=true;ocean.setPointerCapture(e.pointerId);
 }
 change(drag.a+dx/(frame.w*.72),drag.b+dy/(frame.h*.47));
});
for(const type of ["pointercancel","pointerup","lostpointercapture"])ocean.addEventListener(type,e=>{
 if(drag?.id!==e.pointerId)return;
 if(type==="pointerup"&&!drag.lock&&Math.abs(e.clientY-drag.y)<8){
   const rect=ocean.getBoundingClientRect();
   change((e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height);
 }
 drag=null;
});
orb.onpointerenter=()=>{hover=true;request();};orb.onpointerleave=()=>{hover=false;};
document.addEventListener("visibilitychange",()=>{
 if(document.hidden){cancelAnimationFrame(sched);sched=0;last=0;}else {dirty=true;queue();}
});
new MutationObserver(()=>{dirty=true;position();}).observe(document.body,{attributes:true,subtree:true,attributeFilter:["open"]});
addEventListener("scroll",queue,{passive:true});
addEventListener("resize",fitStage);
let sizeFrame=0;
const zoom=new ResizeObserver(()=>{
 if(!sizeFrame)sizeFrame=requestAnimationFrame(()=>{sizeFrame=0;fitStage();});
});
zoom.observe(mast);zoom.observe(letter);zoom.observe(intro.querySelector(".ww-chapter-page__inner"));
document.body.dataset.live="true";
pause();fitStage();
document.fonts.ready.then(()=>{fitStage();document.body.dataset.ready="true";});
