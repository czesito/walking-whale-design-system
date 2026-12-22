const column=el("column");
const useTray=()=>document.body.hasAttribute("data-low")&&innerWidth<=930&&mast.hasAttribute("data-fixed");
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
let storyNow="";
function showScene(scene,step=0,effect=true){
 const target=el("play-"+scene);
 if(!target)return;
 const same=scene===storyNow;
 storyNow=scene;
 for(const x of all("[data-switch]"))set(x,x.dataset.switch===scene);
 for(const a of all("[data-tale]")){
  a.hidden=a!==target;
  for(const q of all("[data-say]",a))q.hidden=Number(q.dataset.say)!==step;
 }
 el("meeting").dataset.round=step;
 if(!effect)return;
 if(!same)reveal(target);
 else for(const q of all("[data-say]:not([hidden])",target))reveal(q,q.matches(".ww-hm__shared")?148:0);
 animate($(".ww-hm__seam",target),[{clipPath:"inset(0 46%)",opacity:.35},{clipPath:"inset(0 0)",opacity:1}],790);
 avoidControls();
}
function initContent(){
 service(0);showScene("archive",0,false);
 function chooseDepth(index){
  service(index,true);avoidControls();
  if(innerWidth<=930){
   const r=overlay($(".ww-hm__depths"));
   const base=innerHeight-(useTray()?68:0);
   if(r.bottom>base-24&&r.height<base-headerHeight()-48){
    scrollBy({top:Math.ceil(r.bottom-base+35),behavior:pulse.paused?"instant":"smooth"});
   }
  }
 }
 for(const n of all("button[data-layer],[data-station-key]"))n.onclick=()=>chooseDepth(Number(n.dataset.layer??n.dataset.stationKey));
 column.addEventListener("click",e=>{
  const g=e.target.closest("[data-slice]");if(g)chooseDepth(+g.dataset.slice);
 });

 for(const b of all("[data-switch]"))b.onclick=()=>showScene(b.dataset.switch);
 for(const b of all("[data-step],[data-another]"))b.onclick=()=>{
  showScene(b.dataset.another||storyNow,+(b.dataset.step||0));
  const at=$('[data-switch="'+storyNow+'"]');
  focus(at);
  const top=overlay(at).top-headerHeight()-10;
  if(top<0||top>innerHeight*.19)scrollBy({top,behavior:pulse.paused?"instant":"smooth"});
 };
 for(const b of all("[data-state]"))b.onclick=()=>{
  const item=b.closest("[data-view]");
  if(b.dataset.state===item.dataset.view)return;
  item.dataset.view=b.dataset.state;
  for(const option of all("[data-state]",item))set(option,b===option);
  reveal($("output",item));
  for(const g of all('svg [data-detail="'+b.dataset.state+'"]',item))animate(g,[{opacity:0},{opacity:1}],395);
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
 for(const n of [column,...all(".ww-hm__chapter,.ww-hm__portraits,.ww-log article")])observer.observe(n);
}
// Offer the guide a quiet spot near the lower right. Sample actual lines
// of type, since a short last line leaves space even in a full-width column.
// The roomy 06 size wins unless a compact sphere is the only clear fit.
function placeGuide(){
 if(float.hidden||pulse.active||menu.open)return;
 if(useTray()){
  const current=onBook&&menu.querySelector('[data-jump-to="'+onBook+'"] .ww-ix__chapter');
  put(el("low-name"),current?current.firstChild.textContent:"");
  float.dataset.lift=0;float.removeAttribute("data-small");float.removeAttribute("data-night");
  pulse.shade=false;request();return;
 }
 const bottom=innerHeight-(parseFloat(getComputedStyle(float).bottom)||16);
 const right=innerWidth-(parseFloat(getComputedStyle(float).right)||12);
 const size=innerWidth>700?78:66, area=bottom-290;
 const marks=[];
 const range=document.createRange();
 function remember(rect,weight){
  if(rect.right>right-size-4&&rect.top<bottom+2&&rect.bottom>area&&rect.width)marks.push({rect,weight});
 }
 const elements=all("main :is(p,li,blockquote,h2,h3,button,a,summary,.ww-hm__role,.ww-hm__operation .ww-hm__between,.ww-tale__hint),footer :is(button,p,a)");
 for(const n of elements){
  if(n.closest("[inert]"))continue;
  const r=overlay(n);
  if(!r.width||r.right<right-size-4||r.top>bottom+2||r.bottom<area)continue;
  if(n.matches("[data-layer]")){
   const arrow=$("svg",n);
   if(n.getAttribute("aria-pressed")==="true")remember(overlay(arrow),8);
   const label=n.querySelector("small");range.selectNodeContents(label);
   for(const line of range.getClientRects())remember(line,3);
  }else if(n.matches("button,a,summary"))remember(r,10);
  else{
   range.selectNodeContents(n);
   for(const line of range.getClientRects())remember(line,2.5);
  }
 }
 let best=Infinity,offset=0,small=false,center=bottom-49;
 for(const compact of [false,true]){
  const h=compact?49:size+16,w=compact?48:size;
  for(const lift of [0,42,78,118,158,198]){
   const y=bottom-lift;
   if(y-h<headerHeight())continue;
   let cost=lift*.13+(compact?13:0);
   for(const {rect:r,weight} of marks){
    if(r.right<right-w-2)continue;
    cost+=Math.max(0,Math.min(y,r.bottom+4)-Math.max(y-h,r.top-4))*weight;
   }
   if(cost<best){best=cost;small=compact;offset=lift;center=y-h/2;}
  }
  if(!best)break;
 }
 float.toggleAttribute("data-small",small);
 float.dataset.lift=offset;
 pulse.shade=pulse.progress>.4&&(overlay(el("conversation")).top>center||overlay(el("contact")).top<=center);
 float.toggleAttribute("data-night",pulse.shade);request();
}
initChat();initMenu();initContent();initWater();
sea.ready.then(()=>{
 measurement();follow();paintSea();paintFigure();document.body.dataset.ready="true";
 if(chapterIds.includes(location.hash.slice(1)))moveTo(location.hash.slice(1),true);
}).catch(()=>{measurement();document.body.dataset.ready="fallback";});
