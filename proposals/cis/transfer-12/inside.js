// Only exchange preset codes and public chapter names with the comparison bar.
(()=>{
 if(parent===window)return;
 const q=s=>document.querySelector(s),mast=q("#mast"),menu=q("#menu"),trigger=q("#open-menu");
 const tell=(kind,meta={})=>parent.postMessage({study:"ww12-menu",kind,...meta},"*");
 let times=0,shown=false,afterClose="",suspended=false,personalPause=false;
 function apply(sets){
  if(!sets)return;
  for(const [key,attr,values] of [["menu","wwCut",["n1","n2","n3","n4","n0"]],["tempo","wwTempo",["t1","t2","t3","t4"]],["locator","wwLocator",["h1","h2","h3"]],["emblem","wwEmblem",["k1","k2"]]]){
   if(!values.includes(sets[key]))continue;
   if(key==="menu"&&sets[key]==="n0")delete mast.dataset[attr];
   else mast.dataset[attr]=sets[key];
  }
 }
 function run(next){
  if(next==="surface"){q("#brand").click();window.scrollTo({top:0,behavior:"instant"});}
  if(next==="play"&&!trigger.hidden)trigger.click();
 }
 function closeAnd(next){
  afterClose=next;
  if(menu.open)q("#shut").click();
  else {afterClose="";run(next);}
 }
 window.addEventListener("message",e=>{
  const m=e.data;
  if(e.source!==parent||m?.study!=="ww12-preset")return;
  if(m.cmd==="sleep"){
   if(!suspended){personalPause=document.body.hasAttribute("data-paused");if(!personalPause)q("#motion").click();}
   suspended=true;return;
  }
  if(suspended&&!personalPause&&document.body.hasAttribute("data-paused")&&!matchMedia("(prefers-reduced-motion: reduce)").matches)q("#motion").click();
  suspended=false;
  apply(m.sets);
  if(m.cmd==="close"&&menu.open)q("#shut").click();
  if(m.cmd==="surface"||m.cmd==="play")closeAnd(m.cmd);
 });
 menu.addEventListener("close",()=>{if(!menu.open&&afterClose){const next=afterClose;afterClose="";requestAnimationFrame(()=>run(next));}});
 const post=()=>{
  if(menu.open&&!shown)times++;
  shown=menu.open;
  tell("update",{times,open:shown,compact:!trigger.hidden});
 };
 new MutationObserver(post).observe(menu,{attributes:true,attributeFilter:["open"]});
 new MutationObserver(post).observe(mast,{attributes:true,attributeFilter:["data-mode"]});
 document.fonts.ready.then(()=>{post();tell("ready");});
})();
