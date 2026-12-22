// Deterministic display clock for the recording process only.
// Run the published documents, dispatch their own clicks and scrub the
// animations between exposures. No playback controls enter the HTML files.
(() => {
 const find=s=>document.querySelector(s);
 let timer=0,uid=0;
 const work=new Map(),paints=new Map();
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
 const call=(m,t,s,flash=true)=>once(m,t,s,()=>{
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
 function home(t){
  // First meeting and project are ordinary destinations in the published list.
  for(let i=0;i<5;++i)once(.06+i*.115,t,"crest-"+i,()=>{
   find("#water").dispatchEvent(new KeyboardEvent("keydown",{key:i===2?"ArrowDown":"ArrowLeft",bubbles:true}));
  });
  call(1.4,t,"#open-menu");
  call(3.48,t,'#menu a[href="#conversation"]');
  const topic=yOf("#conversation",find("#mast").offsetHeight-1);
  const tab=yOf("#read-studio",find("#mast").offsetHeight+14);
  call(5.6,t,"#read-studio");
  if(t>=6.45&&t<8.24)scroll(topic+(tab-topic)*smooth(t,6.45,7.48));
  call(8.13,t,'#play-studio [data-ww-show="1"]');
  if(t>=8.24&&t<10.48)scroll(tab);
  const section=yOf("#work",find("#mast").offsetHeight-1);
  const item=yOf(".ww-hm__case",find("#mast").offsetHeight+26);
  if(t>=10.48)scroll(tab+(section-tab)*smooth(t,10.48,11.78)+(item-section)*smooth(t,12.05,13.05));
  call(13.67,t,'.ww-hm__case [data-state="1"]');
 }
 function guide(t){
  const here=yOf("#story-switch",22),code=yOf("#story-switch details",44);
  scroll(here+(code-here)*smooth(t,1.32,2.56));
  call(1.19,t,"#story-switch details summary");
 }
 function proof(t){
  const pos=yOf("#subjects",95);
  scroll(pos*smooth(t,.97,1.8)*(1-smooth(t,7.37,8.27)));
  call(2.31,t,'[data-try="p2"]');
  call(3.55,t,'[data-try="p4"]');
  call(4.91,t,'[data-try="p3"]');
  if(t>=5.21&&t<7.47){
   const range=find("#amount");
   range.value=Math.round(90*smooth(t,5.21,6.36)-90*smooth(t,6.39,7.31));
   range.dispatchEvent(new Event("input"));
  }
  call(8.56,t,"#q-base [data-compose]");
  const spread=find("#spread");
  if(t>=8.56){
   const first=find(".ww-spread__water").offsetTop-find(".ww-spread__rail").offsetHeight;
   spread.scrollTop=first*smooth(t,8.6,9.53);
   call(10.44,t,'[data-sheet="p0"]');
   call(11.66,t,'[data-sheet="mix"]');
   const y=find(".ww-spread__people").offsetTop-find(".ww-spread__rail").offsetHeight;
   if(t>=12.65)spread.scrollTop=first+(y-first)*smooth(t,12.65,16.37);
   call(17.28,t,'button[data-sheet="p0"]');
   call(18.45,t,'button[data-sheet="mix"]');
  }
 }
 window.expose=({name,t,duration})=>{
  timer=t*1000;
  const jobs=Array.from(work.values());work.clear();
  for(const fn of jobs)fn(timer);
  if(name==="home")home(t);
  if(name==="components")guide(t);
  if(name==="illustrations")proof(t);
  for(const a of document.getAnimations()){
   if(!paints.has(a)){
    if(a.playState==="paused")continue;
    a.pause();paints.set(a,timer);
   }
   a.currentTime=Math.max(0,timer-paints.get(a));
  }
  drawGuide(t);
  curtain.style.opacity=String((name==="home"?0:1-smooth(t,0,.29))+(name==="illustrations"?0:smooth(t,duration-.29,duration)));
  if(document.documentElement.scrollWidth>innerWidth+1)throw Error("Unexpected viewport growth");
 };
})();
