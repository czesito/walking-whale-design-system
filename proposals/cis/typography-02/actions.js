const el=id=>document.getElementById(id);
const all=sel=>Array.from(document.querySelectorAll(sel));
const controls=name=>all('input[name="'+name+'"]');
const paper=el("paper"),reading=el("reading"),result=el("response");
const names={adopt:"可以，採用這份合樣",edit:"想調整幾處，其餘保留",open:"還沒決定"};
const titles={verdict:"整體決定",areas:"想再看的位置"};
const evaluate=createQuestionnaire([
  {id:"verdict",options:[...Object.keys(names),"note"]},
  {id:"areas",after:["verdict"],options:[...Object.keys(areas),"note"],skip:has=>has("verdict","adopt")}
]);
const notes=id=>el(id+"-text").value.trim();
function current(){
  const raw={};
  for(const name of Object.keys(titles)){
    const matches=controls(name).filter(n=>n.checked).map(n=>n.value);
    raw[name]=matches.length?matches:notes(name)?["note"]:[];
  }
  return evaluate(raw);
}
function to(id){
  if(id==="specs")el("specs").open=true;
  const target=id==="reply"?el("reply-heading"):id==="specs"?el("specs").querySelector("summary"):
    id==="main"?el("main"):el(id).querySelector(":checked")||el(id).querySelector("input");
  target.focus({preventScroll:true});
  const y=id==="main"?0:target.getBoundingClientRect().top+scrollY-el("bar").offsetHeight-18;
  window.scrollTo({top:Math.max(0,y),behavior:"instant"});
}
function message(state){
  const lines=["Walking Whale　英文排印合樣 02",counts(state)];
  for(const id of state.answered){
    const labels=id==="verdict"?names:areas;
    const text=state.answers[id].map(v=>labels[v]||"文字回覆").join("、");
    lines.push("",titles[id]+"　"+text);
    if(notes(id))lines.push("備註　"+notes(id));
  }
  return lines.join("\n");
}
function counts(state){return "已答 "+state.answered.length+" 題，共 "+state.visible.length+" 題";}
function update(){
  const state=current();
  const hidden=state.skipped.includes("areas");
  if(el("areas").hidden!==hidden){
    el("notice").textContent=hidden?"已省下調整位置。這一題的草稿會留在頁面，不列入回覆。":"已恢復調整位置和先前的草稿。";
  }
  el("areas").hidden=hidden;
  paintQuestionnaireProgress(state);
  el("count").textContent=state.answered.length+" / "+state.visible.length;
  el("answered").textContent=counts(state);
  const jumps=el("jumps");jumps.replaceChildren();
  for(const id of state.visible){
    const b=document.createElement("button");
    b.type="button";b.className="ww-btn ww-btn--sm ww-btn--secondary";
    b.textContent=titles[id]+"　"+(state.answered.includes(id)?"已答":"未答");
    b.dataset.jump=id;b.addEventListener("click",()=>to(id));
    jumps.append(b);
  }
  result.value=message(state);
  el("copy").disabled=el("manual").disabled=!state.answered.length;
  el("status").textContent=state.answered.length?"只會複製上方列出的內容。":"可直接選擇，也可以只留下文字。";
}
function select(){
  result.focus();result.select();result.setSelectionRange(0,result.value.length);
}
el("manual").addEventListener("click",()=>{
  select();el("status").textContent="已全選，請使用裝置的複製功能。";
});
el("copy").addEventListener("click",async()=>{
  let ok=false;
  try{await navigator.clipboard.writeText(result.value);ok=true;}
  catch{select();try{ok=document.execCommand("copy");}catch{}}
  el("status").textContent=ok?"已複製，請貼回對話。":"自動複製未成功，文字已全選。請長按後選擇複製。";
});
for(const b of all("[data-to]"))b.addEventListener("click",()=>to(b.dataset.to));
for(const id of Object.keys(titles)){
  for(const n of controls(id))n.addEventListener("change",()=>{
    if(id==="areas"&&n.checked){
      for(const option of controls(id)){
        if(option!==n&&(n.value==="unsure"||option.value==="unsure"))option.checked=false;
      }
    }
    update();
  });
  el(id+"-text").addEventListener("input",update);
}

const rows=[
  ["扉頁","#opening"],["篇名","h1"],["章名","h2"],["小節","h3"],
  ["導言",".ww-lede"],["正文","#first"],["段首小標",".ww-reading__run-in"],
  ["引句",".ww-reading__quote"],["題前編號",".ww-kicker__no"],["題前分類",".ww-kicker"],
  ["圖說",".ww-figure__caption"],["圖號與日期",".ww-figure__no"]
];
const value=v=>v==="normal"?"0":String(+parseFloat(v).toFixed(2)).replace("-","−");
function measure(){
  const over=paper.scrollWidth>paper.clientWidth+1;
  const width=reading.clientWidth;
  const col=reading.querySelector(".ww-prose").getBoundingClientRect().width;
  const title=getComputedStyle(el("article-title"));
  const layout="版寬 "+width+" px，篇名 "+value(title.fontSize)+" px";
  const label=layout+"。"+(over?"這張較寬，可在樣張內左右滑動。":"");
  if(el("sizing").textContent!==label)el("sizing").textContent=label;
  el("measures").textContent=layout+"。正文欄寬 "+Math.round(col)+" px，最多 52 ch。";
  if(over)paper.tabIndex=0;else paper.removeAttribute("tabindex");
  const head=el("readout");head.replaceChildren();
  for(const [name,selector] of rows){
    const style=getComputedStyle(reading.querySelector(selector));
    const row=document.createElement("tr"),label=document.createElement("th");
    label.scope="row";label.textContent=name;row.append(label);
    for(const property of ["fontSize","lineHeight","letterSpacing"]){
      const td=document.createElement("td");
      td.className="ww-num";td.textContent=value(style[property]);row.append(td);
    }
    head.append(row);
  }
}
function layout(){
  const dark=el("reverse").checked;
  reading.classList.toggle("ww-on-dark",dark);
  reading.querySelector("img").src=dark?logos.pearl:logos.abyss;
  paper.dataset.size=el("size").value;
  paper.scrollLeft=0;
  measure();
}
el("size").addEventListener("change",layout);
el("reverse").addEventListener("change",layout);
el("specs").addEventListener("toggle",measure);
window.addEventListener("resize",measure);
// The width of one ch can change after the embedded face replaces the fallback.
if("ResizeObserver" in window){
  const observer=new ResizeObserver(measure);
  observer.observe(reading.querySelector(".ww-prose"));
  observer.observe(reading);
}
all("[data-interactive]").forEach(n=>n.hidden=false);
update();layout();
if(document.fonts){
  const requests=['400 34px Marcellus','400 17px "Libre Baskerville"','italic 400 17px "Libre Baskerville"',
    '600 17px "Libre Baskerville"','400 14px Inter','400 13px "IBM Plex Mono"'];
  Promise.all(requests.map(f=>document.fonts.load(f))).then(matches=>{
    if(matches.some(m=>!m.length))throw Error();
    return document.fonts.ready.then(()=>requestAnimationFrame(measure));
  }).catch(()=>{
    el("warning").textContent="這個預覽器未能載入所有內嵌字型。請用瀏覽器開啟原始 HTML，再判斷字距和換行。";
    el("warning").hidden=false;
  });
}
