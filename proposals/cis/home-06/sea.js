// Physical seconds. With no touch in progress keep both velocity and the
// displaced surface. Damping brings the crest to rest slowly.
function integrate(a,dt,n,d){
 for(let left=dt;left>0;left-=1/120){
  const h=Math.min(left,1/120);
  a.v+=h*((a.goal-a.q)*n*n-2*n*d*a.v);
  a.q+=a.v*h;
 }
}
const settle=a=>{a.v=0;a.q=a.goal;};
const rise=register(paper,{opacity:1,transform:"none"},{opacity:0,transform:"translateY(-42px)"});
const up=register(intro,{opacity:0,transform:"translateY(45px)"},{opacity:1,transform:"none"});
const cue=register(el("dive-cue"),{opacity:1},{opacity:0});
function measurement(){
 const lock=el("lock"),rect=overlay(el("entrance")),area=overlay(lock);
 const w=stage.clientWidth,h=stage.clientHeight;
 pulse.measure={w,h,keepX:rect.right,keepY:lock.offsetTop+lock.offsetHeight,left:rect.left,right:rect.right,center:area.x+area.width/2};
 leader.setAttribute("viewBox","0 0 "+w+" "+h);
 pulse.waterTime=-1;request();
}
function inputMode(touch){
 put($("text",leader),touch?"Sweep sideways":"Move anywhere");
 const label=touch?"Swipe up to dive":"Scroll to dive";
 const first=el("dive").firstChild;
 if(first.nodeType===3&&first.textContent!==label)first.textContent=label;
}
let onBook="";
function follow(){
 const top=overlay(travel).top,p=cap(-top/diveDistance());
 const level=pulse.paused?Number(p>.47):p;
 const changed=level!==pulse.progress;
 pulse.progress=level;
 pulse.live=overlay(stage).bottom>0&&top<innerHeight;
 if(changed)pulse.waterTime=-1;
 rise(slope(.035,.38,level));up(slope(.49,.86,level));cue(slope(.01,.19,level));
 paper.inert=level>.24||pulse.active;
 el("dive-cue").inert=level>.19;
 ocean.tabIndex=level>.19?-1:0;
 intro.inert=level<.68;
 leader.toggleAttribute("hidden",level>.17||pulse.active);
 const spans=chapters.map(n=>overlay(n));
 const pale=y=>y>=spans[2].top&&y<spans[5].top;
 const fixed=level>.42;
 mast.classList.toggle("ww-fw__dark",fixed&&!pale(mast.offsetHeight+3));
 mast.toggleAttribute("data-fixed",fixed);
 el("brand").hidden=!fixed;
 let label="";
 if(fixed)label=chapterIds[spans.reduce((last,r,i)=>r.top<Math.min(innerHeight*.38,235)?i:last,0)];
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)label="contact";
 if(label!==onBook){
  for(const a of all("#desktop a")){
   if(a.hash==="#"+label)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current");
  }
  onBook=label;
 }
 const show=!pulse.active&&(level>.39||pulse.entries.length>0);
 if(show&&float.hidden)reveal(float);
 float.hidden=!show;
 pulse.shade=level>.40&&!pale(innerHeight-57);
 float.toggleAttribute("data-night",pulse.shade);
 if(show)avoidControls();
 if(show||pulse.active||pulse.live)request();
}
function placeSignal(crest){
 const {w,h,keepY,left,right}=pulse.measure;
 const x=Math.max(10,Math.min(w-10,w*crest.x)),y=crest.y*h;
 const fromLeft=x>w*.51,dx=fromLeft?-1:1;
 const elbow=x+dx*28,tip=x+dx*150;
 const likelyUnder=Math.min(x,tip)<right+8&&Math.max(x,tip)>left-8;
 let base=y-44;
 if(likelyUnder&&base<keepY+24){
  if(y>=keepY+30)base=keepY+24;
  else base=Math.min(y-38,keepY-78);
 }
 const title=overlay($("h1",el("lock")));
 const overTitle=base>title.top-12&&base<title.bottom+26&&Math.max(x,tip)>title.left-8&&Math.min(x,tip)<title.right+8;
 const blocked=(base>h-48&&Math.min(x,tip)<218)||base>h-16||y<90||base<83||overTitle;
 leader.setAttribute("visibility",blocked?"hidden":"visible");
 const dot=$("circle",leader);
 dot.setAttribute("cx",x);dot.setAttribute("cy",y);
 $("path",leader).setAttribute("d","M"+x+" "+y+"L"+elbow+" "+base+"H"+tip);
 const word=$("text",leader);
 word.setAttribute("x",(elbow+tip)*.5);
 word.setAttribute("y",base-9);
 word.setAttribute("text-anchor","middle");
}
function paintSea(){
 if(!pulse.measure||!pulse.live)return;
 const {w,h,keepX,keepY,left}=pulse.measure;
 if(!w||!h)return;
 const dpr=Math.min(devicePixelRatio||1,2.45,Math.sqrt(2380000/(w*h)));
 const result=sea.paint(ocean,{...sea.identity,pure:true,focus:cap(pulse.x.q),level:cap(pulse.y.q),pressure:pulse.power.q,
  progress:pulse.progress,keepX,keepLeft:left,keepY:keepY*(1-slope(.12,.61,pulse.progress)),
  time:pulse.now*.79,economy:pulse.economy},w,h,dpr);
 if(pulse.progress<.18)placeSignal(result.crest);
 ocean.dataset.depth=pulse.progress.toFixed(3);
 ocean.dataset.origin=pulse.x.q.toFixed(3);
 ocean.dataset.row=result.cut.i;
 ocean.setAttribute("aria-valuenow",Math.round(100*cap(pulse.x.q)));
}
function paintFigure(){
 const canvas=el(pulse.active?"tail":"orb");
 if(!active(canvas))return;
 sea.sculpture(canvas,{t:pulse.now,reply:pulse.turn.q,acting:pulse.flare,look:pulse.x.q-.5,
  hover:pulse.hover?.75:0,shade:!pulse.active&&pulse.shade,css:canvas.offsetWidth});
}
function request(){
 if(!pulse.tick&&!document.hidden)pulse.tick=requestAnimationFrame(frame);
}
function stop(){
 if(pulse.tick)cancelAnimationFrame(pulse.tick);
 pulse.tick=pulse.at=0;
}
function frame(t){
 pulse.tick=0;
 if(document.hidden)return;
 const diff=pulse.at?t-pulse.at:0;
 if(!pulse.paused&&diff&&diff<(pulse.drag?14:27)&&pulse.waterTime>0){request();return;}
 const dt=Math.min(.12,diff/1000);
 pulse.at=t;
 if(enabled()){
  pulse.now+=dt;
  for(const a of [pulse.x,pulse.y])integrate(a,dt,pulse.drag?6.85:4.7,.735);
  integrate(pulse.power,dt,4.4,.84);integrate(pulse.turn,dt,4.58,.85);pulse.flare*=Math.exp(-dt*1.8);
  if(pulse.live&&diff>62&&diff<600&&pulse.economy<2&&++pulse.count>6){pulse.economy++;pulse.count=0;}
  if(diff<43)pulse.count=0;
 }else settle(pulse.turn);
 if(pulse.live&&(pulse.waterTime===-1||pulse.paused||t-pulse.waterTime>=(pulse.active?48:24))){
  paintSea();pulse.waterTime=t;
 }
 paintFigure();
 if(enabled()&&(pulse.live||pulse.active||!float.hidden))request();
}
function pause(on){
 pulse.paused=on;
 if(on){
  endPassage();
  for(const a of [pulse.x,pulse.y,pulse.power]){a.goal=a.q;a.v=0;}
  pulse.flare=0;settle(pulse.turn);
 }
 document.body.toggleAttribute("data-paused",on);
 put(el("motion-word"),on?"Play":"Pause");put(el("menu-motion"),on?"Play motion":"Pause motion");
 el("motion").setAttribute("aria-label",on?"Play motion":"Pause motion");set(el("motion"),on);
 for(const a of document.getAnimations?.()||[]){
  if(a.effect?.target?.closest?.("#column,#meeting")&&a.playState==="running"&&Number.isFinite(a.effect.getComputedTiming().endTime))a.finish();
 }
 follow();request();
}
function aim(x,y){
 pulse.x.goal=cap(x);pulse.y.goal=cap(y);
 if(pulse.paused){settle(pulse.x);settle(pulse.y);}
 request();
}
function initWater(){
 ocean.addEventListener("keydown",e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  const x=pulse.x.goal,y=pulse.y.goal;
  const target={ArrowLeft:[x-.08,y],ArrowRight:[x+.08,y],ArrowUp:[x,y-.12],ArrowDown:[x,y+.12],Home:[0,y],End:[1,y]}[e.key];
  if(target){e.preventDefault();aim(...target);}
 });
 let xy="";
 const touchLike=e=>e.pointerType==="touch"||e.pointerType==="pen";
 inputMode(coarse.matches);
 stage.addEventListener("pointerdown",e=>{
  if(!e.isPrimary||e.button!==0||!touchLike(e)||e.target!==ocean)return;
  inputMode(true);
  pulse.drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:pulse.x.q,b:pulse.y.q,lock:false,vertical:false};
 });
 stage.addEventListener("pointermove",e=>{
  if(!e.isPrimary)return;
  const b=overlay(stage);
  if(!touchLike(e)){
   const at=e.clientX+" "+e.clientY;
   if(at===xy)return;
   xy=at;
   if(!e.target.closest("input,textarea,a,button")){
    inputMode(false);aim((e.clientX-b.x)/b.width,(e.clientY-b.y)/b.height);
   }
   return;
  }
  const d=pulse.drag;
  if(!d||d.id!==e.pointerId||d.vertical)return;
  const dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(!d.lock){
   if(Math.hypot(dx,dy)<7)return;
   if(Math.abs(dy)>Math.abs(dx)){d.vertical=true;return;}
   d.lock=true;ocean.setPointerCapture(e.pointerId);pulse.power.goal=.33;
  }
  aim(d.a+dx/(b.width*.75),d.b+dy/(b.height*.47));
 });
 for(const k of ["lostpointercapture","pointerup","pointercancel"])stage.addEventListener(k,e=>{
  const d=pulse.drag;
  if(!d||d.id!==e.pointerId)return;
  if(k==="pointerup"&&!d.lock&&!d.vertical&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<7){
   const b=overlay(stage);aim((e.clientX-b.x)/b.width,(e.clientY-b.y)/b.height);
  }
  pulse.drag=null;pulse.power.goal=0;request();
 });
 el("motion").onclick=el("menu-motion").onclick=()=>pause(!pulse.paused);
 prefers.addEventListener?.("change",e=>pause(e.matches));
 addEventListener("scroll",follow,{passive:true});
 document.addEventListener("visibilitychange",()=>document.hidden?stop():follow());
 const resize=()=>{measurement();follow();};
 if("ResizeObserver" in window){
  const obs=new ResizeObserver(resize);
  for(const n of [stage,el("lock"),el("services"),el("conversation"),el("work"),el("people")])obs.observe(n);
 }
 addEventListener("resize",resize);measurement();inputMode(coarse.matches);pause(prefers.matches);
}

