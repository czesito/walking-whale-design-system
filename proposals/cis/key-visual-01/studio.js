const el=id=>document.getElementById(id);
const $=(selector,parent=document)=>parent.querySelector(selector);
const all=(selector,parent=document)=>Array.from(parent.querySelectorAll(selector));
const set=(n,text)=>{if(n.textContent!==text)n.textContent=text;};
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const directions={
 A:"在紙上輕點或左右推，看看哪一排線先動。",
 B:"從左往右慢慢擦開墨線，往回滑可以藏起來。",
 C:"左右轉動線圈，試著找出藏在裡面的形狀。",
 D:"往右滑入水下，往左回到海面。也可以輕點不同深度。"
};
const positions={A:"浪的位置",B:"撥開的範圍",C:"觀看角度",D:"下潛深度"};
const copyNames={type:"主張",bare:"純圖",case:"短標"};
const stockNames={pearl:"珍珠白",dark:"深藍",mono:"黑白"};
const ratioNames={wide:"橫幅",tall:"直幅",square:"方幅"};
const cropNames={quiet:"遠景",field:"中景",close:"近景"};
const intro={work:"A",surface:"bare",format:"wide",tone:"pearl",sample:"A",cutFormat:"wide",
 proof:"A",ratio:"wide",stock:"pearl",copy:"type",crop:"field",impression:"still",
 borrow:"A",outcome:"bare",memory:"A"};
