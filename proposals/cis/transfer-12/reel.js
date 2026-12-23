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
 // The caption belongs to the recording only. The menu runs at its own pace.
 function sample(t){
  const shots=[
   ["n1","Paper edge","services"],["n2","Plain page","work"],
   ["n3","Short index","people"],["n4","Reverse","conversation"]
  ];
  for(const [j,[key,title,chapter]] of shots.entries()){
   const s=6*j;
   once(s,t,key,()=>{
    find("#mast").dataset.wwCut=key;
    let tag=find("#film-index");
    if(!tag){
     tag=document.createElement("span");tag.id="film-index";
     tag.style.cssText="font:400 13px/1.35 'IBM Plex Mono',monospace;letter-spacing:.055em;color:var(--chap-ink);margin-left:auto;text-transform:uppercase";
     find("#menu .ww-chapters__end").appendChild(tag);
    }
    tag.textContent=key.toUpperCase()+"  "+title;
   });
   call(s+.48,t,"#open-menu");
   call(s+2.47,t,'#desktop [href="#'+chapter+'"]');
   call(s+3.60,t,"#open-menu");
   call(s+5.32,t,'#desktop [href="#top"]');
  }
 }
 window.expose=({name,t,duration})=>{
  timer=t*1000;
  for(const [id,[when,fn]] of tasks)if(timer>=when){tasks.delete(id);fn();}
  const jobs=Array.from(work.values());work.clear();
  for(const fn of jobs)fn(timer);
  sample(t);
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
  curtain.style.opacity="0";
  if(document.documentElement.scrollWidth>innerWidth+1)throw Error("Unexpected viewport growth");
 };
})();