// Reserve the lower right for the guide. Only after scrolling has settled,
// move it a short distance if it would hide a button at this exact width.
let checkTimer=0;
function avoidControls(){
 clearTimeout(checkTimer);
 checkTimer=setTimeout(restingPlace,110);
}
function restingPlace(){
 if(float.hidden||pulse.active)return;
 const {left,height}=overlay(float);
 const bottom=innerHeight-(parseFloat(getComputedStyle(float).bottom)||16);
 const rects=all("#services button:not([data-layer]),#services [data-layer][aria-pressed=true] svg,#catalogue summary,#services a,#conversation button,#work button,#people summary>svg,#contact button,#contact a").filter(n=>!n.hidden&&active(n))
  .map(overlay).filter(r=>r.right>left-5&&r.top<bottom&&r.bottom>bottom-210);
 const cost=(lift)=>rects.reduce((sum,b)=>{
  const hi=Math.min(bottom-lift,b.bottom+4),lo=Math.max(bottom-lift-height,b.top-4);
  return sum+Math.max(0,hi-lo);
 },0)+lift*.24;
 const offset=[0,42,78,118].filter(y=>bottom-y-height>headerHeight()).sort((a,b)=>cost(a)-cost(b))[0]||0;
 float.dataset.lift=offset;
 const y=bottom-height/2-offset;
 pulse.shade=pulse.progress>.4&&(overlay(el("conversation")).top>y||overlay(el("contact")).top<=y);
 float.toggleAttribute("data-night",pulse.shade);request();
}
