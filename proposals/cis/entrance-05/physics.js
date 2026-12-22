// Use a spring with a retained velocity on each axis. Vertical-first
// gestures belong to the page. A horizontal sweep can then steer both axes.
const spring=(x,v=0)=>({x,v,target:x});
function advanceSpring(body,dt,frequency=4.9,damping=.72){
 for(let rest=dt;rest>0;rest-=1/120){
  const step=Math.min(rest,1/120);
  body.v+=step*((body.target-body.x)*frequency*frequency-2*damping*frequency*body.v);
  body.x+=step*body.v;
 }
}
const water=el("water");
const life={
 x:spring(.716),y:spring(.462),pressure:spring(0),tilt:spring(0),pose:spring(0),hover:spring(0),
 time:0,last:0,tick:0,paused:motion.matches,depth:0,goal:0,dive:null,drag:null,pulse:0,lastSea:-1,
 awake:true,economy:0,slow:0
};
function stop(){
 if(life.tick)cancelAnimationFrame(life.tick);
 life.last=life.tick=0;
}
function request(){
 if(active()&&!life.tick&&(life.awake||magnifier.open))life.tick=requestAnimationFrame(frame);
}
const snap=s=>{s.x=s.target;s.v=0;};
function impulse(x,y){
 life.x.target=clamp(x);life.y.target=clamp(y);
 life.tilt.target=life.x.target-.5;
 if(life.paused){[life.x,life.y,life.tilt].forEach(snap);life.lastSea=-1;}
 request();
}
function measurement(){
 const w=stage.clientWidth,h=stage.clientHeight;
 const area=stage.getBoundingClientRect();
 const block=el("lock").getBoundingClientRect();
 const keepY=Math.min(h*.795,block.bottom-area.top-48);
 return {w,h,keepY,keepX:block.right-area.left};
}
function paintSea(){
 const {w,h,keepY,keepX}=measurement();
 if(!w||!h)return;
 const dpr=Math.min(2.15,devicePixelRatio||1,Math.sqrt(2100000/(w*h)));
 const out=sea.paint(water,{...sea.identity,pure:true,progress:life.depth,
  focus:clamp(life.x.x),level:clamp(life.y.x),time:life.time*.74,
  pressure:life.pressure.x,economy:life.economy,keepX,keepY},w,h,dpr);
 water.dataset.focus=life.x.x.toFixed(3);
 water.dataset.depth=life.depth.toFixed(3);
 water.dataset.line=out.cut.i;
}
const magnifier=el("study-forms");
const figures=all("[data-species]").map(b=>({b,canvas:$("canvas",b),p:spring(0)}));
const tintButton=el("invert");
function studyFigures(dt=0){
 const dark=el("shapes").classList.contains("ww-fw__dark");
 for(const {b,p,canvas} of figures){
  if(life.paused)snap(p);else advanceSpring(p,dt,4.2,.77);
  sea.sculpture(canvas,{shape:b.dataset.species,t:life.time,shade:dark,large:true,reply:p.x});
 }
 put(el("turn-all"),figures.every(f=>f.p.target)?"回到等待":"一起接話");
 put(el("freeze"),life.paused?"播放":"暫停");
}
function turnTo(f,state){
 f.p.target=Number(state);press(f.b,state);
 put($("small",f.b),state?"接話中":"等待中");
}
for(const f of figures)f.b.onclick=()=>{turnTo(f,!f.p.target);studyFigures();request();};
el("turn-all").onclick=()=>{
 const activate=!figures.every(f=>f.p.target);
 for(const f of figures)turnTo(f,activate);
 studyFigures();request();
};
tintButton.onclick=()=>{
 const dark=el("shapes").classList.toggle("ww-fw__dark");
 put(tintButton,dark?"淺色底":"深色底");press(tintButton,dark);studyFigures();
};
function magnify(){
 if(!magnifier.open)magnifier.showModal();
 magnifier.scrollTop=0;studyFigures();request();
}
el("freeze").onclick=()=>{pause(!life.paused);studyFigures();};
el("loupe").onclick=magnify;
magnifier.onclose=()=>{drawStill();};
function paintFigures(){
 for(const n of eyes()){
  if(!visible(n))continue;
  const head=n.dataset.figure==="header",tiny=n.offsetWidth<68;
  const dark=head?settings.room==="deep":life.depth>.56;
  sea.sculpture(n,{t:life.time,look:life.tilt.x,reply:life.pose.x,hover:life.hover.x,
   shape:settings.body,small:tiny,shade:dark,acting:life.pulse});
 }
}
function drawStill(){
 if(mode!=="show")return;
 if(life.paused)[life.pose,life.hover].forEach(snap);
 paintSea();paintFigures();request();
}
function frame(stamp){
 life.tick=0;
 if(!active()||(!life.awake&&!magnifier.open))return;
 const ms=life.last?stamp-life.last:0;
 if(!life.paused&&ms>0&&ms<(life.drag||life.dive?14:28)){request();return;}
 const dt=Math.min(.12,ms/1000);
 life.last=stamp;
 if(!life.paused){
  life.time+=dt;
  const freq=life.drag?6.6:4.75;
  advanceSpring(life.x,dt,freq,.69);advanceSpring(life.y,dt,freq,.74);
  advanceSpring(life.pressure,dt,4.5,.81);advanceSpring(life.tilt,dt,3.9,.88);
  advanceSpring(life.hover,dt,5.4,.86);advanceSpring(life.pose,dt,4.5,.87);
  life.pulse*=Math.exp(-dt*1.81);
  if(ms>68&&ms<650&&life.economy<2&&++life.slow>=6){life.economy++;life.slow=0;}
  if(ms<44)life.slow=0;
 }
 if(magnifier.open){
  studyFigures(dt);
  if(!life.paused)request();
  return;
 }
 if(life.dive){
  const v=life.paused?1:clamp((stamp-life.dive.start)/1290);
  const d=v*v*(3-2*v);
  life.depth=life.dive.from+(life.goal-life.dive.from)*d;
  stage.toggleAttribute("data-depth",life.depth>.56);
  stage.toggleAttribute("data-crossing",v<1);
  if(v>=1){life.dive=null;life.depth=life.goal;drawState();}
 }
 if(life.lastSea<0||life.paused||life.dive||stamp-life.lastSea>=(!chat.hidden?64:26)){
  paintSea();life.lastSea=stamp;
 }
 paintFigures();
 if(!life.paused)request();
}
function immerse(to,animate=true){
 life.goal=Number(to);
 const actual=life.goal===1;
 press(el("dive"),actual);put(el("dive"),actual?"回水面":"看水下");
 if(animate&&!life.paused&&Math.abs(life.depth-life.goal)>.01){
  life.dive={start:performance.now(),from:life.depth};
  stage.toggleAttribute("data-crossing",true);
 }else{
  life.depth=life.goal;life.dive=null;
  stage.toggleAttribute("data-depth",actual);stage.removeAttribute("data-crossing");
 }
 drawState();drawStill();
}
function pause(on){
 life.paused=on;life.pulse=0;
 if(on){
  finishFlight();
  for(const s of [life.x,life.y,life.pressure,life.tilt,life.hover]){s.v=0;s.target=s.x;}
  if(life.dive)immerse(life.goal,false);
 }
 document.body.toggleAttribute("data-paused",on);
 press(el("pause"),on);put(el("pause"),on?"播放":"暫停");
 el("pause").setAttribute("aria-label",on?"播放動態":"暫停動態");
 drawStill();
}
water.addEventListener("pointerdown",e=>{
 if(!e.isPrimary||e.pointerType==="mouse"||e.button!==0)return;
 life.drag={id:e.pointerId,sx:e.clientX,sy:e.clientY,x:life.x.x,y:life.y.x,locked:false,vertical:false};
});
let lastMouse="";
water.addEventListener("pointermove",e=>{
 if(!e.isPrimary)return;
 const b=water.getBoundingClientRect();
 if(e.pointerType==="mouse"){
  const pos=e.clientX+" "+e.clientY;
  if(lastMouse===pos)return;
  lastMouse=pos;
  impulse((e.clientX-b.x)/b.width,(e.clientY-b.y)/b.height);return;
 }
 const d=life.drag;
 if(!d||d.id!==e.pointerId||d.vertical)return;
 const dx=e.clientX-d.sx,dy=e.clientY-d.sy;
 if(!d.locked){
  if(Math.hypot(dx,dy)<7)return;
  if(Math.abs(dy)>Math.abs(dx)){d.vertical=true;return;}
  d.locked=true;water.setPointerCapture(e.pointerId);life.pressure.target=.32;
 }
 impulse(d.x+dx/(b.width*.77),d.y+dy/(b.height*.48));
});
for(const k of ["pointerup","pointercancel","lostpointercapture"])water.addEventListener(k,e=>{
 const d=life.drag;
 if(!d||d.id!==e.pointerId)return;
 if(k==="pointerup"&&!d.locked&&!d.vertical&&Math.hypot(e.clientX-d.sx,e.clientY-d.sy)<8){
  const b=water.getBoundingClientRect();impulse((e.clientX-b.x)/b.width,(e.clientY-b.y)/b.height);
 }
 life.drag=null;life.pressure.target=0;request();
});
for(const n of [beacon,el("beside")]){
 n.onpointerenter=()=>{life.hover.target=1;request();};
 n.onpointerleave=()=>{life.hover.target=0;request();};
}
el("pause").onclick=()=>pause(!life.paused);
el("dive").onclick=()=>{finishFlight();immerse(!life.goal);};
motion.addEventListener?.("change",e=>pause(e.matches));
document.addEventListener("visibilitychange",()=>document.hidden?stop():drawStill());
if("IntersectionObserver" in window){
 const observer=new IntersectionObserver(([entry])=>{
  life.awake=entry.isIntersecting;
  if(life.awake)request();else stop();
 });
 observer.observe(stage);
}
