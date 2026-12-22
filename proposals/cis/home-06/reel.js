// This file is only injected by film.py into a temporary HTML copy.
// Rehearse the live document in seconds at a repeatable frame rate.
let act=-1;
const record=new Map();
function clockAnimations(t){
 for(const a of document.getAnimations()){
  if(a.effect?.target===paper||a.effect?.target===intro||a.effect?.target===el("dive-cue"))continue;
  if(!record.has(a)){
   a.pause();
   const start=[0,8.07,10.26,12.42,14.45,17.95,20.72,24,25.95,27.4,29.01,33,37,42][act];
   record.set(a,a instanceof CSSAnimation||a instanceof CSSTransition?t:start);
  }
  const start=record.get(a);
  a.currentTime=Math.max(0,t-start)*1000;
 }
}
function move(t,a,b,from,to){
 return from+(to-from)*slope(a,b,t);
}
const pos=n=>Math.max(0,viewTop(n)-headerHeight());
function resetView(){
 pulse.paused=false;pulse.economy=0;stop();
}
function beat(i){
 if(i===act)return;
 act=i;
 switch(i){
  case 0:resetView();break;
  case 1:
   for(const g of all("[data-slice]",column)){
    const k=+g.dataset.slice;
    animate(g,[{transform:"translateY("+(1-k)*192+"px)",opacity:.01},{transform:getComputedStyle(g).transform,opacity:k===0?1:.7}],1150,k*112);
   }
   break;
  case 2:service(1,true);break;
  case 3:service(2,true);break;
  case 4:twoSides(0);break;
  case 5:twoSides(1,true);break;
  case 6:workGroup("booking",false);break;
  case 7:for(const n of all('#pair-booking [data-state="1"]'))n.click();break;
  case 8:
   menu.showModal();menu.scrollTop=0;focus(el("dismiss"));el("dismiss").blur();break;
  case 9:
   if(menu.open)menu.close();
   el("toggle").blur();break;
  case 10:
   $("[data-person='0']").open=true;break;
  case 11:
   if(menu.open)menu.close();
   $("#lock textarea").value="";draftText(opening);break;
  case 12:
   opening.value="Every booking takes a call.";draftText(opening);sendFirst();
   for(const a of moving)a.onfinish=null;
   break;
  case 13:
   if(pulse.active){endPassage();minimize(false);el("summon").blur();}
   break;
 }
}
window.movie=t=>{
 const id=t<8.07?0:t<10.26?1:t<12.42?2:t<14.45?3:t<17.95?4:t<20.72?5:t<24?6:t<25.95?7:t<27.4?8:t<29.01?9:t<33?10:t<37?11:t<42?12:13;
 beat(id);
 let top=0;
 const depth=diveDistance(),services=pos(el("services")),columnTop=pos(column);
 if(t<7.25)top=move(t,3.01,5.43,0,depth);
 else if(t<10.26)top=move(t,7.25,9.12,depth,services);
 else if(t<14.45)top=move(t,10.88,12.76,services,columnTop+246);
 else if(t<20.72)top=move(t,14.45,16.38,columnTop+246,pos(el("meeting"))-9);
 else if(t<27.4)top=move(t,20.72,22.63,pos(el("meeting"))-9,pos(el("pair-booking"))-3);
 else if(t<33)top=move(t,28.61,30.56,pos(el("people")),pos($(".ww-hm__portraits"))-6);
 if(t>=31.17&&t<33)top=move(t,31.17,32.41,pos($(".ww-hm__portraits"))-6,pos(el("contact")));
 if(id===11){
  const line="Every booking takes a call.";
  const n=Math.floor(line.length*cap((t-34.25)/2.19));
  if(opening.value!==line.slice(0,n)){opening.value=line.slice(0,n);draftText(opening);}
 }
 scrollTo({top:Math.round(top),behavior:"instant"});
 follow();clearTimeout(checkTimer);
 pulse.x.q=.73-.52*slope(.28,2.08,t)+.579*slope(1.99,3.45,t)-.12*slope(33,36,t);
 pulse.y.q=.327+.474*slope(.76,2.14,t)-.51*slope(1.97,3.35,t);
 pulse.now=t;
 pulse.turn.q=slope(37,38.1,t)*(1-slope(42,43.06,t));
 pulse.flare=.69*slope(37,37.23,t)*(1-slope(37.24,38.1,t));
 if(pulse.live)paintSea();
 if(!float.hidden)restingPlace();
 paintFigure();
 clockAnimations(t);stop();
 if(document.documentElement.scrollWidth>innerWidth+1)throw Error("Unexpected viewport growth");
};
