// Measure the actual departure and destination. The conversation is already
// committed when the flourish starts, so minimizing, resizing and switching
// midway cannot lose or duplicate the message.
let flightFrames=[];
function relative(n){
 const a=stage.getBoundingClientRect(),b=n.getBoundingClientRect();
 return {x:b.x-a.x,y:b.y-a.y,cx:b.x-a.x+b.width/2,cy:b.y-a.y+b.height/2,w:b.width,h:b.height};
}
function measureDeparture(){
 const ghost=stage.cloneNode(false),sheet=cover.cloneNode(true);
 // Keep a brief, inert copy of the departing composition. It has no IDs,
 // names, active controls or handlers. The real thread is already editable.
 ghost.classList.add("ww-ac__echo");
 ghost.removeAttribute("role");ghost.removeAttribute("aria-label");
 ghost.inert=true;ghost.setAttribute("aria-hidden","true");
 ghost.append(sheet);
 for(const n of [ghost,sheet,...all("[id],label,button,textarea",sheet)]){
  for(const k of ["name","id","for","aria-controls","aria-expanded","tabindex"])n.removeAttribute(k);
 }
 const old=sheet.querySelector("canvas");
 if(old&&!el("beside").hidden)old.getContext("2d").drawImage($("#beside canvas"),0,0);
 return {box:relative(el("opening-row")),text:relative(opening),button:relative(el("dispatch")),ghost};
}
function finishFlight(){
 const playing=flightFrames;flightFrames=[];
 for(const a of playing){a.onfinish=null;a.cancel();}
 lines.setAttribute("hidden","");
 el("flying").hidden=true;
 el("flying").textContent="";
 $(".ww-ac__echo",stage)?.remove();
 stage.removeAttribute("data-in-flight");
}
function passage(n,keys,opts){
 const motion=n.animate(keys,{fill:"both",easing:"cubic-bezier(.24,.6,.16,1)",...opts});
 flightFrames.push(motion);return motion;
}
function transfer(from,words,to=all("[data-by=visitor]",log).at(-1)){
 finishFlight();
 if(life.paused||!chat.animate||!to||from.box.w<1)return;
 const kind=settings.flight,a=from.button,b=relative(beacon),c=relative(chat);
 const x=b.cx||stage.clientWidth-54,y=b.cy||stage.clientHeight-52;
 const tx=x-c.cx,ty=y-c.cy;
 const line=kind==="line",ripple=kind==="wake",fold=kind==="fold";
 const delay=line?510:ripple?235:132;
 const end=fold?945:delay+560;
 const small=fold?.95:ripple?.35:.76;
 const src=fold?[0,26]:[tx*(1-small),ty*(1-small)];
 const arrival=relative(to);
 stage.dataset.inFlight=kind;
 const echo=from.ghost;
 $(".ww-ac__opening",echo).value=fold?"":words;
 $(".ww-ac__opening",echo).placeholder="";
 $(".ww-ac__dispatch",echo).disabled=false;
 stage.append(echo);
 passage(echo,[{opacity:1},{opacity:0,transform:"translateY(-10px)"}],{delay:line?148:48,duration:540,easing:"ease-in-out"});
 passage(cover,[{opacity:0},{opacity:1}],{delay:line?480:395,duration:520,easing:"ease-in-out"});
 passage(chat,[{opacity:0,transform:`translate(${src[0]}px,${src[1]}px) scale(${small})`},{opacity:1,transform:"none"}],{delay,duration:fold?460:520});
 if(!fold){
  lines.removeAttribute("hidden");
  const path=$("path",lines),[dot,ring]=all("circle",lines);
  const origin=relative(stage);
  lines.setAttribute("viewBox",`0 0 ${origin.w} ${origin.h}`);
  path.toggleAttribute("hidden",ripple);
  if(line){
   const bend=(x-a.cx)*.62-Math.max(0,1-Math.abs(x-a.cx)/130)*44;
   const p=`M${a.cx} ${a.cy} C${a.cx+bend} ${a.cy+4}, ${x-bend*.62} ${y-26}, ${x} ${y}`;
   path.setAttribute("d",p);
   const len=path.getTotalLength();
   path.setAttribute("stroke-dasharray",len+" "+len);
   passage(path,[{strokeDashoffset:String(len),opacity:0},{strokeDashoffset:"0",opacity:1,offset:.58},{strokeDashoffset:String(-len),opacity:0}],{duration:770,easing:"ease-in-out"});
   const frames=[];
   for(let i=0;i<=28;i++){
    const u=i/28,m=path.getPointAtLength(u);
    frames.push({transform:`translate(${m.x}px,${m.y}px)`,opacity:i===0||i===28?0:1});
   }
   passage(dot,frames,{duration:490,easing:"ease-in-out"});
  }else{
   passage(dot,[{opacity:.52,transform:`translate(${x}px,${y}px) scale(1)`},{opacity:0,transform:`translate(${x}px,${y}px) scale(12)`}],{duration:490});
  }
  ring.setAttribute("vector-effect","non-scaling-stroke");
  passage(ring,[{opacity:.9,transform:`translate(${x}px,${y}px) scale(2.65)`},{opacity:0,transform:`translate(${x}px,${y}px) scale(${line?10:16})`}],{delay:line?380:0,duration:line?475:720});
  passage(port,[{visibility:"visible",opacity:1},{visibility:"visible",opacity:1,offset:.64},{visibility:"hidden",opacity:0}],{duration:delay+200});
 }else{
  const box=el("flying");
  box.hidden=false;put(box,words);
  const target=arrival,w=Math.max(92,Math.min(from.text.w,stage.clientWidth*.75,560));
  const destX=target.cx-w/2,destY=target.cy;
  const factor=Math.min(1,target.w/w);
  passage(box,[{left:from.text.x+"px",top:from.text.cy-22+"px",width:w+"px",opacity:1,transform:"scale(1)"},
    {left:destX+"px",top:destY-22+"px",width:w+"px",opacity:1,transform:"scale("+factor+")",offset:.79},
    {left:destX+"px",top:destY-22+"px",width:w+"px",opacity:0,transform:"scale("+factor+")"}],
   {duration:775,easing:"cubic-bezier(.35,.03,.12,1)"});
  passage(to,[{opacity:0},{opacity:1}],{delay:485,duration:242});
 }
 const last=to.nextElementSibling;
 const final=passage(last||chat,[{opacity:0,transform:"translateY(9px)"},{opacity:1,transform:"none"}],{delay:end-165,duration:340});
 final.onfinish=finishFlight;
}
