// A change of specimen has no authority to answer a question.
const plateNotes={
 slice:"泳課是虛構情境。按圖上的編號或下方三個名稱，拆開同一件工作來看。",
 objects:"每種能力各用一件物品。點圖版，換一個工作現場。",
 question:"從來訪者說得出口的困難進入，試試三種開頭。",
 book:"翻動手記，看一句含糊的描述如何變成可以試的小改動。",
 pair:"沿兩條線讀，誰提出例外，誰追問，最後一起決定什麼。",
 file:"專案範圍出自英文官網，插圖為示意。選另一種工作看同一排法。",
 index:"可以同時展開兩篇。每篇都留一個能帶回自己工作的問題。",
 plate:"虛構人物。取得授權的肖像優先，沒有肖像時才使用個別生物圖版。",
 letter:"試著換掉第一個名字的首字母，看看不同寬度的字怎麼與插圖相接。"
};
function sizeGuide(){
 const w=Number(variants.logoSize),margin=w===160?18:24;
 const x=Number(el("room-x").value),y=Number(el("room-y").value);
 const needX=w+margin*2,needY=Math.ceil(w*585.32/1740.36)+margin*2;
 const dx=Math.max(0,needX-x),dy=Math.max(0,needY-y);
 const label=el("fit-note");
 if(![x,y].every(t=>Number.isInteger(t)&&t>0&&t<=9999)){
  text(label,"請輸入 1 至 9999 之間的整數。");return;
 }
 const changes=[];
 if(dx)changes.push("還要多 "+dx+" px 寬，可讓選單換一行");
 if(dy)changes.push("表頭需再加高 "+dy+" px");
 text(label,changes.length?changes.join("。")+"。請保留完整圖稿。":"放得下。標誌和四周留白共占 "+needX+" × "+needY+" px。");
}
for(const n of [el("room-x"),el("room-y")])n.oninput=sizeGuide;
el("fit-test").onclick=()=>{
 const small=variants.logoSize==="160";
 el("room-x").value=small?196:268;el("room-y").value=small?90:122;sizeGuide();
};
el("fit-reset").onclick=()=>{el("room-x").value=220;el("room-y").value=64;sizeGuide();};
el("initial").oninput=e=>{
 const letter=e.target.value.toUpperCase().replace(/[^A-Z]/g,"").slice(0,1);
 e.target.value=letter;
 const first=$('#team [data-panel="team"][data-value="letter"] svg');
 text($(".ww-print__initial",first),letter||"L");
 first.setAttribute("aria-label","Humpback whale, initial "+(letter||"L"));
};
function change(id,v){
 setVariant(id,v);
 if(id==="touch")tool(water.tool);
 if(id==="entry")measure();
 if(id==="identity"||id==="logoSize")sizeGuide();
 if(id==="action"||id==="input"){
  applyControls();
  el("begin-talk").className=variants.action!=="text"?"ww-fw__button":"ww-fw__link ww-fw__link--book";
 }
 const label=$('[data-info="'+id+'"]');
 if(label)text(label,plateNotes[v]);
 if(id==="layer"||id==="moment"){
  const host=el(id==="layer"?"pool-print":"co-plate");
  host.dataset.active=String(+v+1);
 }
 if(id==="evidence"&&v==="index")all("[data-case-row]")[+variants.file].open=true;
 if(id==="day"){
  text(el("day-info"),v==="article"?"翻到第二段看圖說，第三段能複製範例。手機可打開 Menu 選段落。內容皆為虛構。":
   "這是值班用的名冊，僅使用範例資料。可篩選、開備註、模擬更新失敗，再試一次。");
 }
 if(id==="note"){
  text(el("notes-number"),pad(+v)+" / 03");
  for(const [i,n] of all("#notes-index i").entries()){
   n.classList.toggle("is-done",i<+v);n.classList.toggle("is-current",i===+v);
  }
 }
 if(id==="filter")filterRows();
 schedule();
}
for(const n of all("[data-change]"))n.onclick=()=>change(n.dataset.change,n.dataset.value);
for(const [name,id] of [["pool-print","layer"],["co-plate","moment"]]){
 el(name).addEventListener("click",e=>{
  const picked=e.target.closest("[data-tag]")||e.target.closest("[data-layer]");
  if(picked)change(id,String(+(picked.dataset.tag||picked.dataset.layer)-1));
 });
}
function dismiss(){
 for(const node of all("dialog[open]"))node.close();
}
function jumpToLeaf(id,animate=false){
 dismiss();openTour();
 const n=el(id);position(n,animate);
 if(!animate){
  const heading=$("h2",n);
  if(heading){heading.tabIndex=-1;focus(heading);}
 }
 follow();
}
for(const n of all("[data-case]"))n.onclick=()=>{
 change("file",n.dataset.case);
 for(const row of all("[data-case-row]"))row.open=row.dataset.caseRow===n.dataset.case;
 jumpToLeaf("evidence");
};
for(const n of all("[data-jump]"))n.onclick=()=>jumpToLeaf(n.dataset.jump);
for(const n of all("[data-seek]"))n.onclick=()=>{
 dismiss();const same=mode==="tour";
 openTour();seek(Number(n.dataset.seek),same&&n.id==="dive");
 if(n.id==="dive")requestAnimationFrame(()=>{if(!height.hidden)focus($("#approach button"));});
};
const noteDrawer=el("notes-menu");
for(const n of all("[data-open-index]"))n.onclick=()=>noteDrawer.showModal();
for(const n of all("[data-close-index]"))n.onclick=()=>noteDrawer.close();
for(const n of all("[data-notes-list]"))n.onclick=()=>{position(el("related"));focus(el("related"));};
for(const n of all("[data-page-note]"))n.onclick=()=>{
 dismiss();change("note",n.dataset.pageNote);
 const title=$("#note-pages [data-panel]:not([hidden]) h3");
 title.tabIndex=-1;position(el("notes-index"));focus(title);
};
el("copy-rule").onclick=async()=>{
 const code=$("#bench code");
 try{await navigator.clipboard.writeText(code.textContent);text(el("code-status"),"Copied the example.");}
 catch{
  const select=getSelection();select.removeAllRanges();
  const range=document.createRange();range.selectNodeContents(code);select.addRange(range);
  text(el("code-status"),"Text selected. Copy it with your device.");
 }
};
function filterRows(){
 const f=variants.filter;
 let count=0;
 for(const r of all("[data-record]")){
  const hidden=f!=="all"&&r.dataset.record!==f;
  r.hidden=hidden;
  if(!hidden)count++;
  if(hidden){r.nextElementSibling.hidden=true;const btn=$("[data-peek]",r);btn.setAttribute("aria-expanded","false");text(btn,"View");}
 }
 el("register").hidden=!count;el("no-records").hidden=Boolean(count);
 text(el("found"),count+" of 5");
}
el("all-bookings").onclick=()=>{change("filter","all");focus($('[data-change="filter"]'));};
for(const n of all("[data-peek]"))n.onclick=()=>{
 const r=$('[data-line-note="'+n.dataset.peek+'"]');r.hidden=!r.hidden;
 n.setAttribute("aria-expanded",String(!r.hidden));text(n,r.hidden?"View":"Hide");
};
let refresh=0;
function checkRecords(fail){
 clearTimeout(refresh);
 const busy=el("desk-busy"),failed=el("desk-failed");
 busy.hidden=false;failed.hidden=true;text(el("desk-feedback"),"");
 for(const n of all("[data-run]"))n.disabled=true;
 refresh=setTimeout(()=>{
  busy.hidden=true;failed.hidden=!fail;
  for(const n of all("[data-run]"))n.disabled=false;
  if(!fail){
   text(el("desk-feedback"),"Register checked. Five records are up to date.");
   refresh=setTimeout(()=>text(el("desk-feedback"),""),4300);
  }
 },800);
}
for(const n of all("[data-run]"))n.onclick=()=>checkRecords(n.dataset.run==="fail");
el("retry").onclick=()=>checkRecords(false);
