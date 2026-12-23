function menuProof(){
 const q=k=>document.getElementById(k),lab=q("lab"),frame=q("trial-site"),options=q("lab-options"),more=q("lab-more");
 const base={menu:"n1",tempo:"t1",locator:"h1",emblem:"k1"};
 let presets={...base},ready=false,requested="",open=false,loaded=false,available=true;
 function tell(cmd="set"){
  if(!ready){requested=cmd;return;}
  frame.contentWindow.postMessage({study:"ww12-preset",sets:presets,cmd},"*");
 }
 const describe=()=>{
  const comparison=presets.menu==="n0";
  for(const group of lab.querySelectorAll("[data-control]")){
   const k=group.dataset.control;
   for(const b of group.querySelectorAll("[data-preset]")){
    const inactive=comparison&&k!=="menu";
    b.setAttribute("aria-pressed",String(!inactive&&b.dataset.preset===presets[k]));b.disabled=inactive;
   }
  }
  q("lab-status").textContent=comparison?"N0 沿用原潮線與 580 毫秒逐列進場。選新稿就能再微調。":
   (presets.menu+"　"+presets.tempo+"　"+presets.locator+"　"+presets.emblem).toUpperCase()+" ／ "+({t1:"220 毫秒開、165 毫秒收",t2:"310 毫秒開、215 毫秒收",t3:"130 毫秒淡入",t4:"立即顯示"})[presets.tempo]+"。開啟減少動態時直接到位。";
 };
 function apply(settings,cmd="set"){
  for(const k of Object.keys(base))if(settings?.[k])presets[k]=settings[k];
  describe();tell(cmd);
 }
 function load(){
  if(loaded){tell();return;}
  loaded=true;frame.srcdoc=__PAGE__;
 }
 window.addEventListener("message",e=>{
  const d=e.data;
  if(e.source!==frame.contentWindow||d?.study!=="ww12-menu")return;
  if(d.kind==="ready"){
    ready=true;tell(requested||"set");requested="";
    lab.dataset.ready="true";if(document.body.classList.contains("ww-menu12"))document.body.dataset.ready="true";
  }else if(d.kind==="update"){
    available=!!d.compact;open=d.open;
    q("op-count").textContent=available?"已開 "+d.times+" 次":"桌機整列";
    q("replay-menu").disabled=!available;q("replay-menu").textContent=open?"再開":"試開";
  }
 });
 function tune(b){options.hidden=!b;more.setAttribute("aria-expanded",String(b));}
 for(const b of lab.querySelectorAll("[data-preset]"))b.onclick=()=>{
  const k=b.closest("[data-control]").dataset.control;
  apply({[k]:b.dataset.preset},k==="menu"?"play":"set");
 };
 q("lab-restore").onclick=()=>apply(base);
 q("lab-top").onclick=()=>tell("surface");q("replay-menu").onclick=()=>tell("play");
 q("lab-width").onchange=()=>{lab.dataset.width=q("lab-width").value;};
 more.onclick=()=>tune(options.hidden);
 q("lab-done").onclick=()=>{tune(false);more.focus();};
 lab.addEventListener("keydown",e=>{if(e.key==="Escape"&&!options.hidden){e.preventDefault();e.stopPropagation();tune(false);more.focus();}});
 lab.dataset.width="phone";describe();
 return {load,apply,tell,tune,reset:()=>{tune(false);lab.dataset.width=q("lab-width").value="phone";apply(base,"surface");},
  get settings(){return {...presets};},get available(){return available;}};
}
