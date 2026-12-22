// Ink geometry and annotations share the same affine transformation. The
// overlay coordinates are logical CSS pixels, independent of screen density.
function openPrint(root){
 const q=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s));
 const films=all("[data-film]"),area=q(".ww-edition10__stage"),range=q("#expose"),out=q("output");
 const pins=all("[data-pin]"),links=all("[data-detail]"),caption=q(".ww-edition10__readout");
 const overlay=q(".ww-edition10__pins"),lines=all("[data-wires] path"),lens=q("[data-lens]");
 const techniques=all("[data-tech]"),join=q("#join"),reading=q("#reading");
 const put=(e,attrs)=>{for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);};
 const bounds=(x,a,b)=>Math.max(a,Math.min(b,x));
 const move=(e,x,y)=>put(e,{transform:`translate(${x} ${y})`});
 const project=([a,b,c,d,e,f],x,y)=>[a*x+c*y+e,b*x+d*y+f];
 const pref=matchMedia("(prefers-reduced-motion:reduce)");
 const inert=()=>pref.matches||!!root.closest("[data-paused]")||document.hidden;
 let w=0,h=0,mode="d1",target=1,frame=0;
 let current=[initial,0,pinData[1][1],pinData[1][2]],end=current.slice(),drag=null;
 const last={d1:initial,d2:34,d3:pinData[1][1]};
 const attr=(key,value)=>{if(root.dataset[key]!==value)root.dataset[key]=value;};
 function labels(transforms){
  if(!w||!h)return;
  const large=w>=640,k=w/1200,kind=root.dataset.leaders,one=kind==="l2",long=kind==="l0"&&large;
  // Lead away from the lens at small widths, never over its centre.
  attr("scale",large?"wide":"narrow");
  for(const [i,g] of pins.entries()){
   const [layer,x,y]=pinData[i],chosen=i===target,draw=chosen||!one||mode==="d3";
   const [u,v]=project(transforms[layer],x,y).map(n=>n*k);
   const tag=g.querySelector("[data-tagline]"),point=g.querySelector("[data-index]");
   let ex=u,ey=v,d="";
   if(long||large&&one&&chosen){
    const left=i!==2,L=left?w*.037:w*.963-97;
    const Y=i===0?h*.145:i===1?h*.795:h*.65;
    ex=L;ey=Y;
    d=`M${u} ${v}L${left?L+96:L} ${Y}H${left?L:L+96}`;
   }else{
    const rise=i===1?1:-1;
    const plain=mode!=="d3"&&(kind==="l0"||one&&!chosen);
    const step=plain?0:Math.min(140,Math.max(42,k*(mode==="d3"?221:135)));
    ex=bounds(u+(i===0?-1:1)*step*(i===2?.24:.67),23,w-23);
    ey=bounds(v+rise*step*.76,23,h-23);
    if(!plain)d=`M${u} ${v}L${ex} ${ey}`;
   }
   put(g,{"data-current":chosen});
   put(tag,{visibility:long||large&&one&&chosen?"visible":"hidden"});
   put(point,{visibility:long||large&&one&&chosen?"hidden":"visible"});
   move(tag,ex,ey);move(point,ex,ey);
   put(g.querySelector(".ww-annot__dot"),{cx:u,cy:v,visibility:draw&&d?"visible":"hidden"});
   for(const path of g.querySelectorAll("path"))put(path,{d:draw?d:""});
  }
 }
 function render(values){
  current=values.slice();
  const [space,offset,x,y]=current;
  const tr=films.map((n,i)=>{
   const m=matrix(i,space,offset);
   put(n,{transform:"matrix("+m.join(" ")+")"});
   const back=n.querySelector("[data-backing]");
   if(back)put(back,{opacity:Math.min(1,space/39)});
   return m;
  });
  const corners=[[35,35],[925,35],[35,365],[925,365]];
  lines.forEach((n,i)=>put(n,{d:"M"+tr.map(m=>project(m,...corners[i]).join(" ")).join("L")}));
  put(q("[data-wires]"),{opacity:Math.min(.8,space/70)});
  if(mode==="d3"){
   const cx=bounds(120+x,174,1026),cy=bounds(180+y,172,588);
   move(lens,cx,cy);
   put(q("[data-view]"),{transform:`scale(2.55) translate(${-x} ${-y})`});
  }
  labels(tr);
 }
 function animate(values,smooth=true){
  cancelAnimationFrame(frame);frame=0;
  const before=current.slice(),time=performance.now();
  end=values.slice();
  if(!smooth||inert()||!w||before.every((n,i)=>Math.abs(n-end[i])<.025))return render(end);
  function advance(now){
   const t=bounds((now-time)/1040,0,1),f=t*t*t*(10+t*(-15+t*6));
   if(t===1||inert()){render(end);frame=0;return;}
   render(end.map((n,i)=>before[i]+(n-before[i])*f));
   frame=requestAnimationFrame(advance);
  }
  frame=requestAnimationFrame(advance);
 }
 function measure(){
  const rect=area.getBoundingClientRect();
  w=rect.width;h=rect.height;
  if(w>0){put(overlay,{viewBox:"0 0 "+w+" "+h});render(current);}
 }
 function detail(i,aim=true){
  target=i;
  for(const [n,b] of links.entries())put(b,{"aria-pressed":n===i});
  caption.hidden=root.dataset.caption==="g2";
  caption.textContent=pinData[i][4];
  if(mode==="d3"&&aim)position(pinData[i][1],true,pinData[i][2]);
  else if(w)labels(films.map((_,j)=>matrix(j,current[0],current[1])));
 }
 function position(val,smooth=false,y){
  const v=bounds(Math.round(val),+range.min,+range.max);
  last[mode]=v;
  range.value=String(v);
  let text,action,goal;
  if(mode==="d1"){
   text=v+"%";action=v>0?"Join layers":"Separate";
   goal=[v,0,end[2],end[3]];
   reading.textContent=v===0?"The copper fin fits inside the white opening. Separate the layers to see the cut in the blue plate.":"Drag sideways to bring the two inks together. The blue plate leaves an opening for the copper fin.";
  }else if(mode==="d2"){
   text=v===0?"Aligned":(v>0?"+":"")+v;action=v===0?"Shift ink":"Align inks";
   goal=[0,v,end[2],end[3]];
   reading.textContent=v===0?"The crosses now coincide. Check the thin white edge where the fin meets the whale.":"Move the copper ink until the two crosses at each corner look like one.";
  }else{
   text="2.55×";action="Next detail";
   goal=[0,0,v,y??end[3]];
   reading.textContent="Move the lens by dragging or using the arrow keys. Choose a detail below to jump to it.";
  }
  out.textContent=text;
  join.firstElementChild.textContent=action;
  put(range,{"aria-valuetext":mode==="d3"?Math.round(v/9.6)+"% across, "+Math.round(goal[3]/4)+"% down the print":mode==="d2"&&v?Math.abs(v)+" steps "+(v>0?"right":"left"):text});
  animate(goal,smooth);
  root.dispatchEvent(new CustomEvent("proof:view",{detail:{mode,offset:v}}));
 }
 function view(id,smooth=true,example=false){
  if(example&&id==="d2")last.d2=34;
  if(example&&id==="d1")last.d1=initial;
  mode=id;
  attr("technique",id);
  for(const t of techniques)put(t,{"aria-pressed":t.dataset.tech===id});
  const [word,min,max]=id==="d1"?["Spread",0,100]:id==="d2"?["Offset",-48,48]:["Lens",0,960];
  put(range,{min,max});q("label").textContent=word;
  put(lens,{visibility:id==="d3"?"visible":"hidden"});
  position(id==="d3"?pinData[target][1]:last[id],smooth,pinData[target][2]);
 }
 function style(leaders,type){
  attr("leaders",leaders);attr("caption",type);
  detail(target,false);measure();
 }
 for(const [i,button] of links.entries()){
  button.disabled=false;
  button.addEventListener("click",()=>detail(i));
 }
 function inspect(ev){
  const pin=ev.target.closest("[data-pin]");
  if(pin)return detail(+pin.dataset.pin);
  if(mode==="d3"){
   const r=area.getBoundingClientRect();
   position((ev.clientX-r.left)*1200/r.width-120,true,bounds((ev.clientY-r.top)*760/r.height-180,0,400));
  }
 }
 // Only horizontal drags take over. Scrolling remains native on touch.
 area.addEventListener("pointerdown",e=>{
  if(!e.isPrimary||e.button!==0)return;
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,start:current[mode==="d1"?0:1],locked:false};
 });
 area.addEventListener("pointermove",e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.locked){
   if(Math.max(Math.abs(dx),Math.abs(dy))<6)return;
   if(Math.abs(dy)>Math.abs(dx)&&e.pointerType!=="mouse"){drag=null;return;}
   drag.locked=true;area.setPointerCapture(e.pointerId);
  }
  if(mode==="d3"){
   const r=area.getBoundingClientRect();
   position((e.clientX-r.left)*1200/w-120,false,bounds((e.clientY-r.top)*760/h-180,0,400));
  }else position(drag.start+dx/w*(mode==="d1"?180:204));
 });
 area.addEventListener("pointerup",e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(!drag.locked)inspect(e);
  else if(mode==="d2"&&Math.abs(last.d2)<4)position(0,true);
  drag=null;
 });
 area.addEventListener("pointercancel",e=>{if(e.pointerId===drag?.id)drag=null;});
 // Touch implicitly captures the SVG item under the fingertip. Transferring
 // that capture to the stage fires a bubbling loss event on the old item.
 area.addEventListener("lostpointercapture",e=>{
  if(e.target===area&&e.pointerId===drag?.id)drag=null;
 });
 for(const button of techniques)button.addEventListener("click",()=>view(button.dataset.tech));
 range.oninput=()=>position(+range.value);
 range.onkeydown=e=>{
  if(mode!=="d3"||!["ArrowDown","ArrowUp","ArrowLeft","ArrowRight"].includes(e.key)||e.altKey||e.metaKey||e.ctrlKey)return;
  e.preventDefault();
  const rate=e.shiftKey?42:11;
  const dx=e.key==="ArrowRight"?rate:e.key==="ArrowLeft"?-rate:0;
  const dy=e.key==="ArrowDown"?rate:e.key==="ArrowUp"?-rate:0;
  position(end[2]+dx,false,bounds(end[3]+dy,0,400));
 };
 join.onclick=()=>mode==="d3"?detail((target+1)%3):position(mode==="d1"?(last.d1>0?0:initial):(last.d2===0?34:0),true);
 q(".ww-edition10__tools").hidden=q(".ww-edition10__rail").hidden=false;
 root.dataset.enhanced="";
 new ResizeObserver(measure).observe(area);
 const reset=()=>{last.d1=initial;last.d2=34;target=1;view("d1",false);detail(1,false);measure();};
 reset();
 return {measure,style,view,reset,detail,settle:()=>animate(end,false)};
}
