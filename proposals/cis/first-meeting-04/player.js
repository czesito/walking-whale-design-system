// Native vertical travel everywhere except on a visibly labelled grip.
// A press captures its own pointer. There is no wheel or touchmove listener.
const theatre=el("theatre"),cover=el("cover"),canvas=el("ocean"),leader=el("leader");
const water={
 x:.739,y:.39,aim:.739,aimY:.39,pressure:0,time:0,paused:motion.matches,
 tool:matchMedia("(pointer:coarse)").matches?"touch":"mouse",
 grip:null,point:null,progress:0,tick:0,last:0,stamp:0,load:0,misses:0,
 size:null,ambient:0,air:0,pose:0,phase:0
};
const touchOnly=e=>e.pointerType==="touch"||e.pointerType==="pen";
function tool(value){
 water.tool=value;
 document.body.dataset.tool=value;
 document.body.dataset.touch=variants.touch;
 text($("[data-word]",leader),value==="touch"?variants.touch==="grip"?"DRAG":"TAP":"MOVE");
 text(el("dive-caption"),value==="touch"?"Swipe up":"Scroll to dive");
}
const height=el("approach");
function travel(n,start,end,enter){
 const normal=enter?[{opacity:0,transform:"translateY(58px)"},{opacity:1,transform:"translateY(0)"}]:
  [{opacity:1,transform:"translateY(0)"},{opacity:0,transform:"translateY(-55px)"}];
 if(n.animate){
  const a=n.animate(normal,{duration:1000,fill:"both",easing:"ease-in-out"});
  a.pause();
  return v=>{a.currentTime=clamp((v-start)/(end-start))*1000;};
 }
 return v=>{n.hidden=enter?v<end:v>start;};
}
const lift=travel(cover,.048,.344,false),rise=travel(height,.51,.806,true);
function approachDistance(){
 return Math.max(180,Math.round((el("water").offsetHeight-theatre.offsetHeight)*.615));
}
function seek(n,animate=false){
 jumpTo(topOf(el("water"))+approachDistance()*n,animate);
 if(!animate||water.paused||motion.matches)follow();
}
function follow(){
 if(mode==="tour"){
  const p=clamp((scrollY-topOf(el("water")))/approachDistance());
  water.progress=motion.matches&&water.paused?Number(p>.46):p;
  lift(water.progress);rise(water.progress);
  cover.inert=water.progress>.24;
  height.hidden=water.progress<=.51;
  height.inert=water.progress<.74;
  leader.toggleAttribute("hidden",water.progress>=.25);
  canvas.dataset.depth=Math.round(100*water.progress);
  const dock=el("dock");
  dock.hidden=water.progress<.44;
  const reading=theatre.getBoundingClientRect().bottom<=innerHeight*.58;
  dock.toggleAttribute("data-reading",reading);
  el("dock-home").hidden=!reading;
  if(reading)dock.classList.toggle("ww-fw__black",el("team").getBoundingClientRect().top>innerHeight-42);
  else dock.classList.remove("ww-fw__black");
  for(const b of all("[data-surface]"))b.setAttribute("aria-pressed",String((water.progress>.55)===Boolean(+b.dataset.surface)));
 }
 schedule();
}
function measure(){
 if(mode!=="tour")return;
 const w=theatre.clientWidth,h=theatre.clientHeight;
 if(!w||!h)return;
 const {left}=theatre.getBoundingClientRect(),bounds=el("lock").getBoundingClientRect();
 // Keep the registration of a crest independent of the scrolling transform.
 const keepY=el("lock").offsetTop+el("lock").offsetHeight;
 water.size={w,h,keepY,keepX:bounds.right-left,underY:el("dive").offsetTop+el("dive").offsetHeight};
 leader.setAttribute("viewBox","0 0 "+w+" "+h);
 follow();
}
function locateGrip(peak,w,h){
 const mx=Math.round(Math.max(10,Math.min(w-10,w*peak.x)));
 const my=Math.round(Math.max(56,Math.min(h-10,h*peak.y+1)));
 const {keepX,keepY,underY}=water.size;
 const right=Math.min(w-114,keepX+96);
 const nearText=mx<right&&my-keepY<65;
 const dir=mx>w*.54?-1:1;
 const end=mx+dir*99,elbow=mx+dir*36;
 const level=Math.round(Math.max(24,my-(nearText?Math.max(3,my-keepY-30):32)));
 const d="M"+mx+" "+my+"L"+elbow+" "+level+"H"+end;
 for(const n of all("[data-line],[data-hit]",leader))n.setAttribute("d",d);
 for(const n of all("circle",leader)){n.setAttribute("cx",mx);n.setAttribute("cy",my);}
 const word=$("[data-word]",leader);
 word.setAttribute("x",Math.round((elbow+end)/2));word.setAttribute("y",level-9);
 leader.dataset.handle=mx+","+my;
}
function schedule(){
 if(!document.hidden&&!water.tick)water.tick=requestAnimationFrame(update);
}
function stop(){
 cancelAnimationFrame(water.tick);
 water.tick=0;water.last=water.stamp=0;
}
function drawSurface(){
 const {w,h,keepX,keepY,underY}=water.size;
 const dpr=Math.min(2.25,devicePixelRatio||1,Math.sqrt(2540000/(w*h)));
 const result=sea.paint(canvas,{...sea.identity,pure:true,progress:water.progress,keepX,keepY,underY,
  level:water.y,focus:water.x,time:water.time,pressure:water.pressure,economy:water.load},w,h,dpr);
 if(water.progress<.25)locateGrip(result.crest,w,h);
 leader.setAttribute("aria-valuenow",Math.round(100*water.x));
 leader.setAttribute("aria-valuetext","Horizontal "+Math.round(100*water.x)+"%, vertical "+Math.round(100*water.y)+"%");
 leader.dataset.vertical=Math.round(100*water.y);
 canvas.dataset.shading=result.dive>.45?sea.gl?"light":"ink":"air";
 canvas.dataset.section=result.cut.i;
}
// The backing store is denser than the layout box. Never feed its
// intrinsic dimensions back into the field guide during a repaint.
function paintCharacter(c){
 const width=Number(c.dataset.companion);
 sea.companion(c,{phase:water.pose,seconds:water.time},width,Math.round(width*.72),2.7);
}
function update(now){
 water.tick=0;
 if(document.hidden)return;
 const current=mode==="tour"&&water.size&&theatre.getBoundingClientRect().bottom>barHeight();
 const character=all("[data-companion]").filter(c=>{
  const r=c.getBoundingClientRect();
  return r.width&&r.bottom>0&&r.top<innerHeight;
 });
 if(!current&&!character.length){water.stamp=0;return;}
 const delta=water.stamp?now-water.stamp:0;
 if(!water.paused&&delta>0&&delta<(water.grip?14:30)){schedule();return;}
 const dt=Math.min(.13,delta/1000);
 water.stamp=now;
 if(!water.paused){
  water.time+=dt;
  const t=1-Math.exp(-dt*(water.grip?17:8.7));
  water.x+=t*(water.aim-water.x);water.y+=t*(water.aimY-water.y);
  water.pressure+=t*((water.grip?.4:0)-water.pressure);
  water.pose+=(water.phase-water.pose)*(1-Math.exp(-dt*4));
  if(current&&delta>60&&delta<800&&water.load<2){
   if(++water.misses>5){water.load++;water.misses=0;}
  }else if(delta<42)water.misses=0;
 }else water.pose=water.phase;
 if(current)drawSurface();
 for(const c of character)paintCharacter(c);
 if(!water.paused)schedule();
}
function aim(x,y=water.aimY){
 if(!Number.isFinite(x)||!Number.isFinite(y))return;
 water.aim=clamp(x);water.aimY=clamp(y);
 if(water.paused){water.x=water.aim;water.y=water.aimY;}
 schedule();
}
function pause(on){
 water.paused=on;
 if(on){water.aim=water.x;water.aimY=water.y;water.pressure=0;}
 for(const n of all("[data-pause]")){
  text(n,on?"播放":"暫停");n.setAttribute("aria-label",on?"播放持續動態":"暫停持續動態");
 }
 document.body.toggleAttribute("data-paused",on);
 follow();
}
for(const b of all("[data-pause]"))b.onclick=()=>pause(!water.paused);
function onControl(e){return Boolean(e.target.closest("button,input,textarea,a,form,label"));}
theatre.addEventListener("pointerdown",e=>{
 if(!e.isPrimary||e.button!==0||onControl(e))return;
 if(!touchOnly(e))return;
 tool("touch");
 if(variants.touch==="tap"){
  water.point={id:e.pointerId,x:e.clientX,y:e.clientY};
 }else if(e.target.closest("#grip")&&water.progress<.25){
  water.grip={id:e.pointerId,x:e.clientX,y:e.clientY,a:water.x,b:water.y};
  leader.setPointerCapture(e.pointerId);
 }
});
// A browser can redispatch the same coordinates after a dialog closes
// or a scroll. Only an actual change of position should steer the sea.
let cursorX=null,cursorY=null,movedByHand=false;
addEventListener("pointermove",e=>{
 if(!touchOnly(e)){
  movedByHand=cursorX!==e.clientX||cursorY!==e.clientY;
  cursorX=e.clientX;cursorY=e.clientY;
 }
},{capture:true,passive:true});
theatre.addEventListener("pointermove",e=>{
 if(!e.isPrimary||onControl(e))return;
 const box=theatre.getBoundingClientRect();
 if(!touchOnly(e)&&!water.grip){
  if(!movedByHand)return;
  if(water.tool!=="mouse")tool("mouse");
  aim((e.clientX-box.x)/box.width,(e.clientY-box.y)/box.height);
  return;
 }
 const grip=water.grip;
 if(!grip||grip.id!==e.pointerId)return;
 aim(grip.a+(e.clientX-grip.x)/box.width,grip.b+(e.clientY-grip.y)/(.48*box.height));
});
function release(e){
 const touch=water.point;
 if(touch&&touch.id===e.pointerId){
  if(e.type==="pointerup"&&Math.hypot(touch.x-e.clientX,touch.y-e.clientY)<9){
   const r=theatre.getBoundingClientRect();
   aim((e.clientX-r.x)/r.width,(e.clientY-r.y)/r.height);
  }
  water.point=null;
 }
 if(water.grip?.id===e.pointerId)water.grip=null;
 schedule();
}
for(const k of ["pointercancel","pointerup","lostpointercapture"])theatre.addEventListener(k,release);
leader.addEventListener("keydown",e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 const dy=e.shiftKey&&["ArrowUp","ArrowDown"].includes(e.key);
 if(!dy&&!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;
 e.preventDefault();
 if(dy)aim(water.aim,water.aimY+(e.key==="ArrowUp"?-.08:.08));
 else aim(e.key==="Home"?0:e.key==="End"?1:water.aim+(e.key==="ArrowLeft"?-.05:.05));
});
addEventListener("scroll",follow,{passive:true});
addEventListener("resize",measure);
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else measure();});
motion.addEventListener?.("change",()=>pause(motion.matches));
if("ResizeObserver" in window){
 const observer=new ResizeObserver(measure);
 for(const n of [el("bar"),theatre,el("lock")])observer.observe(n);
}
