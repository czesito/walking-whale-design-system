const panel=id=>el("q-"+id);
const note=id=>el("memo-"+id);
const pad=n=>String(n).padStart(2,"0");
let draft=newDraft(),state=recalculate(draft),mode="flow",current="voice",savedY=0;

const idx=()=>state.visible.indexOf(current);
function showAnchor(n){
 n.focus({preventScroll:true});
 window.scrollTo({top:0,behavior:"instant"});
}
function replyPage(){
 const limit=state.visible.length,held=state.held.length+state.parked.length;
 for(const p of all("[data-direction]"))p.replaceChildren(...direction(state).map(line=>{
  const n=document.createElement("p");n.textContent=line;return n;
 }));

 set(el("real-count"),countText(state)+(held?"。另有 "+held+" 則舊備註待確認，目前不列入回覆。":""));
 el("reply").value=summary(state);
 el("quick-copy").disabled=el("select").disabled=el("copy").disabled=!canReply(state);
 el("unanswered").hidden=state.answered.length===limit;
 set(el("copied"),canReply(state)?"":"可以只留一段備註。");
 el("jumps").replaceChildren(...state.visible.map((id,i)=>{
   const n=document.createElement("button");
   n.type="button";n.dataset.jump=id;n.className="ww-btn ww-btn--secondary ww-btn--sm";
   const flag=isAnswered(state,id)?"已答":state.notes[id]?"僅備註":"未答";
   n.textContent=pad(i+1)+"　"+byId[id].name+"　"+flag+(state.held.includes(id)||id==="stock"&&state.parked.length?" · 備註待確認":"");
   n.onclick=()=>go("flow",id);
   return n;
 }));
}
function render(next,alert=false){
 set(el("notice"),alert?changes(state,next):"");
 state=next;
 if(!state.visible.length){
   for(const id of ["bar","flow","result","mast"])el(id).hidden=true;
   el("foot").hidden=false;set(el("foot"),"目前選擇下沒有需要回覆的題目。");return;
 }
 if(!state.visible.includes(current))current=state.visible[0];
 paintQuestionnaireProgress(state,el("bar"));
 paintQuestionnaireProgress(state,el("frame"));
 set(el("count"),state.answered.length+" / "+state.visible.length);
 const forward=idx()===state.visible.length-1?"查看回覆":"下一題";
 set(el("advance"),forward==="查看回覆"?"完成":forward);
 el("advance").hidden=mode!=="flow";
 el("quick-copy").hidden=mode!=="result";
 el("mast").hidden=false;
 el("foot").hidden=mode==="result";

 set(el("view-result"),mode==="result"?"填答":"回覆");
 for(const id of ["flow","result"])el(id).hidden=id!==mode;
 for(const q of items){
   const id=q.id,b=panel(id),enabled=state.visible.includes(id);
   b.hidden=id!==current||!enabled;
   for(const option of all("[data-option]",b)){
     const n=$("input",option),valid=enabled&&state.options[id].includes(n.value);
     option.hidden=!valid;n.disabled=!valid;
     n.checked=valid&&state.answers[id].includes(n.value);
   }
   if(!enabled)continue;
   const held=state.held.includes(id),memo=draft.notes[id]?.text||"";
   if(note(id).value!==memo)note(id).value=memo;
   note(id).readOnly=held;
   set($("[data-title]",b),held?"舊備註待確認，暫不回貼":memo.trim()?"查看或修訂備註":"加一句備註（選填）");
   $("[data-held]",b).hidden=!held;
   if(held)el("memo-panel-"+id).open=true;
   const answers=state.answers[id];
   $("[data-clear]",b).disabled=!answers.length;
   const text=answers.length?(q.many?"已勾選 "+answers.length+" 項":label(id,answers[0])):state.notes[id]?"只留備註":"未勾選";
   set($("[data-status]",b),text);
   set($("[data-next]",b),forward);
 }
 refreshCatalog();replyPage();preview();
}
function go(page,id=current,restore=false){
 if(!state.visible.includes(id))return;
 finishJourney(true);stopLoop();
 for(const d of all("[data-plate]"))d.open=false;
 if(mode==="flow"&&page!=="flow")savedY=scrollY;
 el("contents").open=false;
 const change=id!==current;
 mode=page;current=id;
 if(change)entrySettings();
 render(recalculate(draft));
 showAnchor(mode==="result"?el("result-title"):el("title-"+id));
 if(restore)window.scrollTo({top:savedY,behavior:"instant"});
}
function move(by){
 const id=state.visible[idx()+by];
 if(id)go("flow",id);
 else if(by>0)go("result");
}
function backToQuestion(){go("flow",current,true);}
for(const q of items){
 const id=q.id,s=panel(id);
 s.addEventListener("change",e=>{
   const input=e.target;
   if(input.matches("[data-option] input")){
     if(input.checked&&real(id,input.value))view[id]=input.value;
     if(id==="cover"&&input.value==="split")view.cover=innerWidth<740?"note":"display";
     if(id==="voice"&&input.value==="each")view.voice="know";
     render(updateChoice(draft,state,id,input.value,input.checked),true);
     if(id==="areas")for(const d of all("[data-group]"))d.open=false;
   }
 });
 $("[data-clear]",s).onclick=()=>{
   render(clearChoice(draft,id),true);
   showAnchor(el("title-"+id));
 };
 note(id).oninput=()=>{
   if(state.held.includes(id))return;
   setMemo(draft,state,id,note(id).value);state=recalculate(draft);
   set($("[data-title]",s),state.notes[id]?"查看或修訂備註":"加一句備註（選填）");
   if(!isAnswered(state,id))set($("[data-status]",s),state.notes[id]?"只留備註":"未勾選");
   replyPage();
 };
 $("[data-use]",s).onclick=()=>{
   setMemo(draft,state,id,note(id).value);render(recalculate(draft));note(id).focus();
 };
 $("[data-drop]",s).onclick=()=>{
   delete draft.notes[id];render(recalculate(draft));note(id).focus();
 };
}
function refreshCatalog(){
 if(!state.visible.includes("stock"))return;
 const answers=state.answers.stock;
 const visible=groups.filter(g=>g.parts.some(key=>state.options.stock.includes(key)));
 for(const g of groups){
  const d=$('[data-group="'+g.id+'"]');
  d.hidden=!visible.includes(g);
  if(!d.hidden){
   const count=g.parts.filter(k=>answers.includes(k)).length;
   const held=g.parts.filter(k=>state.parked.includes(k)).length;
   set($("[data-total]",d),count+" / "+g.parts.length+" 件"+(held?"　"+held+" 則備註待確認":""));
  }
 }
 for(const part of all("[data-annotation]")){
  const k=part.dataset.annotation;
  part.hidden=!answers.includes(k);
  const input=$("textarea",part),held=state.parked.includes(k),value=draft.remarks[k]?.text||"";
  if(input.value!==value)input.value=value;
  input.readOnly=held;
  $("[data-old]",part).hidden=!held;
  $("[data-adopt]",part).disabled=held||value.includes($("[data-proposal]",part).textContent);
 }
}
for(const part of all("[data-annotation]")){
 const box=$("textarea",part),k=part.dataset.annotation;
 box.oninput=()=>{
  if(!state.answers.stock?.includes(k)||state.parked.includes(k))return;
  state=annotate(draft,state,k,box.value);
  $("[data-adopt]",part).disabled=box.value.includes($("[data-proposal]",part).textContent);
  replyPage();
 };
 $("[data-adopt]",part).onclick=()=>{
  if(!state.answers.stock?.includes(k)||state.parked.includes(k))return;
  const text=$("[data-proposal]",part).textContent;
  if(!box.value.includes(text)){
   box.value+=(box.value?"\n":"")+"先試　"+text;
   box.dispatchEvent(new Event("input"));
  }
 };
 $("[data-accept]",part).onclick=()=>{
  render(annotate(draft,state,k,box.value));box.focus();
 };
 $("[data-discard]",part).onclick=()=>{
  delete draft.remarks[k];render(recalculate(draft));box.focus();
 };
}
for(const n of all("[data-visit]"))n.onclick=()=>go("flow",n.dataset.visit);
for(const n of all("[data-back]"))n.onclick=backToQuestion;
for(const n of all("[data-prev]"))n.onclick=()=>move(-1);
for(const n of all("[data-next]"))n.onclick=()=>move(1);
for(const n of all("[data-results]"))n.onclick=()=>go("result");
el("advance").onclick=()=>move(1);
el("view-result").onclick=()=>mode==="result"?backToQuestion():go("result");

