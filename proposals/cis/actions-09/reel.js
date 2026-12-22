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
 Element.prototype.scrollIntoView=function(...opts){if(!find("#playhead"))move.apply(this,opts);};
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
 function tape(t){
  const first=yOf(".ww-tape__headline",8),line=yOf("#transcript",106);
  const lower=yOf(".ww-tape__editor",75);
  if(t<5.8)scroll(first*smooth(t,.82,1.85));
  call(2.33,t,"#read-next");
  if(t>=3.97&&t<5.31){
   const x=1-smooth(t,3.97,5.28),slider=find("#playhead");
   slider.value=Math.round(100*x);
   slider.dispatchEvent(new Event("input",{bubbles:true}));
   const box=slider.getBoundingClientRect();
   tap={m:t-.13,x:box.left+box.width*(.16+.34*x),y:box.top+box.height/2};
  }
  once(5.31,t,"stop",()=>find("#playhead").dispatchEvent(new Event("change")));
  call(5.95,t,'[data-citation="0"]');
  if(t>=5.8&&t<8.2)scroll(first+(line-first)*smooth(t,5.97,6.75));
  call(8.2,t,"#go-back");
  if(t>=8.2)scroll(line+(lower-line)*smooth(t,8.2,9.2));
  call(9.64,t,"#clear-title");
  call(10.46,t,"#save-title");
  call(11.77,t,"#fill-title");
  call(12.95,t,"#save-title");
 }
 function choices(t){
  call(0,t,'input[name="scope"][value="all"]',false);
  call(0,t,"#advance",false);
  if(t<4.66)scroll(yOf("#versions",105)*smooth(t,.62,1.32));
  call(1.61,t,'[data-try=n2]');
  call(2.42,t,'#read-next');
  call(3.44,t,'[data-try=n3]');
  call(4.65,t,"#advance");
  if(t>=4.65&&t<8.31)scroll(yOf("#versions",105)*smooth(t,4.75,5.32));
  call(5.58,t,'[data-try=c2]');
  call(6.75,t,'[data-try=c3]');
  call(7.44,t,"#save-title");
  call(8.55,t,"#advance",false);
  call(8.55,t,"#q-link [data-question-next]",false);
  if(t>=8.55)scroll(yOf("#versions",105)*smooth(t,8.66,9.42));
  call(9.7,t,'[data-try=f1]');
  call(10.73,t,'[data-try=f2]');
 }
 function home(t){
  const words="One stop has two names.";
  const n=find("#opening");
  if(t>.5&&t<2.47){
   const count=Math.min(words.length,1+Math.floor((t-.5)*13));
   if(count!==n.value.length){
    n.value=words.slice(0,count);
    n.dispatchEvent(new Event("input",{bubbles:true}));
   }
  }
  call(2.73,t,"#dispatch");
  call(4.94,t,"#minimize");
  call(5.56,t,"#open-menu");
  call(6.9,t,'#menu a[href="#services"]');
  if(t>=8.87){
   const floor=yOf(".ww-hm__case:nth-child(3)",find("#mast").offsetHeight+23);
   const start=yOf("#services",find("#mast").offsetHeight-1);
   scroll(start+(floor-start)*smooth(t,8.87,10.29));
  }
  call(10.64,t,'.ww-hm__case:nth-child(3) [data-state="1"]');
 }
 window.expose=({name,t,duration})=>{
  timer=t*1000;
  for(const [id,[when,fn]] of tasks)if(timer>=when){tasks.delete(id);fn();}
  const jobs=Array.from(work.values());work.clear();
  for(const fn of jobs)fn(timer);
  if(name==="home")home(t);
  if(name==="tape")tape(t);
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
  curtain.style.opacity=String((name==="tape"?0:1-smooth(t,0,.29))+(name==="home"?0:smooth(t,duration-.29,duration)));
  if(document.documentElement.scrollWidth>innerWidth+1)throw Error("Unexpected viewport growth");
 };
})();
