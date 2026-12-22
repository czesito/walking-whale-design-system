// Every screen owns a single reader. Sample data never enters the interview.
const tapeReader=(()=>{
 const node=id=>document.getElementById(id);
 const root=document.querySelector(".ww-tape");
 const scope=root.closest("[data-controls]");
 const transcript=node("transcript"),card=node("station-card"),caption=node("segment-id");
 const machine=root.querySelector("[data-recorder]");
 const groups=s=>Array.from(root.querySelectorAll(s));
 const heads=groups("[data-spool]"),packs=groups("[data-pack]"),leaders=groups("[data-leader]");
 const slider=node("playhead");
 const gate=root.querySelector("[data-gate]"),needle=machine.querySelector("[data-needle]");
 const counter=machine.querySelector("[data-counter]");
 const cues=groups("[data-cue]"),entries=groups("[data-excerpt]");
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 const instant=()=>reduced.matches||scope.dataset.pace==="m0"||!!root.closest("[data-paused]");
 const length=()=>instant()?0:scope.dataset.pace==="m2"?1040:690;
 const active=n=>n.offsetWidth>0;
 let destination=0,position=.16,frame=0,source=null;
 const {initial,alternative,excerpts}=tapeSettings;
 const points=[.16,.5,.84];
 const at=excerpts.map(txt=>{const [m,s]=txt.split(":").map(Number);return m*60+s;});
 const two=x=>String(x).padStart(2,"0");
 const radius=(side,q)=>Math.sqrt(62**2+(side?q:1-q)*(149**2-62**2));
 const put=(n,name,x)=>n.setAttribute(name,x);
 function paint(q,speed=0){
  // Area is proportional to the length of the wound tape. The integrated
  // angle is proportional to the change in pack radius at fixed thickness.
  position=q;
  for(let i=0;i<2;i++){
   const r=radius(i,q),angle=(i?-21:24)+(i?-1:1)*(r-radius(i,.16))*6.83;
   put(packs[i],"transform","scale("+(r/150).toFixed(5)+")");
   put(heads[i],"transform","rotate("+angle.toFixed(2)+")");
   // Outer common tangent to the guide and its changing reel.
   const x=i?642:218,b=i?730:130,dx=b-x,dy=181,d=Math.hypot(dx,dy);
   const k=(r-18)/d,w=Math.sqrt(1-k*k)*(i?-1:1);
   const nx=(k*dx-w*dy)/d,ny=(k*dy+w*dx)/d;
   put(leaders[i],"d","M"+(x+nx*r)+" "+(187+ny*r)+"L"+(b+nx*18)+" "+(368+ny*18));
  }
  put(needle,"transform","rotate("+((q-.5)*36+speed*9).toFixed(2)+")");
  put(gate,"transform","translate("+(q*768).toFixed(2)+" 0)");
  const n=q<.5?0:1;
  const seconds=Math.round(at[n]+(at[n+1]-at[n])*(q-points[n])/.34);
  const time=two(Math.floor(seconds/60))+two(seconds%60);
  counter.textContent=Array.from(time).join(" ");
 }
 function wind(index,animate){
  cancelAnimationFrame(frame);frame=0;
  const start=position,end=points[index],before=performance.now();
  const ms=animate&&active(machine)?length()*(1+Math.abs(end-start)*.21):0;
  if(ms===0||Math.abs(end-start)<.001)return paint(end);
  function spin(now){
   const t=Math.min(1,Math.max((now-before)/ms,0)),f=t*t*t*(10+t*(-15+t*6));
   if(t===1||instant()||document.hidden){paint(end);frame=0;return;}
   paint(start+f*(end-start),Math.sin(t*Math.PI)*Math.sin(t*19));
   frame=requestAnimationFrame(spin);
  }
  frame=requestAnimationFrame(spin);
 }
 function sourceClose(returning){
  card.hidden=true;
  if(returning&&source?.isConnected&&active(source)){
   source.focus({preventScroll:true});
   source.scrollIntoView({block:"nearest",behavior:"instant"});
  }
  source=null;
 }
 function jump(index,animate=true){
  if(index<0||index>=entries.length)return;
  const changed=destination!==index;
  slider.value=String(index*100);
  put(slider,"aria-valuetext","Passage "+(index+1)+" at "+excerpts[index]);
  destination=index;
  sourceClose(false);
  for(let i=0;i<cues.length;i++){
   entries[i].setAttribute("aria-hidden",String(i!==index));
   entries[i].inert=i!==index;
   put(cues[i],"aria-pressed",String(i===index));
  }
  caption.textContent="Passage "+two(index+1)+" / 03";
  node("read-prev").disabled=index===0;
  node("read-next").firstElementChild.textContent=index===2?"First passage":"Next passage";
  wind(index,animate);
  if(animate&&changed&&!instant()){
   const el=entries[index];
   el.getAnimations?.().forEach(a=>a.cancel());
   el.animate?.([{opacity:.22,transform:"translateY(7px)"},{opacity:1,transform:"none"}],{duration:length()*.65,easing:"cubic-bezier(.18,.7,.2,1)"});
  }
 }
 // Winding is continuous while held. Release resolves to the nearest
 // marked excerpt. Arrow keys move exactly one excerpt at a time.
 slider.addEventListener("input",()=>{
  cancelAnimationFrame(frame);frame=0;
  const v=Number(slider.value)/100;
  paint(.16+v*.34);
  const closest=Math.round(v);
  put(slider,"aria-valuetext","Near passage "+(closest+1)+" at "+excerpts[closest]);
 });
 const land=()=>{
  const mark=Math.round(Number(slider.value)/100);
  if(mark!==destination||+slider.value!==100*destination||Math.abs(position-points[mark])>.001)jump(mark);
 };
 slider.addEventListener("change",land);
 slider.addEventListener("blur",land);
 slider.addEventListener("pointercancel",()=>jump(destination,false));
 slider.addEventListener("keydown",e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const n={ArrowRight:destination+1,ArrowUp:destination+1,ArrowLeft:destination-1,ArrowDown:destination-1,Home:0,End:2,
   PageUp:2,PageDown:0}[e.key];
  if(n!==undefined){e.preventDefault();jump(Math.min(2,Math.max(0,n)));}
 });
 for(const [i,key] of cues.entries()){
  key.onclick=()=>jump(i);
  key.onkeydown=e=>{
   if(e.altKey||e.metaKey||e.shiftKey||e.ctrlKey)return;
   const k={Home:0,End:2,ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3}[e.key];
   if(k===undefined)return;
   e.preventDefault();jump(k);cues[k].focus({preventScroll:true});
  };
 }
 node("read-next").onclick=()=>jump((destination+1)%3);
 node("read-prev").onclick=()=>{
  const atStart=destination===1;
  jump(destination-1);
  if(atStart)node("read-next").focus({preventScroll:true});
 };
 for(const a of groups("[data-citation]"))a.addEventListener("click",e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();source=a;card.hidden=false;
  card.focus({preventScroll:true});
  card.scrollIntoView({block:"nearest",behavior:instant()?"instant":"smooth"});
  if(!instant())card.animate?.([{opacity:.13,transform:"translateY(-5px)"},{opacity:1,transform:"none"}],{duration:length()*.64});
 });
 node("go-back").onclick=e=>{e.preventDefault();sourceClose(true);};
 transcript.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&!card.hidden){e.preventDefault();e.stopPropagation();sourceClose(true);}
 });
 const input=node("index-title"),submit=node("save-title"),undo=node("undo-title");
 const error=node("entry-error"),help=node("entry-help"),receipt=node("receipt");
 const reset=node("fill-title"),clear=node("clear-title");
 let saving=0,current=initial,previous=null;
 function status(label,title=current,saved=false){
  receipt.toggleAttribute("data-done",saved);
  node("record-label").textContent=label;
  node("record-value").textContent=title;
  node("tape-name").textContent=current;
 }
 function report(bad){
  error.hidden=!bad;
  help.hidden=bad&&scope.dataset.error!=="v2";
  if(bad)put(input,"aria-invalid","true");else input.removeAttribute("aria-invalid");
 }
 function entered(){
  if(input.value.trim())report(false);
  const same=input.value.trim()===current;
  status("Current title",current,false);
  if(same&&previous!==null)status("Saved on this page",current,true);
 }
 function fill(value,focus=true){
  if(saving)return;
  input.value=value;report(false);entered();
  if(focus){input.focus();input.select();}
 }
 function busy(on){
  for(const n of [submit,reset,clear,undo]){
   if(on)put(n,"aria-disabled","true");else n.removeAttribute("aria-disabled");
  }
  put(submit,"aria-busy",String(on));
  submit.firstElementChild.textContent=on?"Saving…":"Save title";
  input.readOnly=on;
 }
 function save(moveFocus=true){
  if(saving)return;
  const title=input.value.trim();
  if(!title){report(true);if(moveFocus)input.focus();return;}
  if(title===current){status("Already on this page",current,true);return;}
  report(false);busy(true);status("Saving on this page",title);
  function complete(){
   previous=current;current=title;
   saving=0;input.value=title;busy(false);
   undo.hidden=false;status("Saved on this page",current,true);
  }
  if(instant())complete();else saving=setTimeout(complete,530);
 }
 undo.onclick=()=>{
  if(saving||previous===null)return;
  const draft=current;
  current=previous;previous=null;undo.hidden=true;
  input.value=draft;report(false);status("Restored",current);
  submit.focus({preventScroll:true});
 };
 input.oninput=entered;
 input.onkeydown=e=>{
  if(e.key!=="Enter"||e.isComposing||e.keyCode===229||e.repeat)return;
  e.preventDefault();save();
 };
 reset.onclick=()=>fill(alternative);
 clear.onclick=()=>fill("");
 submit.onclick=save;
 function rewind(){
  if(saving)clearTimeout(saving);
  saving=0;busy(false);current=initial;previous=null;undo.hidden=true;
  fill(alternative,false);jump(0,false);
 }
 function settle(){
  slider.value=String(destination*100);
  put(slider,"aria-valuetext","Passage "+(destination+1)+" at "+excerpts[destination]);
  wind(destination,false);
 }
 reduced.addEventListener?.("change",settle);
 document.addEventListener("visibilitychange",()=>{if(document.hidden)settle();});
 rewind();
 if(location.hash==="#station-card"){card.hidden=false;source=groups("[data-citation]")[0];}
 return {jump,rewind,settle,root,save,fill,refreshError:()=>report(!error.hidden),next:()=>jump((destination+1)%3),get current(){return destination;}};
})();
