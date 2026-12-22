// Inserted only in a temporary file by film.py. Drive the actual input,
// message log and transition tracks with a reproducible frame clock.
let previous=-1,lastCut=-1,atSend=-1;
function ease(a,b,t){
 const u=clamp((t-a)/(b-a));return u*u*(3-2*u);
}
function arrange(k){
 finishFlight();stop();
 trial=newTrial([0,1,5][k]);
 study="base";prepare(["a","b","c"][k],true);
 atSend=-1;
}
function setText(n,txt){
 if(n.value===txt)return;
 n.value=txt;compose(n);
}
function directCut(){
 for(const n of [header,$(".ww-ac__tools"),$(".ww-ac__caption")])n.hidden=true;
 const group=$(".ww-ac__switch .ww-fw__group");
 for(const n of group.children)n.hidden=true;
 const m=document.createElement("span");m.className="ww-fw__aside";m.textContent="客服試聊　05";group.append(m);
 const height=innerHeight-$(".ww-ac__switch").offsetHeight;
 stage.animate([{height:height+"px"},{height:height+"px"}],{duration:1,fill:"both"}).finish();
}
function sendAt(sec,s){
 const since=s-sec;
 if(since<0)return;
 if(atSend!==sec){
  atSend=sec;
  el("dispatch").click();
  for(const a of flightFrames){a.onfinish=null;a.pause();}
 }
 if(since<1.36){
  for(const a of flightFrames)a.currentTime=since*1000;
 }else finishFlight();
}
function tapMotion(t,selector){
 const n=el(selector);
 n.getAnimations().forEach(a=>a.cancel());
 if(t>-.108&&t<.125){
  const small=1-.14*(1-Math.abs(t)/.125);
  const a=n.animate([{transform:"scale("+small+")"}],{duration:1,fill:"both"});a.finish();
 }
}
window.movie=t=>{
 const k=t<9?0:t<17?1:t<25?2:3;
 if(previous<0)directCut();
 const s=t-[0,9,17,25][k];
 if(k!==lastCut){
  if(k!==3)arrange(k);
  else{
   finishFlight();magnify();el("shapes").classList.add("ww-fw__dark");
   $("#study-forms .ww-fw__axis:last-child").hidden=true;
   $("#study-forms [data-close]").hidden=true;
   $("#study-forms p").textContent="等待與接話，用同一撮線慢慢轉身。";
  }
  lastCut=k;
 }
 const delta=previous<0?0:t-previous;
 previous=t;life.time=t;
 if(k===3){
  for(const f of figures)turnTo(f,s>1.2&&s<3.7);
  studyFigures(delta);return;
 }
 const moment=k===0?2.39:2.1;
 const collapse=k===0?8.05:k===1?5.69:5.9;
 if(s<moment||atSend<0){
  const txt=["Every booking takes a call.",examples[1][0],"We review each entry twice."][k];
  const length=k===1?(s>1.16?txt.length:0):Math.floor(txt.length*clamp((s-.55)/(moment-.87)));
  setText(opening,txt.slice(0,length));
 }
 tapMotion(s-moment,"dispatch");sendAt(moment,s);
 if(k===0&&s>4.38&&s<6){
  const add="The coach holds the last spot.";
  setText(answer,add.slice(0,Math.floor(add.length*clamp((s-4.38)/1.33))));
 }
 if(k===0&&s>=6&&trial.entries.length===1){
  setText(answer,"The coach holds the last spot.");
  el("reply-send").click();
  for(const a of log.lastElementChild.getAnimations())a.cancel();
 }
 if(s>=collapse&&trial.open){minimize(false);beacon.blur();}
 if(k===1&&s>=collapse+.35){
  const v=ease(collapse+.35,collapse+1.7,s);life.depth=v;
  stage.toggleAttribute("data-depth",v>.56);
  life.goal=v>.56?1:0;
  drawState();
  const n=v>.56?el("reading"):cover;
  for(const a of n.getAnimations())a.cancel();
  const opacity=v>.56?ease(.56,.96,v):1-ease(.04,.45,v);
  n.animate([{opacity}],{duration:1,fill:"both"}).finish();
 }else{
  life.depth=0;
  if(k===2&&s<1)for(const a of cover.getAnimations())a.cancel();
 }
 life.pose.x=ease(moment,moment+.87,s)*(1-ease(collapse,collapse+1.4,s));
 life.pulse=.5*ease(moment,moment+.25,s)*(1-ease(moment+.27,moment+.96,s));
 life.x.x=.73-.23*ease(.26,2.42,s)+.29*ease(3.28,6.21,s);
 life.y.x=.36+.22*ease(.18,2.83,s)-.34*ease(4.86,7.6,s);
 life.tilt.x=life.x.x-.54;
 paintSea();paintFigures();stop();
 if(document.documentElement.scrollWidth>innerWidth+1)throw Error("Page too wide");
};
