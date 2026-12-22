const el=id=>document.getElementById(id);
const $=(s,p=document)=>p.querySelector(s);
const all=(s,p=document)=>Array.from(p.querySelectorAll(s));
const put=(n,s)=>{if(n.textContent!==String(s))n.textContent=s;};
const focus=n=>n?.focus({preventScroll:true});
const set=(n,b)=>n.setAttribute("aria-pressed",String(b));
const cap=x=>Math.max(0,Math.min(1,x));
function slope(a,b,v){
 const u=cap((v-a)/(b-a));return u*u*(3-2*u);
}
const prefers=matchMedia("(prefers-reduced-motion: reduce)");
const coarse=matchMedia("(pointer:coarse)");
const stage=el("stage"),paper=el("surface"),ocean=el("water"),leader=el("leader"),intro=el("approach");
const mast=el("mast"),travel=el("sounding"),float=el("float"),chat=el("chat"),menu=el("menu");
const opening=el("opening"),reply=el("reply"),thread=el("thread");
const enabled=()=>!pulse.paused&&!document.hidden;
const active=n=>n.getClientRects().length>0;
function animate(n,keys,ms=460,delay=0,ease="cubic-bezier(.2,.65,.25,1)"){
 if(!enabled()||!n?.animate)return;
 return n.animate(keys,{duration:ms,delay,easing:ease,fill:"backwards"});
}
function reveal(n,delay=0){
 return animate(n,[{opacity:0,transform:"translateY(12px)"},{opacity:1,transform:"none"}],580,delay);
}
function register(n,first,last){
 const a=n.animate?.([first,last],{duration:1000,fill:"both"});
 a?.pause();let old=null;
 return p=>{
  p=cap(p);
  if(old===p)return;
  if(a)a.currentTime=1000*p;
  else n.hidden=p<.5;
  old=p;
 };
}
const pulse={
 x:{v:0,q:.73,goal:.73},y:{v:0,q:.34,goal:.34},power:{v:0,q:0,goal:0},turn:{v:0,q:0,goal:0},
 now:0,tick:0,at:0,waterTime:0,drag:null,hover:false,paused:prefers.matches,
 active:false,flare:0,shade:false,progress:0,live:true,economy:0,count:0,typed:"",entries:[],measure:null,writing:false
};
const overlay=n=>n.getBoundingClientRect();
const headerHeight=()=>mast.offsetHeight;
const diveDistance=()=>Math.max(145,(travel.offsetHeight-stage.offsetHeight)*.83);
const viewTop=node=>overlay(node).top+scrollY;
function reach(id,now=false){
 const where=id==="top"?0:id==="approach"?diveDistance()+viewTop(travel):viewTop(el(id))-headerHeight()+1;
 scrollTo({top:Math.max(0,Math.round(where)),behavior:now||pulse.paused?"instant":"smooth"});
}
const chapterIds=["approach","services","conversation","work","people","contact"];
const chapters=chapterIds.map(id=>el(id));
function moveTo(id,immediate=false){
 if(!el(id))return;
 if(pulse.active)minimize(false);
 if(immediate){reach(id,true);follow();}
 focus(id==="top"?el("main"):el(id));
 if(!immediate)reach(id);
}

// Links in the menu are all in-page destinations. Closing returns to the
// exact reading position. A chosen destination is reached in one jump.
let contentsIndex;
function initMenu(){
 const low=el("low-toggle");
 restingPlace=placeGuide;
 contentsIndex=bindContents({
  paused:()=>pulse.paused,rest:pause,here:()=>onBook||"top",
  go:id=>{
   moveTo(id,true);
   if(!pulse.paused)reveal(id==="top"?el("lock"):$(".ww-hm__cap",el(id)));
  },
  changed:k=>{
   low.hidden=k!=="e";
   document.body.toggleAttribute("data-low",k==="e");
  }
 });
 menu.addEventListener("close",()=>{
  if(!menu.open){follow();placeGuide();}
 });
 for(const n of [el("toggle"),low])contentsIndex.trigger(n,()=>contentsIndex.open(n));
 for(const a of all('a[href^="#"]')){
  if(menu.contains(a))continue;
  a.addEventListener("click",e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   const id=a.hash.slice(1);
   if(!id||id==="main"||!el(id))return;
   e.preventDefault();
   if(a.dataset.scene)showScene(a.dataset.scene,0,false);
   moveTo(id);
  });
 }
 prefers.addEventListener?.("change",()=>queueMicrotask(()=>{if(menu.open)contentsIndex.still();}));
 document.addEventListener("keydown",e=>{
  if(e.key!=="Escape"||menu.open||e.isComposing)return;
  if(!el("direct-mail").hidden)address(false);
  else if(pulse.active)minimize();
 });
}