el("unanswered").onclick=()=>go("flow",state.visible.find(id=>!isAnswered(state,id)));
el("cancel").onclick=()=>{
 const n=el("cancel").closest("details");n.open=false;$("summary",n).focus();
};
el("reset").onclick=()=>{
 draft=newDraft();state=recalculate(draft);view=defaults();savedY=0;
 for(const n of all("details"))n.open=false;
 stopLoop();current="voice";resultProgress=0;Object.assign(samples,{action:0,entry:0,input:1});
 go("flow","voice");entrySettings();showJourney(true);
};
function manual(){
 const text=el("reply");
 text.focus();text.select();text.setSelectionRange(0,text.value.length);
 set(el("copied"),"已全選，請長按回覆文字或用裝置的複製功能。");
}
el("select").onclick=manual;
el("quick-copy").onclick=el("copy").onclick=async()=>{
 if(!canReply(state))return;
 try{await navigator.clipboard.writeText(el("reply").value);set(el("copied"),"已複製，請貼回對話。");}
 catch{manual();}
};
document.addEventListener("keydown",e=>{
 if(e.key!=="Escape")return;
 if(sceneVisible()){e.preventDefault();finishJourney();}
 else if(mode==="result"){e.preventDefault();backToQuestion();}
});
el("bar").hidden=false;
entrySettings();render(state);
showJourney(true);
if(document.fonts){
 art.ready
  .then(()=>preview()).catch(()=>{
   el("font-warning").hidden=false;
   set(el("font-warning"),"部分字型未載入，請用完整瀏覽器開啟。");
  });
}
