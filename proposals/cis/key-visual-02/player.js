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
 paused:motionQuery.matches,moved:false,aim:art.identity.focus,seconds:0,pressure:0,phase:0,pose:0,ink:false});
let view=defaults(),running=0,stamp=null,lastDraw=0,period=32;
let economy=0,overruns=0;
let duration=1,screenH=0,surfaceWidth=0,pressureTarget=0,underFinger=false;
let full={...art.identity},sceneTime=0,sceneStart=-1,dirty=true;
const proofCanvas=id=>el("art-"+id);
const routeName=k=>k==="AD"?"A＋D":"A";
const labelOf=(group,key)=>settings[group].find(r=>r[0]===String(key))?.[1]||"";
const stepOf=p=>p<.21?"0":p<.75?".46":"1";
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
 const options={route:view.route,under:view.under,hint:view.hint,life:view.life,progress:view.progress};
 if(current==="hint")options.progress=0;
 if(current==="under")options.route="AD";
 return options;
}
function getOptions(isFull){
 const options=isFull?{...full}:sampleSettings();
 return {...options,time:view.seconds,touch:view.touch,pressure:view.pressure,focus:view.focus,used:view.moved};
}
function measure(){
 if(journey.hidden)return;
 const old=duration;
 const y=window.scrollY;
 const w=journey.clientWidth;
 const available=window.innerHeight;
 const rotated=surfaceWidth&&Math.abs(surfaceWidth-w)>32;
 const changed=rotated||!surfaceWidth||Math.abs(available-screenH)>180;
 surfaceWidth=w;
 if(!screenH||changed)screenH=available;
 const trim=el("instrument").offsetHeight+el("below").offsetHeight+1;
 const height=Math.max(154,available-trim);
 camera.width=Math.round(w);camera.height=Math.round(height);
 duration=Math.round(Math.max(810,screenH*1.72));
 el("distance").setAttribute("height",Math.round(duration+.30*screenH));
 if(changed&&old>1&&y>0&&y<=old*1.16)window.scrollTo({top:duration*y/old,behavior:"instant"});
 follow();
}
function follow(){
 if(!journey.hidden){
  const n=clamp01(scrollY/duration);
  full.progress=motionQuery.matches&&view.paused?(n<.25?0:n<.685?.46:1):n;
  chooseView("depth",stepOf(full.progress));
  camera.setAttribute("data-depth",Math.round(full.progress*100));
 }
 redraw();
}
function seek(progress,instant=false){
 window.scrollTo({top:Math.round(duration*progress),behavior:instant||view.paused||motionQuery.matches?"instant":"smooth"});
 if(instant||view.paused||motionQuery.matches)follow();
}
function showJourney(initial=false){
 stopLoop();sceneStart=-1;
 const currentView=mode==="result"?chosen(state,art.identity):sampleSettings();
 full={...currentView,progress:initial?0:currentView.progress};
 journey.hidden=false;
 el("respond").textContent=initial?"填答":mode==="result"?"回覆":"回題目";
 chooseView("track",full.route);
 window.scrollTo({top:0,behavior:"instant"});
 const to=full.progress;measure();seek(to,true);
 if(!initial)camera.focus({preventScroll:true});
 updateState();redraw();
}
function finishJourney(keepPosition=false){
 if(journey.hidden)return;
 const bottom=el("bar").getBoundingClientRect().top;
 if(!keepPosition&&current!=="hint"&&current!=="presence")view.progress=current==="route"&&full.progress<.08?1:full.progress;
 journey.hidden=true;
 window.scrollTo({top:keepPosition?Math.max(0,-bottom):0,behavior:"instant"});
 if(!keepPosition)el(mode==="result"?"result-title":"title-"+current).focus({preventScroll:true});
 updateState();
}
function pausedStatus(){
 for(const b of all("[data-pause]")){
  set(b,view.paused?"播放":"暫停");
  b.setAttribute("aria-label",view.paused?"播放持續動態":"暫停持續動態");
 }
 el("life-notice").hidden=!view.paused;
 el("perform").hidden=view.paused;
}
function togglePause(paused){
 view.paused=paused;sceneStart=-1;
 if(paused){
  view.aim=view.focus;view.pressure=pressureTarget=0;
  view.phase=view.pose;
 }
 pausedStatus();follow();
}
function describe(c,x,p){
 const percent=Math.round(x*100);
 const description=percent+"%"+(p>.76?"，顯示英文主張":p>.16?"，在途中":"，在水面");
 c.setAttribute("aria-valuenow",percent);
 c.setAttribute("aria-valuetext",description);
}
function renderOcean(c,scene,isFull){
 const width=c.clientWidth;
 if(!width)return;
 const h=isFull?Math.max(154,innerHeight-el("instrument").offsetHeight-el("below").offsetHeight-1):
   width*(width<516?1.07:.65);
 const quality=Math.max(1,Math.min(2.25,devicePixelRatio||1));
 const dpr=Math.min(quality,Math.sqrt(2570000/(width*h)));
 const value=art.paint(c,{...scene,economy},width,h,dpr);
 describe(c,scene.focus,scene.progress);
 c.dataset.optics=value.depth>.5?(art.usingLight()?"gl":"canvas"):"surface";
}
function clock(dt,now){
 if(view.paused)return;
 view.seconds+=dt;
 // A short lag gives the displaced water mass, with no oscillatory spring.
 const speed=underFinger?16:6.4;
 view.focus+=(view.aim-view.focus)*(1-Math.exp(-speed*dt));
 if(Math.abs(view.focus-view.aim)<.0001)view.focus=view.aim;
 view.pressure+=(pressureTarget-view.pressure)*(1-Math.exp(-5*dt));
 if(sceneStart>=0){
  const t=(now-sceneStart)/1000;
  view.pose=t<1.42?0:t<3.52?1:t<6.15?2:0;
  if(t>=7.5)sceneStart=-1;
  chooseView("presence",view.pose);presenceCaption();
 }
 view.phase+=(view.pose-view.phase)*(1-Math.exp(-3.6*dt));
}
function draw(now){
 running=0;
 if(document.hidden)return;
 const main=sceneVisible(),c=proofCanvas(current);
 const box=c.getBoundingClientRect();
 const inSample=mode==="flow"&&box.width>0&&box.top<innerHeight&&box.bottom>barOffset();
 if(!main&&!inSample){stamp=null;return;}
 const interval=underFinger?16:period;
 if(!dirty&&now-lastDraw<interval){running=requestAnimationFrame(draw);return;}
 dirty=false;
 const start=performance.now();
 const delay=stamp==null?0:now-stamp;
 if(!view.paused&&delay>61&&delay<1100&&economy<2){
  if(++overruns>=4){economy++;overruns=0;camera.dataset.economy=economy;}
 }else if(delay<45)overruns=0;
 const dt=Math.min(.12,delay/1000);
 stamp=now;lastDraw=now;
 clock(dt,now);
 if(main)renderOcean(camera,getOptions(true),true);
 if(inSample){
  if(current==="presence"){
   const width=c.clientWidth;
   const compact=el("small-c");
   const compactW=compact.clientWidth||48;
   art.companion(compact,{phase:view.phase,seconds:view.seconds},compactW,compactW*.75,3);
   art.companion(c,{phase:view.phase,seconds:view.seconds,shade:view.ink},width,width*.68,Math.min(2.4,devicePixelRatio||1));
  }else renderOcean(c,getOptions(false),false);
 }
 // Never sacrifice lettering resolution to compensate for shader warm-up.
 const cost=performance.now()-start;
 if(!view.paused)period=cost>40?41:cost<21?32:period;
 if(!view.paused)running=requestAnimationFrame(draw);
}
function tap(c,e,down){
 const r=c.getBoundingClientRect();
 const x=clamp01((e.clientX-r.left)/r.width);
 view.aim=x;view.moved=true;
 if(view.paused)view.focus=x;
 pressureTarget=down&&!view.paused?.78:0;
 redraw();
}
function operate(c){
 let pointer=null,origin=null;
 function up(){
  pointer=null;origin=null;underFinger=false;pressureTarget=0;redraw();
 }
 c.addEventListener("pointerdown",e=>{
  if(e.pointerType==="touch"||!e.isPrimary||e.button!==0)return;
  pointer=e.pointerId;c.setPointerCapture(pointer);underFinger=true;tap(c,e,true);
 });
 c.addEventListener("pointermove",e=>{if(pointer===e.pointerId)tap(c,e,true);});
 for(const type of ["pointerup","pointercancel","lostpointercapture"])c.addEventListener(type,e=>{if(e.pointerId===pointer)up();});
 // A vertical first movement belongs to the page, including on the artwork.
 c.addEventListener("touchstart",e=>{
  if(e.touches.length!==1){up();return;}
  const p=e.touches[0];origin={x:p.clientX,y:p.clientY,drag:false};
 },{passive:true});
 c.addEventListener("touchmove",e=>{
  if(!origin||e.touches.length!==1)return;
  const p=e.touches[0];
  if(!origin.drag){
   const dx=Math.abs(p.clientX-origin.x),dy=Math.abs(p.clientY-origin.y);
   if(Math.max(dx,dy)<5)return;
   if(dx<=dy*1.18){up();return;}
   origin.drag=true;underFinger=true;
  }
  if(e.cancelable)e.preventDefault();tap(c,p,true);
 },{passive:false});
 c.addEventListener("touchend",e=>{
  if(origin&&e.changedTouches.length)tap(c,e.changedTouches[0],false);
  up();
 },{passive:true});
 c.addEventListener("touchcancel",up,{passive:true});
 c.addEventListener("keydown",e=>{
  if(!["ArrowRight","ArrowLeft","Home","End"].includes(e.key)||e.altKey||e.metaKey)return;
  e.preventDefault();
  const dx=e.shiftKey?.18:.04;
  view.aim=e.key==="Home"?0:e.key==="End"?1:clamp01(view.aim+dx*(e.key==="ArrowRight"?1:-1));
  if(view.paused)view.focus=view.aim;
  view.moved=true;redraw();
 });
}
operate(camera);
for(const q of items)if(q.id!=="presence")operate(proofCanvas(q.id));
addEventListener("scroll",follow,{passive:true});
addEventListener("resize",()=>{measure();redraw();});
document.addEventListener("visibilitychange",()=>{
 if(document.hidden){stopLoop();sceneStart=-1;}
 else redraw();
});
motionQuery.addEventListener?.("change",()=>togglePause(motionQuery.matches));
for(const b of all("[data-pause]"))b.onclick=()=>togglePause(!view.paused);
el("respond").onclick=()=>finishJourney();
