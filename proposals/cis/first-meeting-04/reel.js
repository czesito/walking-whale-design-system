// Injected only in a temporary copy at export time. The tour and all
// controls are the actual DOM from the offline review. The camera observes
// them at fixed intervals rather than matching the machine's frame rate.
function ease(a,b,t){
 const u=clamp((t-a)/(b-a));return u*u*(3-2*u);
}
let changed="",started=false;
const poses={};
window.movie=t=>{
 if(!started){
  stop();
  water.load=0;water.paused=false;tool("touch");measure();
  for(const k of ["service","process","evidence","team"])poses[k]=topOf(el(k));
  poses.read=approachDistance();
  started=true;
 }
 const x=.739-.373*ease(1.35,3,t)+.316*ease(3,4.83,t);
 const y=.39+.398*ease(1.18,2.66,t)-.56*ease(2.8,4.75,t);
 water.x=water.aim=x;water.y=water.aimY=y;water.time=t;
 const stage=t<15?"0":t<17.6?"1":t<24?"2":t<26.3?"3":t<28.1?"4":t<33?"5":t<35.75?"6":"7";
 if(stage!==changed){
  if(stage==="1")change("layer","1");
  if(stage==="2")change("layer","2");
  if(stage==="3")change("moment","1");
  if(stage==="4")change("moment","2");
  if(stage==="5")change("team","letter");
  if(stage==="6")startGuide();
  if(stage==="7")el("unsure").click();
  changed=stage;
 }
 // Allow different line wrapping in subsequent choices.
 for(const k of ["service","process","evidence","team"])poses[k]=topOf(el(k));
 const dest=poses.read*ease(5,8.22,t)+
  (poses.service-poses.read)*ease(11.55,13.8,t)+
  209*ease(14.18,15.8,t)+
  (poses.process-poses.service-209)*ease(20,22.8,t)+107*ease(23.4,24.9,t)+
  (poses.evidence-poses.process-107)*ease(26.7,28.95,t)+
  (poses.team-poses.evidence)*ease(30.72,32.72,t);
 if(!assistant.open)jumpTo(dest);
 if(document.documentElement.scrollWidth>innerWidth+1||innerWidth>468)throw Error('Unexpected viewport growth');
 follow();
 const start=t<17.6?15:17.6;
 for(const animation of el("pool-print").getAnimations({subtree:true})){
  animation.pause();animation.currentTime=1000*Math.max(0,t-start);
 }
 if(t<15)drawSurface();
 water.pose=ease(33,33.85,t)+ease(35.75,36.62,t);
 for(const n of all("[data-companion]"))if(n.clientWidth>0)paintCharacter(n);
 stop();
};
