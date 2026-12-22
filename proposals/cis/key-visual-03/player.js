// One clock for the full composition and the small proofs. Scroll remains
// native. No wheel events, scrolling timers, drag libraries or snap points.
const el=id=>document.getElementById(id);
const $=(selector,parent=document)=>parent.querySelector(selector);
const all=(selector,parent=document)=>Array.from(parent.querySelectorAll(selector));
const set=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
const clamp01=v=>Math.max(0,Math.min(1,v));
const motionQuery=matchMedia("(prefers-reduced-motion: reduce)");
const camera=el("ocean"),journey=el("journey");
const defaults=()=>({...art.identity,touch:matchMedia("(pointer: coarse)").matches,
 paused:motionQuery.matches,moved:false,aim:art.identity.focus,aimY:art.identity.level,
 seconds:0,pressure:0,trace:false});
let view=defaults(),running=0,stamp=null,lastDraw=0,period=32;
let economy=0,overruns=0;
let stride=1,screenH=0,surfaceWidth=0,pressureTarget=0,underFinger=false;
let full={...art.identity},dirty=true;
const handles=new WeakMap();
const proofCanvas=id=>el("art-"+id);
const stepOf=p=>p<.25?"0":p<.68?".46":String(Math.round(p));
const barOffset=()=>el("bar").offsetHeight;
const sceneVisible=()=>!journey.hidden&&el("frame").getBoundingClientRect().bottom>16;
function chooseView(k,value){
 for(const b of all('[data-select="'+k+'"]')){
  const selected=b.dataset.val===String(value);
  if(b.getAttribute("aria-pressed")!==String(selected))b.setAttribute("aria-pressed",String(selected));
 }
}
function stopLoop(){
 if(running)cancelAnimationFrame(running);
 running=0;stamp=null;
}
function redraw(){
 dirty=true;
 if(!document.hidden&&!running)running=requestAnimationFrame(draw);
}
function sampleSettings(){
 const {voice,promise,cover,cut,paper,progress}=view;
 return {voice,promise,cover,cut,paper,progress};
}
function getOptions(isFull){
 const o=isFull?full:sampleSettings();
 return {...o,trace:view.trace&&current==="cut"&&mode==="flow",time:view.seconds,
  touch:view.touch,pressure:view.pressure,focus:view.focus,level:view.level,held:underFinger,used:view.moved};
}
const room=()=>Math.max(152,innerHeight-el("instrument").offsetHeight-el("below").offsetHeight-1);
function measure(){
 if(journey.hidden)return;
 const old=stride,y=window.scrollY,w=journey.clientWidth;
 const changed=!surfaceWidth||Math.abs(surfaceWidth-w)>32||Math.abs(innerHeight-screenH)>180;
 surfaceWidth=w;
 if(!screenH||changed)screenH=innerHeight;
 camera.width=w;camera.height=room();
 stride=Math.max(276,Math.round(screenH*.68));
 el("distance").setAttribute("height",Math.round(stride*3+screenH*.34));
 if(changed&&old>1&&y>0&&y<=old*3.35)window.scrollTo({top:stride*y/old,behavior:"instant"});
 follow();
}
function follow(){
 if(!journey.hidden){
  const p=3*clamp01(scrollY/(3*stride));
  full.progress=motionQuery.matches&&view.paused?Number(stepOf(p)):p;
  chooseView("depth",stepOf(full.progress));
  set(el("full-title"),sectionName(full.progress));
  camera.dataset.depth=Math.round(full.progress*100);
 }
 redraw();
}
function seek(progress,instant=false){
 const jump=instant||view.paused||motionQuery.matches;
 window.scrollTo({top:Math.round(stride*progress),behavior:jump?"instant":"smooth"});
 if(jump)follow();
}
function showJourney(initial=false){
 stopLoop();
 const o=mode==="result"?chosen(state,art.identity,innerWidth<740):sampleSettings();
 const dest=initial?0:mode==="result"?resultProgress:o.progress;
 full={...o,progress:dest};
 journey.hidden=false;
 el("respond").textContent=initial?"填答":mode==="result"?"回覆":"回題目";
 window.scrollTo({top:0,behavior:"instant"});
 measure();seek(dest,true);
 if(!initial)camera.focus({preventScroll:true});
 updateState();redraw();
}
function finishJourney(keepPosition=false){
 if(journey.hidden)return;
 const bottom=el("bar").getBoundingClientRect().top;
 journey.hidden=true;
 window.scrollTo({top:keepPosition?Math.max(0,-bottom):0,behavior:"instant"});
 if(!keepPosition)el(mode==="result"?"result-title":"title-"+current).focus({preventScroll:true});
 updateState();redraw();
}
function pausedStatus(){
 for(const b of all("[data-pause]")){
  set(b,view.paused?"播放":"暫停");
  b.setAttribute("aria-label",view.paused?"播放持續動態":"暫停持續動態");
 }
}
function togglePause(paused){
 view.paused=paused;
 if(paused){view.aim=view.focus;view.aimY=view.level;view.pressure=pressureTarget=0;}
 pausedStatus();follow();
}
function renderOcean(c,scene,isFull){
 const width=c.clientWidth;
 if(!width)return;
 const wide=width>491;
 const w=isFull?width:wide?960:420;
 const h=isFull?room():wide?590:514;
 const quality=Math.max(1,Math.min(2.25,devicePixelRatio||1));
 const dpr=Math.min(quality*width/w,Math.sqrt(2570000/(w*h)));
 const value=art.paint(c,{...scene,economy},w,h,dpr);
 const x=Math.round(scene.focus*100),y=Math.round(scene.level*100);
 c.setAttribute("aria-valuenow",x);
 c.setAttribute("aria-valuetext","水平 "+x+"%，垂直 "+y+"%，"+sectionName(scene.progress));
 c.dataset.level=y;
 c.dataset.slice=value.cut.i;
 c.dataset.optics=value.dive>.5?(art.usingLight()?"gl":"canvas"):"surface";
 handles.set(c,{grip:value.handle,w,h});
 if(value.handle){
  const {x,y}=value.handle;c.dataset.handle=Math.round(x*width/w)+","+Math.round(y*width/w);
 }else delete c.dataset.handle;
}
function clock(dt){
 if(view.paused)return;
 view.seconds+=dt;
 const t=1-Math.exp(-(underFinger?15:8.5)*dt);
 view.focus+=(view.aim-view.focus)*t;
 view.level+=(view.aimY-view.level)*t;
 view.pressure+=(pressureTarget-view.pressure)*(1-Math.exp(-5*dt));
}
function draw(now){
 running=0;
 if(document.hidden)return;
 const main=sceneVisible(),c=proofCanvas(current);
 const box=c?.getBoundingClientRect();
 const inSample=mode==="flow"&&box?.width>0&&box.top<innerHeight&&box.bottom>barOffset();
 if(!main&&!inSample){stamp=null;return;}
 const interval=underFinger?16:period;
 if(!dirty&&now-lastDraw<interval){running=requestAnimationFrame(draw);return;}
 dirty=false;
 const start=performance.now();
 const delay=stamp==null?0:now-stamp;
 if(!view.paused&&delay>61&&delay<1100&&economy<2){
  if(++overruns>=4){economy++;overruns=0;camera.dataset.economy=economy;}
 }else if(delay<45)overruns=0;
 stamp=now;lastDraw=now;
 clock(Math.min(.12,delay/1000));
 if(main)renderOcean(camera,getOptions(true),true);
 if(inSample)renderOcean(c,getOptions(false),false);
 const cost=performance.now()-start;
 if(!view.paused)period=cost>40?41:cost<21?32:period;
 if(!view.paused)running=requestAnimationFrame(draw);
}
function aim(x,y,held=false){
 view.aim=clamp01(x);view.aimY=clamp01(y);view.moved=true;
 if(view.paused){view.focus=view.aim;view.level=view.aimY;}
 pressureTarget=held&&!view.paused?.44:0;
 redraw();
}
function hitLeader(c,e){
 const frame=handles.get(c);
 if(!frame?.grip)return false;
 const r=c.getBoundingClientRect(),q=r.width/frame.w;
 const {x,y,u,v,to}=frame.grip;
 const a=(e.clientX-r.left)/q,b=(e.clientY-r.top)/q;
 const t=clamp01(((a-x)*(u-x)+(b-y)*(v-y))/((u-x)**2+(v-y)**2));
 const onLine=Math.hypot(a-x-(u-x)*t,b-y-(v-y)*t)*q<28;
 const onText=a>Math.min(u,to)-11/q&&a<Math.max(u,to)+11/q&&(b-v)*q>-32&&(b-v)*q<16;
 return onText||onLine||Math.hypot(a-x,b-y)*q<35;
}
function operate(c){
 let pointer=null,origin=null;
 function up(){
  pointer=null;origin=null;underFinger=false;pressureTarget=0;redraw();
 }
 function move(e,down){
  const r=c.getBoundingClientRect();
  if(origin?.grip){
   aim(origin.f+(e.clientX-origin.x)/r.width,origin.l+(e.clientY-origin.y)/(.47*r.height),down);
  }else aim((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,down);
 }
 c.addEventListener("pointerdown",e=>{
  if(e.pointerType==="touch"||!e.isPrimary||e.button!==0)return;
  pointer=e.pointerId;c.setPointerCapture(pointer);underFinger=true;move(e,true);
 });
 c.addEventListener("pointermove",e=>{
  if(e.pointerType!=="touch"&&e.isPrimary)move(e,pointer===e.pointerId);
 });
 for(const type of ["pointerup","pointercancel","lostpointercapture"])c.addEventListener(type,e=>{if(e.pointerId===pointer)up();});
 // Resolve a single gesture at its origin. Leave vertical travel and
 // multi-touch to the browser outside the visible leader.
 c.addEventListener("touchstart",e=>{
  if(e.touches.length!==1){up();return;}
  const p=e.touches[0];
  origin={x:p.clientX,y:p.clientY,drag:false,grip:hitLeader(c,p),f:view.focus,l:view.level};
 },{passive:true});
 c.addEventListener("touchmove",e=>{
  if(!origin||e.touches.length!==1)return;
  const p=e.touches[0];
  if(!origin.drag){
   const dx=Math.abs(p.clientX-origin.x),dy=Math.abs(p.clientY-origin.y);
   if(!origin.grip&&dx<=dy*1.18){up();return;}
   if(!e.cancelable){up();return;}
   origin.drag=true;underFinger=true;
  }
  if(e.cancelable)e.preventDefault();
  move(p,true);
 },{passive:false});
 c.addEventListener("touchend",e=>{
  if(origin&&e.changedTouches.length)move(e.changedTouches[0],false);
  up();
 },{passive:true});
 c.addEventListener("touchcancel",up,{passive:true});
 c.addEventListener("keydown",e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return;
  const dy=e.shiftKey&&["ArrowUp","ArrowDown"].includes(e.key);
  if(!dy&&!["ArrowRight","ArrowLeft","Home","End"].includes(e.key))return;
  e.preventDefault();
  if(dy)aim(view.aim,view.aimY+(e.key==="ArrowUp"?-.08:.08));
  else aim(e.key==="Home"?0:e.key==="End"?1:view.aim+(e.shiftKey?.18:.04)*(e.key==="ArrowRight"?1:-1),view.aimY);
 });
}
operate(camera);
for(const q of items)if(proofCanvas(q.id))operate(proofCanvas(q.id));
addEventListener("scroll",follow,{passive:true});
addEventListener("resize",()=>{measure();redraw();});
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopLoop();else redraw();});
motionQuery.addEventListener?.("change",()=>togglePause(motionQuery.matches));
for(const b of all("[data-pause]"))b.onclick=()=>togglePause(!view.paused);
el("respond").onclick=()=>finishJourney();
