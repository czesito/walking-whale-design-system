const el=id=>document.getElementById(id);
const $=(s,n=document)=>n.querySelector(s);
const all=(s,n=document)=>Array.from(n.querySelectorAll(s));
const put=(n,v)=>{if(n.textContent!==String(v))n.textContent=v;};
const focus=n=>n?.focus({preventScroll:true});
const pad=i=>String(i+1).padStart(2,"0");
const toY=y=>window.scrollTo({top:Math.max(0,y),behavior:"instant"});
const header=el("bar");
let mode="flow",draft=newDraft(),state=recalculate(draft),current="base";
const panel=id=>el("q-"+id),note=id=>el("memo-"+id);
const number=()=>state.visible.indexOf(current);
let returnScroll=0;
function viewControls(){
 const flow=mode==="flow";
 el("flow").hidden=!flow;el("result").hidden=flow;
 el("advance").hidden=!flow;el("results").hidden=!flow;
 el("quick-copy").hidden=flow;el("return").hidden=flow;
}
function review(){
 const waiting=state.held.length;
 put(el("real-count"),countText(state)+(waiting?"。還有 "+waiting+" 則備註待確認，暫不列入。":""));
 el("reply").value=summary(state);
 el("quick-copy").disabled=el("select").disabled=el("copy").disabled=!canReply(state);
 el("unanswered").hidden=state.answered.length===state.visible.length;
 put(el("copied"),canReply(state)?"":"可以先選一項，或只寫備註。");
 if(mode!=="result")return;
 el("jumps").replaceChildren(...state.visible.map((id,i)=>{
  const b=document.createElement("button");b.type="button";
  b.className="ww-fw__page";b.dataset.jump=id;
  const text=isAnswered(state,id)?"已答":state.notes[id]?"僅備註":"未答";
  b.textContent=pad(i)+"　"+byId[id].name+"　"+text+(state.held.includes(id)?" · 備註待確認":"");
  b.onclick=()=>go("flow",id);
  return b;
 }));
}
function render(next,notify=false){
 put(el("notice"),notify?changes(state,next):"");
 state=next;
 if(!state.visible.includes(current))current=state.visible[0];
 paintQuestionnaireProgress(state,header);
 put(el("count"),state.answered.length+" / "+state.visible.length);
 viewControls();
 const last=number()===state.visible.length-1;
 put(el("advance"),last?"完成":"下一題");
 for(const q of items){
  const id=q.id,n=panel(id),valid=state.visible.includes(id);
  n.hidden=id!==current||!valid;
  for(const r of all("[data-row]",n)){
   const box=$("input",r),enabled=valid&&state.options[id].includes(box.value);
   r.hidden=!enabled;box.disabled=!enabled;box.checked=enabled&&state.answers[id].includes(box.value);
  }
  if(!valid)continue;
  put($("[data-at]",n),pad(state.visible.indexOf(id))+" / "+state.visible.length);
  const hold=state.held.includes(id),memo=draft.notes[id]?.text||"";
  if(note(id).value!==memo)note(id).value=memo;
  note(id).readOnly=hold;
  put($("[data-title]",n),hold?"舊備註待確認，暫不回貼":memo.trim()?"查看或修改備註":"加一句備註（選填）");
  $("[data-held]",n).hidden=!hold;
  if(hold)el("memo-panel-"+id).open=true;
  const keys=state.answers[id];
  $("[data-clear]",n).disabled=!keys.length;
  const text=keys.length?(q.many?"已勾選 "+keys.length+" 項":label(id,keys[0])):state.notes[id]?"只留備註":"未勾選";
  put($("[data-status]",n),text);
  put($("[data-next]",n),last?"查看回覆":"下一題");
 }
 review();
}
function go(page,id=current,top=0){
 if(!state.visible.includes(id))return;

 if(mode==="flow"&&page==="result")returnScroll=scrollY;
 mode=page;current=id;render(recalculate(draft));
 if(mode==="flow")displayProof();
 focus(el(mode==="result"?"result-title":"title-"+id));toY(top);

}
function move(dir){
 const id=state.visible[number()+dir];
 if(id)go("flow",id);else if(dir>0)go("result");
}
function returnTo(){
 if(mode==="result")go("flow",current,returnScroll);

}
for(const q of items){
 const id=q.id,n=panel(id);
 n.addEventListener("change",e=>{
  const box=e.target;if(!box.matches("[data-option] input"))return;
  render(updateChoice(draft,state,id,box.value,box.checked),true);
  if(box.checked&&recipes.includes(box.value)&&byId[id].sample)pickInk(box.value);
  if(box.checked&&byId[id].sample&&!recipes.includes(box.value)){
   if(box.value==="mix")pickInk(recommendation[artboard],false);else pickInk(ink,false);
  }
  if(box.checked&&box.value==="other"){el("memo-panel-"+id).open=true;}

 });
 $("[data-clear]",n).onclick=()=>{render(clearChoice(draft,id),true);if(q.sample)pickInk(ink,false);focus(el("title-"+id));toY(0);};
 note(id).oninput=()=>{
  if(state.held.includes(id))return;
  setMemo(draft,state,id,note(id).value);state=recalculate(draft);
  put($("[data-title]",n),state.notes[id]?"查看或修改備註":"加一句備註（選填）");
  if(!isAnswered(state,id))put($("[data-status]",n),state.notes[id]?"只留備註":"未勾選");
  review();
 };
 $("[data-use]",n).onclick=()=>{
  setMemo(draft,state,id,note(id).value);render(recalculate(draft));note(id).focus();
 };
 $("[data-drop]",n).onclick=()=>{delete draft.notes[id];render(recalculate(draft));note(id).focus();};
}

for(const n of all("[data-prev]"))n.onclick=()=>move(-1);
for(const n of all("[data-next]"))n.onclick=()=>move(1);
for(const n of all("[data-results]"))n.onclick=()=>go("result");
el("advance").onclick=()=>move(1);

el("return").onclick=$("[data-back]").onclick=returnTo;
el("results").onclick=()=>go("result");
el("unanswered").onclick=()=>go("flow",state.visible.find(id=>!isAnswered(state,id)));
el("cancel").onclick=()=>{
 const d=el("cancel").closest("details");d.open=false;focus($("summary",d));
};
el("reset").onclick=()=>{
 draft=newDraft();state=recalculate(draft);returnScroll=0;resetViewer();
 for(const d of all("details"))d.open=false;
 go("flow","base");
};
function manualCopy(){
 const t=el("reply");t.focus();t.select();t.setSelectionRange(0,t.value.length);
 put(el("copied"),"已全選。請長按回覆文字或用裝置的複製功能。");
}
el("select").onclick=manualCopy;
el("quick-copy").onclick=el("copy").onclick=async()=>{
 if(!canReply(state))return;
 try{await navigator.clipboard.writeText(el("reply").value);put(el("copied"),"已複製，請貼回原對話。");}
 catch{manualCopy();}
};
document.addEventListener("keydown",e=>{
 if(e.key!=="Escape"||e.isComposing||$("dialog[open]"))return;
 if(mode!=="flow")returnTo();
});
