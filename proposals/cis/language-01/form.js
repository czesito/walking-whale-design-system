let draft=newDraft(),state=recalculate(draft),current=items[0].id,mode="flow";
const section=id=>el("q-"+id);
const textOf=id=>el("memo-"+id);
const scope=()=>mode==="flow"?section(current):el(mode);
const activeIndex=()=>state.visible.indexOf(current);
function focusPage(){
  const n=el(mode==="flow"?"title-"+current:mode+"-title");
  n.focus({preventScroll:true});
  window.scrollTo({top:0,behavior:"instant"});
}
function selectView(id){
  if(["plate","frame","tool"].includes(id)){
    const v=chosen(state,id);view[id]=v==="text"?proposed[id]:v;
  }
  if(id==="clarity")view.reveal=false;
  if(id==="issues"){
    const old=state.answers.prior||[];
    if(old.length)view.memory=({drawing:"objects",record:"card",space:"space"})[old[0]]||"reading";
  }
}
function renderProgress(){
  paintQuestionnaireProgress(state);
  write(el("count"),state.answered.length+" / "+state.visible.length);
}
function refreshRows(){
  for(const q of items){
    const s=section(q.id);
    const included=state.visible.includes(q.id);
    s.hidden=!included||q.id!==current;
    if(!included)continue;
    const held=state.held.includes(q.id),memo=textOf(q.id);
    for(const opt of all("[data-option]",s)){
      const input=$("input",opt),allowed=state.options[q.id].includes(input.value);
      opt.hidden=!allowed;
      input.disabled=!allowed;
      input.checked=allowed&&state.answers[q.id].includes(input.value);
    }
    $("[data-clear]",s).disabled=!isAnswered(state,q.id);
    $("[data-held]",s).hidden=!held;
    const note=draft.notes[q.id]?.text||"";
    if(memo.value!==note)memo.value=note;
    memo.readOnly=held;
    write($("[data-note-title]",s),held?"確認上一份備註（暫不回貼）":note.trim()?"查看或修改備註":"加一句備註（選填）");
    if(held)el("memo-panel-"+q.id).open=true;
    const n=state.answers[q.id].length;
    write($("[data-status]",s),n?(q.many?"已勾選 "+n+" 項":label(q.id,answer(state,q.id))):state.notes[q.id]?"只留備註":"尚未勾選");
    write($("[data-next]",s),q.id===state.visible.at(-1)?"查看回覆":"下一題");
    if(q.id==="plate"||q.id==="frame"){
      const take=$("[data-take]",s);
      take.setAttribute("aria-pressed",String(view[q.id]===answer(state,q.id)));
    }
  }
}
function refreshReply(){
  write(el("real-count"),countText(state)+(state.held.length?"。另有 "+state.held.length+" 則備註待確認，未列入預覽。":""));
  el("reply").value=summary(state);
  el("copy").disabled=el("select").disabled=!canReply(state);
  write(el("copied"),canReply(state)?"":"可先回去勾選或寫一行備註。");
  el("unanswered").hidden=state.answered.length===state.visible.length;
  const jumps=state.visible.map((id,i)=>{
    const q=byId[id],b=document.createElement("button");
    const status=isAnswered(state,id)?"已答":state.notes[id]?"僅備註":"未答";
    b.type="button";b.className="ww-btn ww-btn--secondary ww-btn--sm";
    b.dataset.jump=id;b.textContent=pad(i+1)+"　"+q.name+"　"+status+(state.held.includes(id)?" · 備註待確認":"");
    b.onclick=()=>openPage("flow",id);
    return b;
  });
  el("jumps").replaceChildren(...jumps);
}
function refreshTop(){
  el("mast").hidden=mode!=="report"&&(mode!=="flow"||current!=="route");
  el("flow").hidden=mode!=="flow";
  el("report").hidden=mode!=="report";
  el("result").hidden=mode!=="result";
  el("foot").hidden=mode==="result";
  el("advance").hidden=mode!=="flow";
  write(el("view-report"),mode==="report"?"填答":"合看");
  write(el("view-result"),mode==="result"?"填答":"回覆");
  write(el("advance"),activeIndex()===state.visible.length-1?"完成":"下一題");
}
function update(stateNext,clearNotice=false){
  const notice=changes(state,stateNext);
  state=stateNext;
  if(!state.visible.includes(current))current=state.visible[0];
  if(!current){
    el("flow").hidden=el("report").hidden=el("result").hidden=true;
    write(el("foot"),"依目前選擇，沒有需要填答的題目。");el("foot").hidden=false;
    el("bar").hidden=true;return;
  }
  if(clearNotice||notice||el("notice").textContent)write(el("notice"),notice);
  renderProgress();
  refreshTop();
  refreshRows();
  refreshReply();
}
function openPage(next,id=current,jump=true){
  if(!state.visible.includes(id))return;
  if(next==="flow"&&current!==id)selectView(id);
  current=id;mode=next;
  update(recalculate(draft),true);
  repaint(state,scope());
  if(id==="tool")paintTrial();
  if(jump)focusPage();
}
function advance(delta){
  const id=state.visible[activeIndex()+delta];
  if(id)openPage("flow",id);
  else if(delta>0)openPage("result");
}
function commit(id,k,on=true){
  const next=updateChoice(draft,state,id,k,on);
  if(["plate","frame","tool"].includes(id)&&info.styles.includes(k)&&on)view[id]=k;
  update(next);
  if(["plate","frame","tool"].includes(id))repaint(state,scope());
}
function preview(){
  repaint(state,scope());
  if(current==="tool"&&mode==="flow")paintTrial(true);
  if(mode==="flow"&&["plate","frame"].includes(current)){
    $("[data-take]",scope()).setAttribute("aria-pressed",String(view[current]===answer(state,current)));
  }
}
for(const n of all("[data-key]"))n.onclick=()=>{view[n.dataset.key]=n.dataset.value;preview();};
for(const n of all("[data-toggle]"))n.onchange=()=>{view[n.dataset.toggle]=n.checked;preview();};
for(const n of all("[data-take]"))n.onclick=()=>commit(n.dataset.take,view[n.dataset.take]);
for(const n of all("[data-adopt]"))n.onclick=()=>commit(n.dataset.adopt,proposed[n.dataset.adopt]);
for(const q of items){
  const id=q.id,s=section(id);
  for(const input of all("[data-option] input",s)){
    input.onchange=()=>commit(id,input.value,input.checked);
  }
  $("[data-clear]",s).onclick=()=>{
    draft.answers[id]=[];
    if(draft.notes[id]?.bound.length&&draft.notes[id].text.trim())draft.notes[id].held=true;
    update(recalculate(draft));
    const first=$("[data-option]:not([hidden]) input",s);
    if(first)first.focus({preventScroll:true});
  };
  textOf(id).oninput=()=>{
    if(state.held.includes(id))return;
    setMemo(draft,state,id,textOf(id).value);
    state=recalculate(draft);
    refreshRows();refreshReply();
  };
  $("[data-keep]",s).onclick=()=>{
    setMemo(draft,state,id,textOf(id).value);
    update(recalculate(draft));textOf(id).focus();
  };
  $("[data-discard]",s).onclick=()=>{
    delete draft.notes[id];update(recalculate(draft));textOf(id).focus();
  };
}
for(const n of all("[data-prev]"))n.onclick=()=>advance(-1);
for(const n of all("[data-next]"))n.onclick=()=>advance(1);
for(const n of all("[data-back]"))n.onclick=()=>openPage("flow");
for(const n of all("[data-report]"))n.onclick=()=>{view.basis=n.dataset.report;openPage("report");};
for(const n of all("[data-results]"))n.onclick=()=>openPage("result");
el("view-report").onclick=()=>{view.basis="draft";openPage(mode==="report"?"flow":"report");};
el("view-result").onclick=()=>openPage(mode==="result"?"flow":"result");
el("advance").onclick=()=>advance(1);
el("unanswered").onclick=()=>openPage("flow",state.visible.find(id=>!isAnswered(state,id)));
el("cancel").onclick=()=>{const p=el("cancel").closest("details");p.open=false;$("summary",p).focus();};
el("reset").onclick=()=>{
  draft=newDraft();state=recalculate(draft);
  view=freshView();trial=trialDefault();
  for(const n of all("details"))n.open=false;
  for(const n of all("[data-review]"))if(n.closest("article").dataset.done==="true")n.click();
  paintTrial();
  openPage("flow","route");
};
function selectReply(){
  const n=el("reply");
  n.focus();n.select();n.setSelectionRange(0,n.value.length);
  write(el("copied"),"已全選回覆，請長按文字或用裝置的複製功能。");
}
el("select").onclick=selectReply;
el("copy").onclick=async()=>{
  if(!canReply(state))return;
  try{
    await navigator.clipboard.writeText(el("reply").value);
    write(el("copied"),"已複製，請貼回對話。");
  }catch{selectReply();}
};
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&mode!=="flow"){e.preventDefault();openPage("flow");}
});
el("bar").hidden=false;
openPage("flow","route",false);
if(document.fonts)document.fonts.ready.then(()=>{
  if(Array.from(document.fonts).some(f=>f.status==="error")){
    const target=el("font-warning");target.hidden=false;
    write(target,"這個預覽器沒有載入全部英文字型，請用瀏覽器開啟離線 HTML。");
  }
  gridText();
});
