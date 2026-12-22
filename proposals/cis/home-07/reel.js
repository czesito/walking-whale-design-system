// Load into a temporary offline copy for the walkthrough. Drive the live
// leaflet, shadows, labels, and caption transitions with a deterministic clock.
const actions=[
  ["a",1.5,4.4,.58],["b",6.45,9.52,.68],["c",12.5,15.37,.54],
  ["d",20,22.46,.66],["e",28.21,31.36,.435],["e",33.14,34.76,.435]
];
const inkClock=new Map();
function phase(now){
 for(const a of document.getAnimations()){
  if(a.effect?.target===paper||a.effect?.target===intro||a.effect?.target===el("dive-cue"))continue;
  if(!inkClock.has(a)){
   if(a.playState==="paused")continue;
   a.pause();inkClock.set(a,now);
  }
  a.currentTime=Math.max(0,now-inkClock.get(a))*1000;
 }
}
let layer=-1,stageOfPlay=0,lastMenu=-1,used=false;
const sceneOffset=n=>Math.max(0,viewTop(n)-headerHeight());
const mixY=(a,b,p)=>a+(b-a)*p;
function showAt(now){
 const idx=actions.findIndex(([,start,close])=>now>=start&&now<close+.315);
 if(lastMenu!==idx){
  if(lastMenu!==-1){
   pulse.paused=true;contentsIndex.dismiss();pulse.paused=false;
   document.activeElement?.blur();
  }
  lastMenu=idx;
  if(idx!==-1){
   contentsIndex.open(el(idx===5?"low-toggle":"toggle"),actions[idx][0]);
   document.activeElement?.blur();
  }
 }
 if(idx!==-1){
  const [,enter,exit,length]=actions[idx];
  contentsIndex.render(now<exit?cap((now-enter)/length):cap(1-(now-exit)/.315));
 }
}
window.movie=t=>{
 pulse.paused=false;pulse.now=t;pulse.economy=0;
 stop();
 const wanted=t<11.43?0:t<15.93?1:2;
 if(wanted!==layer){service(wanted,layer>=0);layer=wanted;}
 const part=t<23.04?0:t<24.25?1:2;
 if(stageOfPlay!==part){showScene("studio",part-1);stageOfPlay=part;}
 if(t>=31.98&&!used){
  used=true;
  for(const b of all('.ww-log article:nth-child(-n+2) [data-state="1"]'))b.click();
 }
 const depth=diveDistance(),services=sceneOffset(el("services")),talk=sceneOffset(el("conversation")),work=sceneOffset(el("work"));
 const story=sceneOffset($(".ww-tale__switch"))-13;
 const cards=sceneOffset($(".ww-log"))-22;
 let y=0;
 if(t>=4.82)y=depth*slope(4.82,6.29,t);
 if(t>=9.97)y=mixY(depth,services,slope(9.97,11.31,t));
 if(t>=16)y=services+220*slope(16,16.69,t);
 if(t>=17.42)y=mixY(services+220,talk,slope(17.42,19.22,t));
 if(t>=22.96)y=mixY(talk,story,slope(22.96,23.8,t));
 if(t>=26.81)y=mixY(story,work,slope(26.81,28,t));
 if(t>=31.81)y=mixY(work,cards,slope(31.81,32.61,t));
 if(t>=35.08)y=sceneOffset(el("contact"));
 scrollTo({top:Math.round(y),behavior:"instant"});
 follow();clearTimeout(checkTimer);
 pulse.x.q=.73-.52*slope(.03,1.47,t)+.52*slope(4.81,6.28,t);
 pulse.y.q=.32+.49*slope(.12,1.5,t)-.48*slope(4.8,6.28,t);
 if(pulse.live)paintSea();
 if(!float.hidden&&lastMenu===-1)placeGuide();
 paintFigure();
 showAt(t);phase(t);stop();
 if(document.documentElement.scrollWidth>innerWidth+1)throw Error("Unexpected viewport growth");
};
