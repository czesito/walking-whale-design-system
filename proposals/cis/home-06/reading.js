const column=el("column");
function service(n,effect=false){
 column.dataset.picked=n;
 for(const g of all("[data-slice]",column))g.toggleAttribute("data-lit",Number(g.dataset.slice)===n);
 for(const button of all("[data-station-key],[data-layer]"))set(button,Number(button.dataset.layer??button.dataset.stationKey)===n);
 for(const block of all("[data-scope]")){
  block.hidden=Number(block.dataset.scope)!==n;
  if(!block.hidden&&effect)reveal(block);
 }
 if(effect){
  const child=$('[data-slice="'+n+'"]>g',column);
  animate(child,[{opacity:.6},{opacity:1}],610);
  if(n===1)animate($("[data-swimmer]",column),[{transform:"translateX(24px)"},{transform:"none"}],1550);
  if(n===0)animate($("[data-sheen]",column),[{opacity:.15},{opacity:1}],1070);
 }
}
function workGroup(id,show=true){
 pulse.group=id;
 for(const button of all("[data-group]"))set(button,button.dataset.group===id);
 for(const plate of all("[data-pair]")){
  plate.hidden=plate.dataset.pair!==id;
  if(!plate.hidden&&show){reveal(plate);avoidControls();}
 }
}
function twoSides(n,fromGesture=false){
 el("meeting").dataset.round=n;
 for(const b of all("button[data-round]"))set(b,Number(b.dataset.round)===n);
 for(const text of all("[data-say]")){
  text.hidden=Number(text.dataset.say)!==n;
  if(!text.hidden&&fromGesture)reveal(text,text.classList.contains("ww-hm__shared")?184:0);
 }
}
function initContent(){
 service(0);twoSides(0);workGroup("booking",false);
 function chooseDepth(index){
  service(index,true);avoidControls();
  if(innerWidth<=930){
   const r=overlay($(".ww-hm__depths"));
   if(r.bottom>innerHeight-24&&r.height<innerHeight-headerHeight()-48){
    scrollBy({top:Math.ceil(r.bottom-innerHeight+35),behavior:pulse.paused?"instant":"smooth"});
   }
  }
 }
 for(const n of all("button[data-layer],[data-station-key]"))n.onclick=()=>chooseDepth(Number(n.dataset.layer??n.dataset.stationKey));
 column.addEventListener("click",e=>{
  const g=e.target.closest("[data-slice]");if(g)chooseDepth(+g.dataset.slice);
 });
 for(const n of all("button[data-round],button[data-step]"))n.onclick=()=>{
  const index=+(n.dataset.round??n.dataset.step);
  twoSides(index,true);
  if(n.hasAttribute("data-step")){
   focus($('button[data-round="'+index+'"]'));
   const rect=overlay(el("meeting"));
   if(rect.top<headerHeight()||rect.top>innerHeight*.29)
    scrollTo({top:scrollY+rect.y-headerHeight()-10,behavior:pulse.paused?"instant":"smooth"});
  }
 };
 for(const n of all("[data-group]"))n.onclick=()=>workGroup(n.dataset.group);
 for(const n of all("[data-state]"))n.onclick=()=>{
  const item=n.closest("[data-view]");item.dataset.view=n.dataset.state;
  for(const option of all("[data-state]",item))set(option,n===option);
  reveal($("output",item));
 };
 el("cycle").onclick=()=>{
  const a=all("[data-group]"),i=a.findIndex(n=>pulse.group===n.dataset.group),next=a[(i+1)%a.length];
  workGroup(next.dataset.group);focus(next);
  scrollTo({top:viewTop($(".ww-hm__tasks"))-headerHeight()-8,behavior:pulse.paused?"instant":"smooth"});
 };
 if(!("IntersectionObserver" in window)||pulse.paused)return;
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   observer.unobserve(entry.target);
   if(entry.target===column){
    for(const [i,g] of all("[data-slice]",column).entries()){
     const k=+g.dataset.slice;
     const to=getComputedStyle(g).transform;
     animate(g,[{opacity:0,transform:"translateY("+(1-k)*164+"px)"},{opacity:k===0?1:.7,transform:to}],1230,135*i);
    }
   }else reveal(entry.target);
  }
 },{threshold:.14});
 for(const n of [column,...all(".ww-hm__chapter,.ww-hm__portraits,.ww-hm__seam")])observer.observe(n);
}
initChat();initMenu();initContent();initWater();
sea.ready.then(()=>{
 measurement();follow();paintSea();paintFigure();document.body.dataset.ready="true";
 if(chapterIds.includes(location.hash.slice(1)))moveTo(location.hash.slice(1),true);
}).catch(()=>{measurement();document.body.dataset.ready="fallback";});
