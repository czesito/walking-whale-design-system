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
 now:0,tick:0,at:0,waterTime:0,drag:null,group:"booking",hover:false,paused:prefers.matches,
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
 if(menu.open)menu.close();
 if(pulse.active)minimize(false);
 focus(id==="top"?el("main"):el(id));
 reach(id,immediate);
}
function initMenu(){
 el("toggle").onclick=()=>{menu.showModal();menu.scrollTop=0;el("toggle").setAttribute("aria-expanded","true");};
 el("dismiss").onclick=()=>menu.close();
 menu.addEventListener("close",()=>el("toggle").setAttribute("aria-expanded","false"));
 for(const a of all('a[href^="#"]'))a.addEventListener("click",e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const id=a.hash.slice(1);
  if(!id||id==="main")return;
  e.preventDefault();
  if(a.dataset.workGroup)workGroup(a.dataset.workGroup);
  moveTo(id);
 });
 document.addEventListener("keydown",e=>{
  if(e.key!=="Escape"||menu.open||e.isComposing)return;
  if(!el("direct-mail").hidden)address(false);
  else if(pulse.active)minimize();
 });
}