const startView=()=>({...intro,points:{...rests},tested:new Set(),traceKey:""});
let view=startView();
const stage=el("touch"),ending=el("ending");
const pixels=(c,live=false)=>{
 const size=c.clientWidth||640;
 return Math.round(Math.min(live?1070:1720,Math.max(live?520:720,size*Math.min(live?1.55:2.5,devicePixelRatio||1.25))));
};
const interactionFormat=()=>{
 const width=stage.clientWidth||innerWidth;
 return width>660||width>innerHeight*.81?"wide":"square";
};
const crisp=new WeakMap();
function drawOnce(c,opts){
 const width=pixels(c);
 const key=JSON.stringify([opts,width,lettersReady]);
 if(crisp.get(c)===key)return;
 visual.render(c,opts,width);crisp.set(c,key);
}
function press(key){
 for(const b of all('[data-select="'+key+'"]'))b.setAttribute("aria-pressed",String(b.dataset.val===view[key]));
}
function readout(c,k,x){
 c.setAttribute("aria-label",familyName(k)+"，"+positions[k]);
 c.setAttribute("aria-valuenow",Math.round(100*x));
 c.setAttribute("aria-valuetext",positionName(k,x)+"，"+Math.round(100*x)+"%");
}
let run=0,start=0,animating=false,wakes=[],pressure=0,contact=false,reframing=0;
let lastPaint=0,lettersReady=false;
function stop(){
 cancelAnimationFrame(reframing);reframing=0;
 cancelAnimationFrame(run);run=0;
 start=0;animating=false;pressure=0;wakes=[];contact=false;
 set(el("demo"),reduced.matches?"看下一格":"演示一次");
}
function liveStage(now=performance.now(),moving=false,reframe){
 if(mode!=="flow"||current!=="play")return;
 const k=view.work,x=view.points[k];
 const impact=wakes.map(p=>({...p,age:(now-p.at)/1000}));
 const o={family:k,ratio:interactionFormat(),copy:reframe==null?view.surface:"type",reframe,...pose(k,x,impact,pressure)};
 visual.render(stage,o,pixels(stage,moving));
 readout(stage,k,x);
 set(el("hint"),positions[k]+"　"+Math.round(100*x)+"%　·　已試 "+view.tested.size+" / 4");
 lastPaint=now;
}
// The title waits for the visitor's drawing to make space. The mark
// stays outside this field and is never moved, redrawn or faded.
function revealTitle(target){
 stop();
 const to=target==="type";
 view.surface=target;press("surface");
 if(reduced.matches){liveStage();return;}
 const began=performance.now();
 const step=now=>{
  const f=Math.max(0,Math.min(1,(now-began)/960));
  const eased=f*f*(3-2*f);
  if(f===1){reframing=0;liveStage();return;}
  liveStage(now,true,to?eased:1-eased);
  reframing=requestAnimationFrame(step);
 };
 reframing=requestAnimationFrame(step);
}
function advanceTime(now){
 run=0;
 if(mode!=="flow"||current!=="play"||document.hidden){stop();return;}
 if(animating){
   if(!start)start=now;
   const f=Math.min(1,(now-start)/4400);
   view.points[view.work]=performancePoint(view.work,f);
   if(f>=1){animating=false;start=0;set(el("demo"),"演示一次");}
 }
 wakes=wakes.filter(p=>now-p.at<1610);
 if(!contact&&pressure>.005)pressure*=Math.exp(-Math.min(90,now-lastPaint)*.006);
 if(pressure<=.005)pressure=0;
 const moving=animating||wakes.length>0||(!contact&&pressure>0);
 liveStage(now,moving||contact);
 if(moving)queue();
}
function queue(){if(!run)run=requestAnimationFrame(advanceTime);}
function stageInfo(){
 const k=view.work;
 set(el("folio"),"Walking Whale　0"+(families.indexOf(k)+1)+" / 04");
 set(el("instruction"),directions[k]);
 set(el("thought"),concepts[k][0]);set(el("reason"),concepts[k][1]);
 set(el("demo"),animating?"暫停":reduced.matches?"看下一格":"演示一次");
 liveStage();
}
const traceFamily=()=>inMotion(state)||(shortlist(state).length&&!shortlist(state).includes(view.borrow)?shortlist(state)[0]:view.borrow);
const sampleFamily=()=>onPaper(state)||view.sample;
const cropOf=()=>cuts.find(r=>r[0]===pick(state,"crop"))?.[0]||"field";
function finalPair(){
 const k=traceFamily(),still=onPaper(state),p=still||k;
 const crop=cropOf();
 if(view.traceKey!==state.context.trace){
  view.outcome="bare";view.traceKey=state.context.trace;press("outcome");
 }
 const phase=view.outcome;
 const live=phase==="keep"||phase==="bare";
 const label=inMotion(state)?"互動用 "+familyName(k):"互動暫借 "+familyName(k)+" 示範";
 const page=phase==="page";
 el("trace-extra").hidden=!!inMotion(state);
 for(const n of all('[data-select="borrow"]')){
  n.hidden=!!shortlist(state).length&&!shortlist(state).includes(n.dataset.val);
  n.setAttribute("aria-pressed",String(n.dataset.val===k));
 }
 $('[data-select="outcome"][data-val="plate"]').hidden=pick(state,"print")==="none";
 set(el("trace-name"),label+(pick(state,"print")==="none"?"。":still?"，靜稿用 "+familyName(still)+"。":"，靜稿暫借同款。"));
 ending.hidden=page;el("letter-page").hidden=!page;
 ending.tabIndex=live?0:-1;
 const x=view.points[k];
 if(!page){
  const ratio=ending.clientWidth<455?"square":"wide";
  if(live){
   ending.setAttribute("role","slider");ending.setAttribute("aria-valuemin",0);ending.setAttribute("aria-valuemax",100);
   readout(ending,k,x);
   drawOnce(ending,{family:k,ratio,crop:phase==="bare"||k!==p?"field":crop,copy:phase==="bare"?"bare":"type",...pose(k,x)});
  }else{
   ending.setAttribute("role","img");ending.setAttribute("aria-label",stills[p]+"，配英文主張");
   for(const a of ["min","max","now","text"])ending.removeAttribute("aria-value"+a);
   drawOnce(ending,{family:p,crop,ratio,copy:"type"});
  }
 }
 const msg={bare:directions[k]+" 再按「留手勢」。",keep:"保留您停下來的位置，換成能讀英文的構圖。仍可左右移動。",
  plate:"圖形停在"+familyName(p)+"的"+cropNames[crop]+"，每位讀者看到同樣的畫面。",page:"另一頁只留署名與文字，不必先操作才能閱讀。"};
 set(el("trace-hint"),msg[phase]);
}
function touchAt(c,x,y,initial){
 x=Math.round(1000*Math.min(1,Math.max(0,x)))/1000;
 const k=c===stage?view.work:traceFamily();
 if(c===ending&&!["bare","keep"].includes(view.outcome))return;
 view.points[k]=x;view.tested.add(k);
 if(c===ending){finalPair();return;}
 const now=performance.now();
 if(animating||reframing)stop();
 if(!reduced.matches&&(k==="A"||k==="D")){
   contact=!initial;pressure=k==="D"?0:initial?.68:Math.max(.12,Math.min(1,1-y+.05));
   if(initial||now-(wakes[0]?.at||0)>105){
    wakes.unshift({x,y,at:now});wakes.length=Math.min(wakes.length,3);
   }
 }
 queue();
}
function wire(c){
 let pointer=null,origin=null;
 const xy=(event,tap=false)=>{
  const r=c.getBoundingClientRect();
  touchAt(c,(event.clientX-r.left)/r.width,(event.clientY-r.top)/r.height,tap);
 };
 const release=()=>{
  pointer=null;origin=null;contact=false;
  if(c===stage)queue();
 };
 c.addEventListener("pointerdown",e=>{
  if(e.pointerType==="touch"||!e.isPrimary||e.button!==0)return;
  pointer=e.pointerId;c.setPointerCapture(pointer);xy(e,true);
 });
 c.addEventListener("pointermove",e=>{if(e.pointerId===pointer)xy(e);});
 for(const ev of ["pointerup","pointercancel","lostpointercapture"])c.addEventListener(ev,e=>{
   if(e.pointerId===pointer)release();
 });
 // Let the page scroll normally if the first decisive movement is vertical.
 c.addEventListener("touchstart",e=>{
   if(e.touches.length!==1){release();return;}
   const p=e.touches[0];origin={x:p.clientX,y:p.clientY,latched:false};
 },{passive:true});
 c.addEventListener("touchmove",e=>{
   if(!origin||e.touches.length!==1)return;
   const p=e.touches[0];
   if(!origin.latched){
     const dx=Math.abs(p.clientX-origin.x),dy=Math.abs(p.clientY-origin.y);
     if(Math.max(dx,dy)<4)return;
     if(dy>=dx){release();return;}
     origin.latched=true;
   }
   if(e.cancelable)e.preventDefault();
   xy(p);
 },{passive:false});
 c.addEventListener("touchend",e=>{
  if(origin&&e.changedTouches.length)xy(e.changedTouches[0],!origin.latched);
  release();
 },{passive:true});
 c.addEventListener("touchcancel",release,{passive:true});
 c.addEventListener("keydown",e=>{
   const k=c===stage?view.work:traceFamily(),v=view.points[k];
   const jump=e.shiftKey?.2:.04;
   const value={ArrowRight:v+jump,ArrowUp:v+jump,ArrowLeft:v-jump,ArrowDown:v-jump,Home:0,End:1,PageUp:v+.2,PageDown:v-.2}[e.key];
   if(typeof value!=="number")return;
   e.preventDefault();touchAt(c,value,.5,true);
 });
}
wire(stage);wire(ending);
el("demo").onclick=()=>{
 if(animating){stop();liveStage();return;}
 stop();view.tested.add(view.work);
 if(reduced.matches){
   const x=view.points[view.work];view.points[view.work]=x>=.98?0:Math.min(1,x+.24);liveStage();return;
 }
 animating=true;set(el("demo"),"暫停");queue();
};
el("origin").onclick=()=>{stop();view.points[view.work]=rests[view.work];liveStage();};
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
reduced.addEventListener?.("change",()=>{stop();liveStage();});
