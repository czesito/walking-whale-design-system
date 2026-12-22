// All four views share the tab controller and its current reading step.
// In the fold view only the real disclosure buttons appear in the tab order.
function listenToVoices(root,visit){
 const tabs=Array.from(root.querySelectorAll(".ww-stories__tab"));
 const folds=Array.from(root.querySelectorAll(".ww-voices__fold"));
 const pages=Array.from(root.querySelectorAll(".ww-stories__panel"));
 const group=root.querySelector(".ww-stories__tabs");
 const selected=()=>tabs.findIndex(t=>t.getAttribute("aria-selected")==="true");
 const column=()=>root.dataset.style==="s1"&&root.getBoundingClientRect().width>=608;
 let active=0;
 function sync(){
  const fold=root.dataset.style==="s3";
  group.hidden=fold;
  group.setAttribute("aria-orientation",column()?"vertical":"horizontal");
  for(let i=0;i<pages.length;i++){
   const page=pages[i],open=i===active;
   page.hidden=!open;
   folds[i].hidden=!fold;
   folds[i].setAttribute("aria-expanded",String(open));
   page.setAttribute("role",fold?"region":"tabpanel");
   page.setAttribute("aria-labelledby",fold?folds[i].id:tabs[i].id);
   page.tabIndex=fold?-1:0;
  }
 }
 function style(s){
  if(active<0)active=selected();
  root.dataset.style=s;sync();
 }
 function read(i){
  active=i;tabs[i].click();sync();
 }
 root.addEventListener("ww:story",ev=>{
  active=tabs.indexOf(ev.detail.tab);sync();
  if(root.dataset.style==="s3"&&ev.detail.source==="step")folds[active].focus({preventScroll:true});
 });
 group.addEventListener("keydown",e=>{
  if(!column()||!["ArrowDown","ArrowUp"].includes(e.key)||e.metaKey||e.altKey||e.ctrlKey)return;
  e.preventDefault();
  read((selected()+(e.key==="ArrowDown"?1:-1)+tabs.length)%tabs.length);
  tabs[active].focus();
 });
 folds.forEach((fold,i)=>fold.addEventListener("click",()=>{
  if(active===i){active=-1;sync();}
  else read(i);
  fold.focus({preventScroll:true});
  fold.scrollIntoView({block:"nearest",behavior:"instant"});
 }));
 for(const button of root.querySelectorAll("[data-visit]"))button.addEventListener("click",()=>visit(button.dataset.visit,Number(button.dataset.aim)));
 new ResizeObserver(()=>group.setAttribute("aria-orientation",column()?"vertical":"horizontal")).observe(root);
 sync();
 return {style,reset:()=>read(0)};
}
