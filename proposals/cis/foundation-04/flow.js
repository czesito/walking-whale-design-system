const node=id=>document.getElementById(id);
const radios=[...document.querySelectorAll('input[name="decision"]')];
const evaluate=createQuestionnaire([{id:"decision",options:[...Object.keys(options),"note"]}]);
const current={tone:"day",size:"full"};
const field=node("response"),memo=node("memo");
let summary=false;
function draw(){
  const t=summary?node("final-plate"):node("plate");
  const w=Math.floor(t.getBoundingClientRect().width);
  if(!w)return;
  const size=summary?"full":current.size;
  const tone=summary?"day":current.tone;
  const small=size==="small",types=size==="types";
  node("rail-label").hidden=current.size==="types";
  t.innerHTML=types?makePlates(specimens,choices,tone).together(w,"B5G3",Math.min(285,Math.floor(w*.75))):
    plate(w,small?160:Math.floor(.8*w),tone,!summary&&node("rail").checked);
  node("caption").textContent=(small?"圖文總寬 160 px。請看肋骨和尾椎的空白。":
    types?"細線下方是排印樣字，供比對標誌和標題。":"尾尖與頭頂齊高。字標的兩端各伸出鯨骨寬度的 12%。")+
    (tone==="black"?"單黑為螢幕模擬。":"");
}
function refresh(){
  const answer=radios.find(r=>r.checked)?.value;
  const note=memo.value.trim();
  const state=evaluate({decision:answer|| (note?"note":null)});
  const value=state.answers.decision[0],empty=!value;
  paintQuestionnaireProgress(state);
  document.querySelector("[data-q-savings]").textContent="只確認英文主標誌";
  node("count").textContent=state.answered.length+" / "+state.visible.length;
  node("clear").disabled=empty;
  if(!summary)return;
  const record=["Walking Whale　英文主標誌定稿確認 02",`已答 ${state.answered.length} 題，共 ${state.visible.length} 題`];
  if(value)record.push("B5 寬展 × G3 上輪間隔，Marcellus 放大 8%，尾尖與頭頂齊高","","定稿決定　"+(options[value]||"文字回覆"));
  if(note)record.push("備註　"+note);
  field.value=record.join("\n");
  node("return").textContent=empty?"本題未答　回到校樣":"回到校樣或修改選擇";
  node("copy").disabled=node("manual").disabled=empty;
  node("copied").textContent=empty?"尚未選擇。可以只填備註。":"複製後貼回原對話即可。";
}
function visit(show){
  summary=show;
  node("flow").hidden=summary;node("reply").hidden=!summary;
  node("view-reply").textContent=summary?"看校樣":"回覆";
  refresh();draw();
  node(summary?"reply-title":"main").focus({preventScroll:true});
  window.scrollTo({top:0,behavior:"instant"});
}
for(const key of ["tone","size"]){
  const buttons=[...document.querySelectorAll("button[data-"+key+"]")];
  for(const btn of buttons)btn.addEventListener("click",()=>{
    current[key]=btn.dataset[key];
    buttons.forEach(other=>{
      other.setAttribute("aria-pressed",String(other===btn));
      other.firstElementChild.className=other===btn?"ww-waterline__paper":"ww-waterline__abyss";
    });
    draw();
  });
}
node("rail").addEventListener("change",draw);
for(const r of radios)r.addEventListener("change",()=>{
  if(r.value==="refine")node("note").open=true;
  refresh();
});
memo.addEventListener("input",refresh);
node("clear").addEventListener("click",()=>{
  radios.forEach(r=>r.checked=false);memo.value="";refresh();
});
node("return").addEventListener("click",()=>visit(false));
node("review").addEventListener("click",()=>visit(true));
node("view-reply").addEventListener("click",()=>visit(!summary));
function select(){field.focus();field.select();field.setSelectionRange(0,field.value.length);}
node("manual").addEventListener("click",()=>{select();node("copied").textContent="已全選，請複製文字。";});
node("copy").addEventListener("click",async()=>{
  let done=false;
  try{await navigator.clipboard.writeText(field.value);done=true;}
  catch{select();try{done=document.execCommand("copy");}catch{}}
  node("copied").textContent=done?"已複製，請貼回對話。":"已全選，請長按文字並複製。";
});
window.addEventListener("resize",()=>requestAnimationFrame(draw));
document.querySelectorAll("[data-js]").forEach(e=>e.hidden=false);
refresh();draw();
