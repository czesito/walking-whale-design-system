// Deterministic display clock for the recording process only.
// Run the published documents, dispatch their own clicks and scrub the
// animations between exposures. No playback controls enter the HTML files.
(() => {
 const find=s=>document.querySelector(s);
 let timer=0,uid=0;
 const work=new Map(),paints=new Map(),tasks=new Map();
 window.setTimeout=(fn,ms,...args)=>{
  const id=++uid;tasks.set(id,[timer+(ms||0),()=>fn(...args)]);return id;
 };
 window.clearTimeout=id=>tasks.delete(id);
 // Page positions between the demonstrations are set by the film clock.
 const move=Element.prototype.scrollIntoView;
 Element.prototype.scrollIntoView=function(...opts){if(find("#opening"))move.apply(this,opts);};
 const gone=new Set();
 Math.random=()=>.21;
 Object.defineProperty(performance,"now",{value:()=>timer});
 window.requestAnimationFrame=callback=>{work.set(++uid,callback);return uid;};
 window.cancelAnimationFrame=id=>work.delete(id);
 const smooth=(t,a,b)=>{const f=Math.min(1,Math.max(0,(t-a)/(b-a)));return f*f*(3-2*f);};
 const yOf=(s,gap=0)=>Math.max(0,Math.round(find(s).getBoundingClientRect().top+scrollY-gap));
 const scroll=v=>scrollTo({top:Math.round(v),behavior:"instant"});
 const once=(m,t,k,act)=>{if(t>=m&&!gone.has(k)){gone.add(k);act();}};
 let tap=null,dot,curtain;
 const call=(m,t,s,flash=true)=>once(m,t,s+m,()=>{
  const n=find(s);
  if(!n)throw Error("Missing "+s);
  const box=n.getBoundingClientRect();
  if(flash){
   if(box.width<1||box.top>=innerHeight||box.bottom<0)throw Error("Off stage "+s+" "+box.top);
   tap={m,x:box.x+box.width*.6,y:box.y+box.height*.5};
  }
  n.click();document.activeElement?.blur();
 });
 function drawGuide(t){
  if(!dot){
   dot=document.createElement("div");
   dot.style.cssText="position:fixed;z-index:9000;left:0;top:0;width:34px;height:34px;border-radius:50%;background:color-mix(in srgb,var(--ww-color-pearl) 42%,transparent);border:1px solid var(--ww-color-abyss);box-shadow:0 0 0 2px var(--ww-color-pearl);pointer-events:none";
   curtain=document.createElement("div");
   curtain.style.cssText="position:fixed;z-index:9200;inset:0;background:var(--ww-color-pearl);pointer-events:none";
  }
  const host=find("dialog[open]")||document.body;
  if(dot.parentNode!==host)host.append(dot,curtain);
  let value=tap?Math.max(0,Math.min(1,(t-tap.m)/.48)):1;
  dot.style.opacity=String(.93*(1-value));
  if(tap)dot.style.transform="translate("+(tap.x-17)+"px,"+(tap.y-17)+"px) scale("+(.65+value*.88)+")";
 }
 function book(t){
  const head=yOf("#case-part-1",114);
  if(t<4.53)scroll(head*smooth(t,1.3,3.04));
  call(4.53,t,"#case [data-approach=j1] a");
  call(6.31,t,"#set-hold");
  call(7.98,t,"#undo-hold");
  call(9.47,t,"#return-case");
  call(10.67,t,'.ww-book__nav [data-go=essay]');
  call(12.31,t,"#show-chapters");
  call(13.67,t,'#book-menu [data-jump-to="2"]');
  if(t>14&&t<15.95)scroll(yOf("#essay-part-2",110)+smooth(t,14.33,15.9)*190);
  call(16.06,t,'.ww-book__nav [data-go=desk]');
  once(16.06,t,"list",()=>scroll(yOf("#count-guide",82)));
  call(16.68,t,"#count-guide summary");
  call(17.98,t,"#count-guide [data-ww-stack]");
  call(19.46,t,"#count-guide summary");
  call(20.12,t,"[data-only=last]");
  if(t>=20.3)scroll(yOf("#count-guide",82)+(yOf(".ww-find__filters",82)-yOf("#count-guide",82))*smooth(t,20.4,21.24));
  call(21.55,t,'[data-id="A05"] input');
  call(22.08,t,'[data-id="A13"] input');
  call(22.91,t,'#examine');
  call(24.43,t,'#mark-rows');
 }
 function choices(t){
  call(0,t,'input[name="scope"][value="desk"]',false);
  call(0,t,"#advance",false);
  if(t<4.4)scroll(yOf("#versions",93)*smooth(t,.88,1.54));
  call(1.99,t,'[data-try=b2]');
  call(3.78,t,'#take');
  call(4.56,t,'#advance');
  call(4.56,t,'#q-filters [data-question-next]',false);
  if(t>=4.56&&t<6.94)scroll(yOf("#versions",103)*smooth(t,4.85,5.42));
  call(5.86,t,'[data-try=o2]');
  call(6.93,t,'#open-sample');
  call(8.25,t,'#close-class');
  call(9.04,t,'[data-try=o1]');
 }
 function home(t){
  const mast=find("#mast").offsetHeight;
  const sea=yOf("#services",mast),meeting=yOf("#meeting",mast+24);
  if(t<3.44)scroll(sea*smooth(t,1.27,3.09));
  call(3.7,t,'[data-station-key="1"]');
  call(4.81,t,'#column [data-ww-stack]');
  call(6.24,t,'#column [data-ww-stack]');
  if(t>=7.39)scroll(sea+(meeting-sea)*smooth(t,7.39,8.8));
  call(9.48,t,"#read-studio");
  call(11.12,t,'#play-studio [data-ww-show="1"]');
 }
 window.expose=({name,t,duration})=>{
  timer=t*1000;
  for(const [id,[when,fn]] of tasks)if(timer>=when){tasks.delete(id);fn();}
  const jobs=Array.from(work.values());work.clear();
  for(const fn of jobs)fn(timer);
  if(name==="home")home(t);
  if(name==="fieldbook")book(t);
  if(name==="review")choices(t);
  for(const a of document.getAnimations()){
   if(!paints.has(a)){
    if(a.playState==="paused")continue;
    a.pause();paints.set(a,timer);
   }
   a.currentTime=Math.max(0,timer-paints.get(a));
   const stop=a.effect?.getComputedTiming().endTime;
   if(a.currentTime>=stop&&a.playState!=="finished")a.finish();
  }
  drawGuide(t);
  curtain.style.opacity=String((name==="fieldbook"?0:1-smooth(t,0,.29))+(name==="home"?0:smooth(t,duration-.29,duration)));
  if(document.documentElement.scrollWidth>innerWidth+1)throw Error("Unexpected viewport growth");
 };
})();
