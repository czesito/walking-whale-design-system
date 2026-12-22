const el=id=>document.getElementById(id);
const demo=el("rail-sample"),options=el("widths");
const chapters=demo.querySelector("[data-ww-chapters]");
const texts=Array.from(demo.querySelectorAll("[data-caption]"));
for(const n of texts)n.hidden=n!==el("route-en-2");
chapters.querySelector(".ww-chapters__brand").addEventListener("click",e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
 e.preventDefault();chapters.querySelector("[data-ww-surface]").click();
});
chapters.addEventListener("ww:navigate",e=>{
 e.preventDefault();
 const {target,link}=e.detail;
 for(const n of texts)n.hidden=n!==target;
 for(const n of demo.querySelectorAll("[data-diagram]"))n.hidden=+n.dataset.diagram!==texts.indexOf(target);
 for(const a of chapters.querySelectorAll("nav a")){
  if(a===link)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current");
 }
 target.focus({preventScroll:true});
 if(!matchMedia("(prefers-reduced-motion: reduce)").matches)
  target.animate?.([{opacity:.1,transform:"translateY(6px)"},{opacity:1,transform:"none"}],{duration:420});
});
function update(){
 const mode=chapters.dataset.mode==="compact"?"潮線":"整排章名";
 el("width-caption").textContent=String(chapters.clientWidth)+" px　"+mode;
 const small=demo.parentNode.clientWidth<=1024||matchMedia("(pointer: coarse)").matches;
 options.querySelector("[role=group]").hidden=small;
 if(small&&demo.dataset.size==="narrow")width("full");
}
function width(size){
 demo.dataset.size=size;
 for(const btn of options.querySelectorAll("button"))btn.setAttribute("aria-pressed",String(btn.dataset.setWidth===size));
}
for(const btn of options.querySelectorAll("button"))btn.onclick=()=>width(btn.dataset.setWidth);
options.hidden=false;
if(window.ResizeObserver){
 let frame=0;
 const watch=new ResizeObserver(()=>{
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;update();});
 });
 watch.observe(demo);watch.observe(demo.parentNode);
}
new MutationObserver(update).observe(chapters,{attributeFilter:["data-mode"]});
addEventListener("resize",update);update();
for(const b of document.querySelectorAll("button[data-take]"))b.onclick=async()=>{
 const key=b.dataset.take,text=el("code-"+key);
 const msg=document.querySelector('[data-confirm="'+key+'"]');
 try{
  await navigator.clipboard.writeText(text.textContent);
  msg.textContent="已複製，可貼入 HTML。";
 }catch{
  text.parentNode.focus({preventScroll:true});
  const selection=getSelection(),range=document.createRange();
  range.selectNodeContents(text);selection.removeAllRanges();selection.addRange(range);
  msg.textContent="已選取原始碼。請用裝置的複製功能。";
 }
};
document.fonts.ready.then(()=>{update();document.body.dataset.ready="true";});
