// A local visual exercise. These words are not questionnaire answers.
const postTrial=(()=>{
 const node=id=>document.getElementById(id);
 const box=node("post-box"),start=node("message-begin"),back=node("resume-post");
 const field=node("first-phrase"),second=node("reply-phrase"),log=node("post-log");
 const ball=node("post-ball"),contact=node("post-human"),address=node("post-address");
 const stage=box.closest(".ww-post"),host=stage.closest("[data-controls]");
 const less=matchMedia("(prefers-reduced-motion: reduce)");
 let count=0,active=false,pending=0,last=0,elapsed=0,flight=null,example=0;
 const examples=["I can’t find an old recording.","We call one room by three names.","I’m not sure what to ask yet."];
 const still=()=>less.matches||host.dataset.pace==="m0"||document.hidden;
 function refresh(force=false){
  if(pending)cancelAnimationFrame(pending);pending=0;
  if(stage.hidden||!stage.isConnected||document.hidden||!count||!stage.offsetWidth)return;
  const now=performance.now();
  if(!force&&now-last<40){pending=requestAnimationFrame(()=>refresh());return;}
  elapsed+=Math.min(.09,Math.max(0,(now-last)/1000));last=now;
  const canvas=active?node("post-tail"):ball.querySelector("canvas");
  engrave(canvas,{t:elapsed,reply:active?1:0,css:canvas.offsetWidth||48});
  if(!less.matches)pending=requestAnimationFrame(()=>refresh());
 }
 function update(n){
  const btn=n===field?node("first-dispatch"):node("reply-dispatch");
  btn.disabled=!n.value.trim();
  n.rows=1;
  n.rows=Math.min(3,Math.max(1,Math.round((n.scrollHeight-20)/24)));
 }
 function show(open){
  active=open;
  box.hidden=!active;ball.hidden=active||!count;start.hidden=!!count;back.hidden=!count;
  stage.toggleAttribute("data-speaking",active);
  refresh(true);
 }
 function details(value){
  address.hidden=!value;
  contact.setAttribute("aria-expanded",String(value));
 }
 function line(kind,s){
  const p=document.createElement("p");
  p.dataset.speaker=kind;p.textContent=s;log.append(p);return p;
 }
 function send(n){
  const s=n.value.trim();
  if(!s||n.disabled)return;
  const origin=n.getBoundingClientRect();
  const beginning=!count;
  count++;
  details(false);
  const phrase=line("you",s);
  line("guide",beginning?"What do you remember about the last time you found it? You can also talk with our team.":"That gives us a place to start. Our team would be happy to hear from you.");
  n.value="";update(n);show(true);
  log.scrollTop=log.scrollHeight;
  if(beginning&&!still()){
   const r=phrase.getBoundingClientRect();
   flight=phrase.animate?.([{transform:"translate("+(origin.left-r.left)+"px,"+(origin.top-r.top)+"px)",opacity:.4},{transform:"none",opacity:1}],
     {duration:host.dataset.pace==="m2"?790:525,easing:"cubic-bezier(.18,.73,.27,1)"});
   if(flight&&log.scrollHeight<=log.clientHeight+1){
    log.toggleAttribute("data-arriving",true);
    const run=flight;
    run.finished.catch(()=>{}).then(()=>{if(flight===run)log.removeAttribute("data-arriving");});
   }
  }
  if(!matchMedia("(pointer:coarse)").matches)second.focus({preventScroll:true});
  else node("post-fold").focus({preventScroll:true});
 }
 function reset(){
  flight?.cancel();flight=null;log.removeAttribute("data-arriving");
  count=0;example=0;field.value=second.value="";
  for(const n of [field,second])update(n);
  log.replaceChildren();show(false);details(false);
 }
 for(const [n,sendKey] of [[field,"first-dispatch"],[second,"reply-dispatch"]]){
  n.addEventListener("input",()=>update(n));
  n.addEventListener("keydown",e=>{
   if(e.key==="Enter"&&!e.isComposing&&!e.repeat&&!e.shiftKey&&e.keyCode!==229){
    e.preventDefault();send(n);
   }
  });
  node(sendKey).onclick=()=>send(n);
 }
 node("post-sample").onclick=()=>{field.value=examples[example++%examples.length];update(field);};
 node("post-fold").onclick=()=>{show(false);back.focus({preventScroll:true});};
 ball.onclick=back.onclick=()=>{show(true);node("post-fold").focus({preventScroll:true});};
 contact.onclick=()=>details(address.hidden);
 node("start-post").onclick=()=>{reset();node("post-sample").focus({preventScroll:true});};
 stage.onkeydown=e=>{
  if(e.isComposing||!active||e.key!=="Escape")return;
  e.preventDefault();e.stopPropagation();
  if(!address.hidden)details(false);else node("post-fold").click();
 };
 less.addEventListener?.("change",()=>refresh(true));
 document.addEventListener("visibilitychange",()=>refresh(true));
 reset();
 return {stage,refresh,reset};
})();
