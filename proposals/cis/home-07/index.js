// The site and the review use the same dialog. No answer or selection is
// written to a device. A closing gesture runs the opening drawings backwards.
function bindContents({paused,rest,here,go,changed=()=>{}}){
 const box=document.getElementById("menu"),leaf=box.querySelector("#folio"),contents=box.querySelector("#contents");
 const links=Array.from(contents.querySelectorAll("[data-jump-to]"));
 const tabs=Array.from(box.querySelectorAll("[data-design-key]"));
 const close=box.querySelector("#shut"),toggle=box.querySelector("#menu-motion");
 const flap=box.querySelector("[data-outside]"),trial=box.querySelector("#design-label");
 const clamp=x=>Math.min(1,Math.max(0,x));
 let design="b",level=0,busy=0,launch=null,action=0,press=null,blockClick=false;
 let tracks=[],finish=null,lastPull=-Infinity;
 // A quick tap immediately after a swipe can have both pointer events but
 // no compatibility click. Only a completed pull arms this short fallback.
 function trigger(button,invoke){
  let start=null,timer=0;
  button.onclick=()=>{clearTimeout(timer);if(!box.open)invoke();};
  button.addEventListener("pointerdown",e=>{
   start=e.pointerType==="touch"&&e.isPrimary&&performance.now()-lastPull<480?e:null;
  });
  button.addEventListener("pointercancel",()=>{start=null;});
  button.addEventListener("pointerup",e=>{
   const from=start;start=null;
   if(!from||from.pointerId!==e.pointerId||Math.hypot(from.clientX-e.clientX,from.clientY-e.clientY)>8)return;
   if(e.timeStamp-from.timeStamp>350)return;
   clearTimeout(timer);
   timer=setTimeout(()=>{if(!box.open&&button.getClientRects().length&&!document.hidden)invoke();},65);
  });
 }
 const time={a:580,b:680,c:540,d:660,e:435};
 function release(){
  cancelAnimationFrame(busy);busy=0;finish=null;
  for(const {a} of tracks)a.cancel();
  tracks=[];
 }
 function motion(n,keys,start=0,stop=1,easing="cubic-bezier(.21,.66,.24,1)"){
  if(!n||!n.animate)return;
  const a=n.animate(keys,{duration:1000,easing,fill:"both"});
  a.pause();tracks.push({a,start,stop});
 }
 const from=(x,y)=>[{transform:"translate3d("+x+","+y+",0)"},{transform:"translate3d(0,0,0)"}];
 function tide(k){
  const coords=Array.from({length:19},(_,i)=>{
   const w=100*(1-k)+Math.sin(Math.PI*k)*(10*Math.sin(i*.43+.4)-5);
   return w.toFixed(2)+"% "+(100*i/18).toFixed(2)+"%";
  }).reverse();
  return "polygon(100% 0%,100% 100%,"+coords.join(",")+")";
 }
 function prepare(){
  motion(flap,[{opacity:0},{opacity:1}],0,.91);
  if(design==="b"){
   motion(leaf,[{clipPath:tide(0)},{clipPath:tide(.54),offset:.54},{clipPath:tide(1)}],0,.81);
   motion(box.querySelector(".ww-ix__chart"),[{opacity:.12,transform:"translateY(-18%)"},{opacity:1,transform:"none"}],.11,1);
   const target=links.find(n=>n.hasAttribute("aria-current"))||links[0];
   const end=target.offsetTop+target.offsetHeight/2;
   motion(box.querySelector(".ww-ix__lamp"),[
    {transform:"translateY(0)",opacity:0},
    {opacity:1,offset:.28},
    {opacity:1,offset:.85},
    {transform:"translateY("+end+"px)",opacity:0}
   ],.25,1);
  }else if(design==="e"){
   motion(leaf,from("0","119%"),0,.95);
   motion(box.querySelector(".ww-ix__tide"),from("0","48%"),0,.94);
  }else if(design==="c"){
   motion(leaf,from("105%","0"),0,.92);
   motion(box.querySelector(".ww-ix__crease"),from("12px","0"),0,.9);
   for(const n of document.querySelectorAll("body.ww-atlas > :is(#mast,main,footer), #menu #behind")){
    motion(n,[{transform:"translateX(0)"},{transform:"translateX(-9vw)"}],0,.92);
   }
  }else if(design==="d"){
   motion(leaf,[{clipPath:"inset(0 0 0 100%)"},{clipPath:"inset(0 0 0 0%)"}],0,.71);
   for(const [i,n] of [...contents.querySelectorAll(".ww-ix__plate")].entries()){
    motion(n,[{clipPath:"inset(0 100% 0 0)"},{clipPath:"inset(0 0% 0 0)"}],.26+i*.035,.82+i*.035);
   }
  }else{
   motion(leaf,from("124%","0"),0,.89);
   motion(box.querySelector(".ww-ix__edge"),[{transform:"scaleX(.36)"},{transform:"scaleX(1.17)",offset:.49},{transform:"scaleX(1)"}],0,1);
  }
  for(const [i,n] of links.entries()){
   const start=design==="e"?.04+i*.017:.09+.037*i;
   const offset=design==="a"?"translateX(36px)":design==="b"?"translateY(-11px)":design==="c"?"translateX(16px)":"translateY(14px)";
   motion(n,[{opacity:.03,transform:offset},{opacity:1,transform:"none"}],start,start+.62);
  }
 }
 function render(x){
  level=clamp(x);
  for(const {a,start,stop} of tracks)a.currentTime=clamp((x-start)/(stop-start))*1000;
 }
 function slide(to,duration,done){
  if(busy)cancelAnimationFrame(busy);
  busy=0;
  const base=level,at=performance.now(),ms=duration*Math.abs(to-base);
  function end(){
   busy=0;finish=null;render(to);
   box.dataset.phase=to?"open":"closed";
   if(done)done();
  }
  finish=end;
  box.dataset.phase=to?"opening":"closing";
  if(paused()||!tracks.length||ms<3||document.hidden){end();return;}
  function frame(now){
   const progress=clamp((now-at)/ms);
   if(progress>=1){end();return;}
   render(base+(to-base)*progress);busy=requestAnimationFrame(frame);
  }
  busy=requestAnimationFrame(frame);
 }
 function still(){
  if(finish){cancelAnimationFrame(busy);finish();}
  toggle.textContent=paused()?"Play motion":"Pause motion";
  box.toggleAttribute("data-still",paused());
 }
 function current(){
  const id=here()||"top";
  for(const n of links){
   if(n.dataset.jumpTo===id)n.setAttribute("aria-current","location");
   else n.removeAttribute("aria-current");
  }
  contents.scrollTop=0;
  const item=links.find(n=>n.hasAttribute("aria-current"));
  if(item&&contents.clientHeight){
   const bottom=item.getBoundingClientRect().bottom-contents.getBoundingClientRect().top;
   if(bottom>contents.clientHeight)contents.scrollTop=bottom-contents.clientHeight+12;
  }
 }
 function present(k,fromTab=false){
  release();design=k;box.dataset.design=k;
  let selected;
  for(const b of tabs){
   const on=b.dataset.designKey===design;
   if(on)selected=b;
   b.setAttribute("aria-pressed",String(on));
  }
  trial.textContent=k.toUpperCase()+" · "+selected.dataset.name;
  still();current();sizing();changed(k);
  const active=fromTab?selected:close;
  active.focus({preventScroll:true});
  prepare();render(0);slide(1,time[k]);
 }
 function open(trigger,k=design){
  if(!tabs.some(n=>n.dataset.designKey===k))k="a";
  action++;press=null;blockClick=false;
  if(!box.open){
   launch=trigger;
   launch?.setAttribute("aria-expanded","true");
   box.dataset.design=k;box.showModal();
  }
  present(k);
 }
 function finishClose(id){
  release();
  const origin=launch;
  launch=null;press=null;blockClick=false;
  if(box.open)box.close();
  origin?.setAttribute("aria-expanded","false");
  if(id)go(id,origin);
  else (origin?.hidden?document.getElementById("toggle"):origin)?.focus({preventScroll:true});
 }
 function dismiss(id=""){
  if(!box.open)return;
  ++action;
  slide(0,id?235:315,()=>finishClose(id));
 }
 for(const b of tabs)b.onclick=()=>{
  const request=++action;
  slide(0,177,()=>{if(request===action)present(b.dataset.designKey,true);});
 };
 for(const a of links)a.addEventListener("click",e=>{
  if(e.metaKey||e.shiftKey||e.ctrlKey||e.altKey)return;
  e.preventDefault();dismiss(a.dataset.jumpTo);
 });
 close.onclick=flap.onclick=()=>dismiss();
 toggle.onclick=()=>{rest(!paused());still();};
 box.addEventListener("cancel",e=>{e.preventDefault();dismiss();});
 box.addEventListener("close",()=>{if(!box.open&&launch)finishClose("");});
 box.addEventListener("keydown",e=>{
  if(e.key!=="Tab")return;
  const first=close,last=tabs.at(-1);
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
 });
 // Native vertical scrolling has priority in short windows. For the low
 // tray, a downward pull starts only at the top of its scrollable portion.
 function sizing(){
  // A translated link can extend scrollHeight during its entrance. Only
  // the untransformed rows decide whether the tray needs vertical scroll.
  const scroll=contents.querySelector("nav").offsetHeight>contents.clientHeight+2;
  box.toggleAttribute("data-scrollable",scroll);
 }
 if(window.ResizeObserver){
  const watcher=new ResizeObserver(sizing);
  watcher.observe(contents);watcher.observe(contents.querySelector("nav"));
 }
 leaf.addEventListener("dragstart",e=>e.preventDefault());
 leaf.addEventListener("pointerdown",e=>{
  if(e.button||!e.isPrimary||busy||level<1||e.target.closest("button"))return;
  if(design==="e"&&e.target.closest("nav")&&box.hasAttribute("data-scrollable"))return;
  blockClick=false;
  press={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,drag:false,amount:0};
 });
 leaf.addEventListener("pointermove",e=>{
  if(!press||press.id!==e.pointerId)return;
  const dx=e.clientX-press.x,dy=e.clientY-press.y;
  const along=design==="e"?dy:dx,across=design==="e"?dx:dy;
  if(!press.drag){
   if(Math.hypot(dx,dy)<9)return;
   if(along<=Math.abs(across)*1.12){press=null;return;}
   press.drag=blockClick=true;
   if(leaf.hasPointerCapture?.(e.pointerId)===false&&leaf.setPointerCapture)try{leaf.setPointerCapture(e.pointerId);}catch{}
  }
  press.amount=Math.max(0,along);
  const extent=design==="e"?leaf.offsetHeight:leaf.offsetWidth;
  if(!paused())render(1-Math.pow(clamp(press.amount/extent),.36)*.86);
 });
 for(const event of ["pointerup","pointercancel","lostpointercapture"])leaf.addEventListener(event,e=>{
  // Touch initially belongs to a link. Its implicit lostcapture bubbles
  // when the moving sheet takes over. Only losing the sheet ends a drag.
  if(event==="lostpointercapture"&&e.target!==leaf)return;
  if(!press||press.id!==e.pointerId)return;
  const p=press;press=null;
  if(!p.drag)return;
  if(event==="pointerup")lastPull=performance.now();
  if(event==="pointerup"&&(p.amount>Math.min(99,leaf.clientWidth*.25)||(p.amount>42&&p.amount/Math.max(1,e.timeStamp-p.t)>.5)))dismiss();
  else slide(1,445);
  setTimeout(()=>{blockClick=false;},160);
 });
 box.addEventListener("click",e=>{if(blockClick&&e.detail){e.preventDefault();e.stopImmediatePropagation();blockClick=false;}},true);
 document.addEventListener("visibilitychange",()=>{if(document.hidden&&box.open)still();});
 return {open,dismiss,still,render,trigger,get design(){return design;}};
}
