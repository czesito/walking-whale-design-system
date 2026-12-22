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
 function room(t){
  const print=yOf("#proof",63),stories=yOf("#stories",32),desk=yOf(".ww-desk__index",53),save=yOf(".ww-desk__edit",34);
  if(t<10.72)scroll(print*smooth(t,.88,1.94));
  call(2.15,t,"#join");
  call(3.78,t,"[data-tech=d2]");
  call(5.18,t,"#join");
  call(6.73,t,"[data-tech=d3]");
  call(8.04,t,'[data-detail="0"]');
  call(9.45,t,'[data-detail="2"]');
  if(t>=10.72&&t<15.15)scroll(print+(stories-print)*smooth(t,10.72,12.1));
  call(12.66,t,"#craft-tab-1");
  call(14.08,t,"#craft-tab-2");
  if(t>=15.15&&t<17.2)scroll(stories+(desk-stories)*smooth(t,15.15,16.46));
  call(16.83,t,'[data-file="2"]');
  if(t>=17.2)scroll(desk+(save-desk)*smooth(t,17.2,17.97));
  call(18.15,t,'#stocks label:nth-child(2)');
  call(18.66,t,'#more');
  call(19.1,t,'#interrupt');
  call(19.67,t,'#save-proof');
  call(21.12,t,'#save-proof');
 }
 function choices(t){
  call(0,t,'input[name="scope"][value="voices"]',false);
  call(0,t,"#advance",false);
  const top=yOf("#versions",103);
  if(t<7.4)scroll(top*smooth(t,.88,1.55));
  call(1.92,t,'#first-tab-1');
  call(3.24,t,'[data-try=s0]');
  call(4.36,t,'[data-try=s3]');
  call(5.65,t,'[data-try=s2]');
  call(6.81,t,'#take');
  call(7.43,t,'#advance');
  if(t>=7.43)scroll(yOf("#versions",96)*smooth(t,7.65,8.3));
  call(8.64,t,'[data-try=s2]');
  call(9.82,t,'#craft-tab-1');
 }
 function home(t){
  const words="Which proof did we approve?";
  const n=find("#opening");
  if(t>.5&&t<2.85){
   const count=Math.min(words.length,1+Math.floor((t-.5)*13));
   if(count!==n.value.length){
    n.value=words.slice(0,count);
    n.dispatchEvent(new Event("input",{bubbles:true}));
   }
  }
  call(2.96,t,"#dispatch");
  call(4.76,t,"#minimize");
  call(5.39,t,"#open-menu");
  call(6.54,t,'#menu a[href="#conversation"]');
  if(t>=8.06)scroll(yOf("#conversation",find("#mast").offsetHeight)+smooth(t,8.06,8.76)*162);
  call(8.91,t,'#read-studio');
 }
 window.expose=({name,t,duration})=>{
  timer=t*1000;
  for(const [id,[when,fn]] of tasks)if(timer>=when){tasks.delete(id);fn();}
  const jobs=Array.from(work.values());work.clear();
  for(const fn of jobs)fn(timer);
  if(name==="home")home(t);
  if(name==="room")room(t);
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
  curtain.style.opacity=String((name==="room"?0:1-smooth(t,0,.29))+(name==="home"?0:smooth(t,duration-.29,duration)));
  if(document.documentElement.scrollWidth>innerWidth+1)throw Error("Unexpected viewport growth");
 };
})();
