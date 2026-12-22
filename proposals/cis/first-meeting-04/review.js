const panel=id=>el("q-"+id);
const note=id=>el("memo-"+id);
const set=text;
let draft=newDraft(),state=recalculate(draft),current="service",savedY=0,returnTo=null;
const idx=()=>state.visible.indexOf(current);
const home=new Map();
for(const id of new Set(items.map(q=>q.plate).filter(Boolean))){
 const marker=document.createComment("Plate "+id);
 el(id).before(marker);home.set(id,marker);
}
function putBack(){
 for(const [id,marker] of home)if(marker.nextElementSibling!==el(id))marker.after(el(id));
}
const applied=(id,k)=>({
 service:{slice:"slice",objects:"objects",question:"question",mix:"slice"},
 process:{book:"book",pair:"pair",each:"book"},
 evidence:{index:"index",file:"file",both:"index"},
 team:{plate:"plate",letter:"letter",custom:"plate"},
 entry:{invite:"invite",write:"write",responsive:innerWidth<740?"invite":"write"},
 input:{frame:"frame",line:"line",mix:"frame"},
 action:{solid:"solid",text:"text",mix:"mix"},
 touch:{grip:"grip",tap:"tap"}
})[id]?.[k];
function topControls(){
 el("tour").hidden=mode!=="tour";
 el("result").hidden=mode!=="result";
 el("flow").hidden=mode!=="flow";
 el("advance").hidden=mode!=="flow";
 el("quick-copy").hidden=mode!=="result";
 el("reopen").hidden=mode!=="flow";
 el("respond").hidden=mode==="flow";
 el("results").hidden=mode!=="flow";
 for(const b of all("[data-pause]"))b.hidden=mode!=="tour";
 text(el("respond"),mode==="result"?"填答":returnTo==="result"?"回覆":returnTo?"回題目":"填答");
 if(mode!=="tour")el("dock").hidden=true;
}
function replyPage(){
 const held=state.held.length+state.parked.length;
 text(el("real-count"),countText(state)+(held?"。另有 "+held+" 則備註待確認，目前不列入。":""));
 el("reply").value=summary(state);
 el("quick-copy").disabled=el("select").disabled=el("copy").disabled=!canReply(state);
 el("unanswered").hidden=state.answered.length===state.visible.length;
 text(el("copied"),canReply(state)?"":"可以先寫一則備註。");
 const selected=state.visible.filter(id=>applied(id,state.answers[id][0]));
 el("chosen").hidden=!selected.length;
 text(el("assembly"),selected.map(id=>label(id,state.answers[id][0])).join("、"));
 if(mode!=="result")return;
 el("jumps").replaceChildren(...state.visible.map((id,i)=>{
   const b=document.createElement("button");
   b.type="button";b.dataset.jump=id;b.className="ww-fw__page";
   const flag=isAnswered(state,id)?"已答":state.notes[id]?"僅備註":"未答";
   const wait=state.held.includes(id)||(id==="stock"&&state.parked.length);
   b.textContent=pad(i)+"　"+byId[id].name+"　"+flag+(wait?" · 備註待確認":"");
   b.onclick=()=>go("flow",id);
   return b;
 }));
}
function render(next,alert=false){
 text(el("notice"),alert?changes(state,next):"");
 state=next;
 if(!state.visible.includes(current))current=state.visible[0];
 paintQuestionnaireProgress(state,el("bar"));
 text(el("count"),state.answered.length+" / "+state.visible.length);
 const forward=idx()===state.visible.length-1?"查看回覆":"下一題";
 text(el("advance"),forward==="查看回覆"?"完成":forward);
 topControls();
 for(const q of items){
   const id=q.id,b=panel(id),enabled=state.visible.includes(id);
   b.hidden=id!==current||!enabled;
   for(const option of all("[data-option]",b)){
     const n=$("input",option),valid=enabled&&state.options[id].includes(n.value);
     option.hidden=!valid;n.disabled=!valid;
     n.checked=valid&&state.answers[id].includes(n.value);
   }
   if(!enabled)continue;
   set($("[data-at]",b),pad(state.visible.indexOf(id))+" / "+state.visible.length);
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
 refreshAnnotations();replyPage();schedule();
}
function refreshAnnotations(){
 for(const batch of all("[data-batch]")){
  const keys=all("[data-annotation]",batch).map(b=>b.dataset.annotation);
  const count=keys.filter(k=>state.answers.stock.includes(k)).length,held=keys.filter(k=>state.parked.includes(k)).length;
  text($("[data-size]",batch),count+" / "+keys.length+" 件"+(held?"　"+held+" 則待確認":""));
  if(held)batch.open=true;
 }
 for(const part of all("[data-annotation]")){
  const k=part.dataset.annotation,input=$("textarea",part);
  part.hidden=!state.answers.stock.includes(k);
  const content=draft.remarks[k]?.text||"";
  if(content!==input.value)input.value=content;
  input.readOnly=state.parked.includes(k);
  $("[data-old]",part).hidden=!input.readOnly;
 }
}
for(const part of all("[data-annotation]")){
 const box=$("textarea",part),k=part.dataset.annotation;
 box.oninput=()=>{
  if(!state.answers.stock.includes(k)||state.parked.includes(k))return;
  state=annotate(draft,state,k,box.value);replyPage();
 };
 $("[data-accept]",part).onclick=()=>{render(annotate(draft,state,k,box.value));box.focus();};
 $("[data-discard]",part).onclick=()=>{delete draft.remarks[k];render(recalculate(draft));box.focus();};
}
function showAnchor(n){focus(n);jumpTo(0);}
function openTour(){
 if(mode==="tour")return;
 if(mode==="flow")savedY=scrollY;
 returnTo=mode;mode="tour";
 putBack();text(el("notice"),"");topControls();measure();
}
function visit(id){
 dismiss();
 if(id==="water"){openTour();seek(0);return;}
 if(["article","desk"].includes(id)){change("day",id);id="bench";}
 jumpToLeaf(id);
}
function go(page,id=current,restore=false){
 if(!state.visible.includes(id))return;
 dismiss();stop();putBack();
 if(mode==="flow"&&page==="result")savedY=scrollY;
 mode=page;current=id;returnTo=null;
 const q=byId[id];
 if(mode==="flow"&&q.plate){
  if(q.plate==="bench")change("day",q.scene);
  $("[data-host]",panel(id)).append(el(q.plate));
 }
 render(recalculate(draft));
 showAnchor(mode==="result"?el("result-title"):el("title-"+id));
 if(restore)jumpTo(savedY);
}
function move(by){
 const id=state.visible[idx()+by];
 if(id)go("flow",id);
 else if(by>0)go("result");
}
function backToQuestion(){go("flow",current,true);}
function returnFromTour(){
 if(returnTo==="result")go("result");
 else go("flow",current,Boolean(returnTo));
}
for(const q of items){
 const id=q.id,s=panel(id);
 s.addEventListener("change",e=>{
  const input=e.target;
  if(!input.matches("[data-option] input"))return;
  const preview=applied(id,input.value);
  if(input.checked&&preview&&(!q.plate||input.value===preview))change(id,preview);
  render(updateChoice(draft,state,id,input.value,input.checked),true);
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
for(const n of all("[data-visit]"))n.onclick=()=>go("flow",n.dataset.visit);
for(const n of all("[data-location]"))n.onclick=()=>visit(n.dataset.location);
for(const n of all("[data-review]"))n.onclick=()=>{
 const section=n.dataset.review;
 const id=section==="bench"?(state.visible.includes(variants.day)?variants.day:"day"):section==="conversation"?"assist":section;
 go("flow",id);
};
for(const n of all("[data-prev]"))n.onclick=()=>move(-1);
for(const n of all("[data-next]"))n.onclick=()=>move(1);
for(const n of all("[data-results]"))n.onclick=()=>go("result");
for(const n of all("[data-test]"))n.onclick=()=>{change(n.dataset.test,n.dataset.value);visit("water");};
for(const n of all("[data-example]"))n.onclick=()=>{
 if(trial.active&&(value("story")||value("detail")||value("contact-value"))){startGuide();return;}
 trial.active=true;trial.context=null;el("example").click();
};
el("contents").onclick=()=>el("directory").showModal();
el("close-directory").onclick=()=>el("directory").close();
el("advance").onclick=()=>move(1);
el("results").onclick=()=>go("result");
el("respond").onclick=()=>mode==="result"?backToQuestion():returnFromTour();
el("reopen").onclick=()=>visit(byId[current].scene);
el("assemble").onclick=()=>{
 for(const [id,v] of Object.entries(defaults))change(id,applied(id,state.answers[id]?.[0])||v);
 visit("water");
};
el("unanswered").onclick=()=>go("flow",state.visible.find(id=>!isAnswered(state,id)));
$("[data-back]").onclick=backToQuestion;
el("cancel").onclick=()=>{
 const d=el("cancel").closest("details");d.open=false;focus($("summary",d));
};
el("reset").onclick=()=>{
 clearTrial();draft=newDraft();state=recalculate(draft);savedY=0;
 for(const n of all("details"))n.open=false;
 for(const [id,v] of Object.entries(defaults))change(id,v);
 el("initial").value="L";el("initial").dispatchEvent(new Event("input"));
 el("fit-reset").click();go("flow","service");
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
 if(e.key!=="Escape"||$("dialog[open]"))return;
 if(mode==="tour"&&returnTo){e.preventDefault();returnFromTour();}
 else if(mode==="result"){e.preventDefault();backToQuestion();}
});
el("bar").hidden=false;
for(const [id,v] of Object.entries(defaults))change(id,v);
tool(water.tool);render(state);measure();pause(water.paused);
sea.ready.then(()=>{measure();schedule();document.body.dataset.ready="true";}).catch(()=>{
 el("font-note").hidden=false;
});
