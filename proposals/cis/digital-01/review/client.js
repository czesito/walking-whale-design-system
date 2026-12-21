(() => {
const byId = id => document.getElementById(id);
const all = (selector,root=document) => Array.from(root.querySelectorAll(selector));
const evaluate = createQuestionnaire(questions.map(q=>({
  id:q.id,options:[...q.options.map(o=>o[0]),"comment"],skip:q.skip,omit:q.omit,after:q.after
})));
const catalog=Object.fromEntries(questions.map(q=>[q.id,{
  ...q, fields:all('input[name="'+q.id+'"]'),memo:byId("memo-"+q.id),section:byId("q-"+q.id),
  labels:Object.fromEntries(q.options.map(([key,text])=>[key,text]))
}]));
let current=questions[0].id,summary=false,state=evaluate(),lastURL=null;
const exclusive=["unknown","none"];
const cache=new Map();
const values=q=>q.fields.filter(f=>f.checked).map(f=>f.value);
const raw=()=>Object.fromEntries(Object.values(catalog).map(q=>{
  const list=values(q);
  return [q.id,q.memo.value.trim() && !list.some(v=>state.options[q.id]?.includes(v)) ? list.concat("comment") : list];
}));
function record() {
  const lines=["Walking Whale　官網與數位識別回看 01","已答 "+state.answered.length+" 題，共 "+state.visible.length+" 題"];
  let group="";
  for (const id of state.answered) {
    const q=catalog[id];
    const chosen=state.answers[id].filter(k=>k!=="comment").map(k=>q.labels[k]);
    if (q.group!==group) { group=q.group; lines.push("","〔"+group+"〕"); }
    lines.push(q.name+"　"+(chosen.length ? chosen.join("、") : "文字回覆"));
    if(q.memo.value.trim())lines.push("備註　"+q.memo.value.trim());
  }
  return lines.join("\n");
}
function showReview() {
  const list=byId("list");
  list.replaceChildren();
  for(const [i,id] of state.visible.entries()){
    const btn=document.createElement("button");
    btn.type="button";
    btn.className="ww-btn ww-btn--secondary";
    btn.dataset.jump=id;
    btn.textContent=(i+1)+"　"+catalog[id].name+"　"+(state.answered.includes(id)?"已答":"未答");
    btn.addEventListener("click",()=>go(id));
    list.append(btn);
  }
  byId("response").value=record();
  byId("copy").disabled=byId("select").disabled=!state.answered.length;
  byId("copied").textContent=state.answered.length?"複製後，貼回原本的對話即可。":"目前尚未填答，點題名就能開始。";
}
function refresh(announce=false){
  const previous=state;
  state=evaluate(raw());
  const removed=[],restored=[];
  // A whole hidden question keeps its private draft. When only a choice
  // disappears, quarantine any dependent free text until it is confirmed.
  for (const id of state.visible) {
    const q=catalog[id];
    const lost=values(q).filter(key=>!state.options[id].includes(key) &&
      (!previous.options[id]||previous.options[id].includes(key)));
    if (lost.length && q.memo.value.trim()) {
      const notes=cache.get(id)||[];
      notes.push(q.memo.value.trim());
      cache.set(id,notes);
      q.memo.value="";
    }
    for(const field of q.fields) field.closest("label").hidden=!state.options[id].includes(field.value);
    const box=byId("restore-"+id);
    box.hidden=!cache.has(id);
    if (!box.hidden) box.querySelector("textarea").value=cache.get(id).join("\n");
    if(!previous.visible.includes(id))restored.push(q.name);
  }
  for(const id of previous.visible) if(!state.visible.includes(id))removed.push(catalog[id].name);
  state=evaluate(raw());
  if (!state.visible.includes(current)) current=state.visible[0];
  const i=state.visible.indexOf(current);
  for(const q of Object.values(catalog))q.section.hidden=current!==q.id;
  byId("welcome").classList.toggle("ww-visually-hidden",summary||i!==0);
  byId("welcome").querySelector("p").hidden=summary||i!==0;
  byId("flow").hidden=summary;
  byId("review").hidden=!summary;
  byId("jump-review").textContent=summary?"填答":"回覆";
  byId("position").textContent=catalog[current].group+"　"+(i+1)+" / "+state.visible.length;
  byId("answered").textContent=state.answered.length+" / "+state.visible.length;
  byId("prev").disabled=i===0;
  byId("next").textContent=i===state.visible.length-1?"核對回覆":"下一題";
  byId("clear-one").disabled=!values(catalog[current]).length&&!catalog[current].memo.value&&!cache.has(current);
  paintQuestionnaireProgress(state);
  const parts=[];
  if(removed.length)parts.push("已略過「"+removed.join("、")+"」");
  if(restored.length)parts.push("已恢復「"+restored.join("、")+"」");
  const restoredChoices=previous.removed.filter(r=>state.options[r.id]?.includes(r.value));
  if(restoredChoices.length)parts.push("已恢復 "+restoredChoices.length+" 個選項");
  if(announce && parts.length)byId("notice").textContent=parts.join("。")+"。";
  if(summary)showReview();
}
function go(id) {
  summary=id==="review";
  if(!summary && state.visible.includes(id)) current=id;
  byId("notice").textContent="";
  refresh();
  const heading=byId(summary?"review-title":"title-"+current);
  heading.focus({preventScroll:true});
  window.scrollTo(0,0);
}
for(const q of Object.values(catalog)) {
  for(const field of q.fields){
    field.addEventListener("change",()=>{
      if(q.multi && field.checked)for(const other of q.fields){
        if(field!==other && (exclusive.includes(field.value)||exclusive.includes(other.value)))other.checked=false;
      }
      if(field.value==="other" && field.checked)byId("details-"+q.id).open=true;
      byId("notice").textContent="";
      refresh(true);
    });
  }
  q.memo.addEventListener("input",()=>refresh());
}
byId("clear-one").addEventListener("click",()=>{
  const q=catalog[current];
  q.fields.forEach(f=>f.checked=false);
  q.memo.value="";
  cache.delete(q.id);
  byId("notice").textContent="已清除這一題。";
  refresh(true);
});
all("[data-restore]").forEach(btn=>btn.addEventListener("click",()=>{
  const draft=byId("restore-"+btn.dataset.restore).querySelector("[data-draft]");
  draft.hidden=!draft.hidden;
  btn.textContent=draft.hidden?"查看先前的備註":"收起先前的備註";
}));
all("[data-use]").forEach(btn=>btn.addEventListener("click",()=>{
  const q=catalog[btn.dataset.use];
  q.memo.value=[q.memo.value.trim(), ...(cache.get(q.id)||[])].filter(Boolean).join("\n");
  cache.delete(q.id);
  byId("details-"+q.id).open=true;
  refresh();
  q.memo.focus();
}));
byId("prev").addEventListener("click",()=>go(state.visible[state.visible.indexOf(current)-1]));
byId("next").addEventListener("click",()=>go(state.visible[state.visible.indexOf(current)+1]||"review"));
byId("jump-review").addEventListener("click",()=>go(summary?current:"review"));
byId("resume").addEventListener("click",()=>go(current));
const field=byId("response");
function select(){
  field.focus();
  field.select();
  field.setSelectionRange(0,field.value.length);
}
byId("select").addEventListener("click",()=>{
  select();
  byId("copied").textContent="已全選，請使用裝置的複製功能。";
});
byId("copy").addEventListener("click",async()=>{
  let ok=false;
  try {await navigator.clipboard.writeText(field.value);ok=true;} catch {
    select();
    try {ok=document.execCommand("copy");} catch {}
  }
  byId("copied").textContent=ok?"已複製，請貼回對話。":"這個瀏覽器無法自動複製。文字已全選，請長按後選複製。";
});
all("[data-toggle]").forEach(button=>button.addEventListener("click",()=>{
  const [wide,square]=all(".ww-figure__media",button.closest("figure"));
  const change=square.hidden;
  wide.hidden=change;
  square.hidden=!change;
  button.setAttribute("aria-pressed",String(change));
  button.textContent=change?"看橫圖":"看方圖";
  button.closest("figure").scrollIntoView({block:"nearest"});
}));
const modal=byId("viewer"),frame=byId("frame");
function inspect(mode){
  if(mode==="chosen")mode=state.answers.ending?.includes("wave")?"tide":"open";
  const signing=mode==="signature";
  const bytes=atob(byId(signing?"signature-bytes":"site-bytes").textContent.trim());
  let content=new TextDecoder().decode(Uint8Array.from(bytes,c=>c.charCodeAt(0)));
  if(mode==="tide")content=content.replace("data-ww-tide aria-labelledby",'data-ww-tide data-tide-ending="current" aria-labelledby');
  const plate=mode.startsWith("plate");
  if(plate){
    const i=Number(mode.slice(-1));
    content=content.replace("</body>",'<script>document.querySelectorAll("[data-picker] button")['+i+'].click();<\/script></body>');
  }
  const anchor=mode==="note"?"#handoff":mode==="work"||plate?"#work":"";
  lastURL=URL.createObjectURL(new Blob([content],{type:"text/html;charset=utf-8"}));
  byId("scene").textContent=signing?"短片署名":mode==="tide"?"02　收回水線":anchor==="#work"?"案例圖版":anchor?"文章圖解":"01　鯨首停留";
  frame.title=signing?"Walking Whale 短片署名":"Walking Whale 英文官網樣稿";
  modal.showModal();
  frame.src=lastURL+anchor;
}
all("[data-launch]").forEach(btn=>btn.addEventListener("click",()=>inspect(btn.dataset.launch)));
byId("close-frame").addEventListener("click",()=>modal.close());
modal.addEventListener("close",()=>{
  frame.removeAttribute("src");
  if(lastURL)URL.revokeObjectURL(lastURL);
  lastURL=null;
});
all("[data-js]").forEach(el=>el.hidden=false);
refresh();
})();
