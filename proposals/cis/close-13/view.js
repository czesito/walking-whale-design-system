const audit=el("audit"),visibleForJS=all("[data-when-active]");
const search=el("lookup"),kind=el("kind"),found=el("found");
let auditScroll=0,trigger=null;
for(const n of visibleForJS)n.hidden=false;
function findParts(){
 const words=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
 const entries=all("[data-entry-name]",audit);
 let count=0;
 for(const entry of entries){
  const haystack=(entry.dataset.task+" "+entry.dataset.entryName+" "+entry.textContent).toLowerCase();
  entry.hidden=!!(kind.value&&entry.dataset.stage!==kind.value)||words.some(q=>!haystack.includes(q));
  if(!entry.hidden)count++;
 }
 for(const s of all("[data-task-group]",audit))s.hidden=!s.querySelector("[data-entry-name]:not([hidden])");
 put(found,count?("找到 "+count+" / "+entries.length+" 項"):"沒有符合的項目。試著去掉一個條件。");
}
search.oninput=kind.onchange=findParts;
el("clear-parts").onclick=()=>{search.value=kind.value="";findParts();focus(search);};
el("open-gaps").onclick=()=>{search.value="";kind.value="lift";findParts();focus(kind);};
function section(n){
 focus(n);
 toY(n.getBoundingClientRect().top+scrollY-header.getBoundingClientRect().height-14);
 const nav=audit.querySelector("[data-ww-chapters]");
 for(const a of all("nav a",nav)){
  if(a.hash==="#"+n.id)a.setAttribute("aria-current","location");
  else a.removeAttribute("aria-current");
 }
}
for(const b of all("[data-section-target]"))b.onclick=()=>section(el(b.dataset.sectionTarget));
audit.addEventListener("ww:navigate",e=>{e.preventDefault();section(e.detail.target);});
function showAudit(opener){
 trigger=opener;auditScroll=scrollY;
 el("flow").hidden=true;
 el("result").hidden=true;
 audit.hidden=false;
 for(const id of ["advance","results","quick-copy","return"])el(id).hidden=true;
 el("from-audit").hidden=false;
 put(el("notice"),"");
 focus(el("audit-title"));toY(0);
}
function hideAudit(){
 audit.hidden=true;
 el("from-audit").hidden=true;
 viewControls();
 focus(trigger);toY(auditScroll);
}
for(const b of all("[data-audit-open]"))b.onclick=()=>showAudit(b);
for(const b of all("[data-audit-close]"))b.onclick=hideAudit;
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"&&!e.isComposing&&!audit.hidden&&!$("dialog[open]")&&e.target!==search)hideAudit();
},true);
function showSlide(id){
 for(const btn of all("[data-proof]")){
   const current=btn.dataset.proof===id;
   btn.setAttribute("aria-pressed",String(current));
   el(btn.getAttribute("aria-controls")).hidden=!current;
 }
}
for(const btn of all("[data-proof]"))btn.onclick=()=>showSlide(btn.dataset.proof);
function clearSamples(){
 showSlide("both");
 search.value=kind.value="";
 findParts();
 for(const b of all("[data-entry-name]",audit))b.open=false;
}
header.hidden=false;
audit.hidden=true;
render(state);
document.body.dataset.ready="true";
if(location.hash==="#audit")showAudit($("[data-audit-open]"));
