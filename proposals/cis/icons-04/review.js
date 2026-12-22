const panel=id=>el("q-"+id);
const note=id=>el("memo-"+id);
const pad=n=>String(n).padStart(2,"0");
let draft=newDraft(),state=recalculate(draft),view=originalView(),mode="flow",current="pose",savedY=0;
let entry="flow",compareY=0;
const idx=()=>state.visible.indexOf(current);
function showAnchor(n){
 n.focus({preventScroll:true});
 window.scrollTo({top:0,behavior:"instant"});
}
function replyPage(){
 const limit=state.visible.length;
 if(mode==='result')selected();
 set(el("real-count"),countText(state)+(state.held.length?"。另有 "+state.held.length+" 則舊備註待確認，目前不列入回覆。":""));
 el("reply").value=summary(state);
 el("quick-copy").disabled=el("select").disabled=el("copy").disabled=!canReply(state);
 el("unanswered").hidden=state.answered.length===limit;
 set(el("copied"),canReply(state)?"":"可以只留一段備註。");
 el("jumps").replaceChildren(...state.visible.map((id,i)=>{
   const n=document.createElement("button");
   n.type="button";n.dataset.jump=id;n.className="ww-btn ww-btn--secondary ww-btn--sm";
   const flag=isAnswered(state,id)?"已答":state.notes[id]?"僅備註":"未答";
   n.textContent=pad(i+1)+"　"+byId[id].name+"　"+flag+(state.held.includes(id)?" · 備註待確認":"");
   n.onclick=()=>go("flow",id);
   return n;
 }));
}
function render(next,alert=false){
 set(el("notice"),alert?changes(state,next):"");
 state=next;
 if(!state.visible.length){
   for(const id of ["bar","flow","collection","result","mast"])el(id).hidden=true;
   el("foot").hidden=false;set(el("foot"),"目前選擇下沒有需要回覆的題目。");return;
 }
 if(!state.visible.includes(current))current=state.visible[0];
 paintQuestionnaireProgress(state);
 set(el("count"),state.answered.length+" / "+state.visible.length);
 const forward=idx()===state.visible.length-1?"查看回覆":state.visible[idx()+1]==="proof"?"看合樣":"下一題";
 set(el("advance"),forward==="查看回覆"?"完成":forward);
 el("advance").hidden=mode!=="flow";
 el("quick-copy").hidden=mode!=="result";
 el("mast").hidden=mode!=="flow"||current!=="pose";
 el("foot").hidden=mode==="result";
 set(el("view-report"),mode==="collection"?"返回":"對照");
 set(el("view-result"),mode==="result"?"填答":"回覆");
 for(const id of ["flow","result","collection"])el(id).hidden=id!==mode;
 for(const q of items){
   const id=q.id,b=panel(id),enabled=state.visible.includes(id);
   b.hidden=id!==current||!enabled;
   for(const option of all("[data-option]",b)){
     const n=$("input",option),valid=enabled&&state.options[id].includes(n.value);
     option.hidden=!valid;n.disabled=!valid||(id==="proof"&&n.value==="approve"&&!proofOf(state));
     n.checked=valid&&state.answers[id].includes(n.value);
     const swatch=$(".ww-plates__specimen",option);
     if(swatch)swatch.dataset.active=String(n.checked);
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
 replyPage();preview();
}
function go(page,id=current,restore=false){
 if(!state.visible.includes(id))return;
 if(mode==="flow"&&page!=="flow")savedY=scrollY;
 if(page==="collection"&&mode!=="collection"){
    entry=mode;compareY=scrollY;
    for(const n of all("[data-close-compare]"))set(n,entry==="result"?"回到回覆":"回到填答");
 }

 mode=page;current=id;

 render(recalculate(draft));
 const anchor=mode==="result"?el("result-title"):mode==="collection"?el("lib-title"):el("title-"+id);
 showAnchor(anchor);
 if(restore)window.scrollTo({top:restore==="compare"?compareY:savedY,behavior:"instant"});
}
function compare(right,left,style){
 if(style){view.compare=style;view.layer="both";}
 if(!right&&!left&&mode!=="collection"){
   const candidate=current==="pose"?samplePose()+"-d13":chosenProof();
   right=candidate===base?alternate:candidate;
   left=base;
 }
 if(left)el("pick-left").value=left;
 if(right)el("pick-right").value=right;
 go("collection");
}
const leaveCompare=()=>go(entry,current,"compare");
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
   if(input.matches("[data-option] input"))render(updateChoice(draft,state,id,input.value,input.checked),true);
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
for(const node of all("[data-select]"))node.onclick=()=>{
 if(node.dataset.select==="compare")view.layer="both";
 view[node.dataset.select]=node.dataset.val;preview();
};
for(const n of all("[data-night]"))n.onchange=()=>{view.night=n.checked;preview();};
for(const n of all("[data-compare]"))n.onclick=()=>compare(n.dataset.compare,n.dataset.ref);
for(const n of all("[data-try]"))n.onclick=()=>tryIcon(n.dataset.try);
for(const n of all("[data-close-compare]"))n.onclick=leaveCompare;
for(const n of all("[data-go]"))n.onclick=()=>go("flow",n.dataset.go);
for(const n of all("[data-test]"))n.onclick=()=>inspect(n.dataset.candidate,n.dataset.test);
el("inspect-pose").onclick=()=>inspect(poseOf(state)||"b13","pose");
el("inspect-detail").onclick=()=>inspect(detailOf(state)||"d08","detail");
function withOriginal(k,style){
 if(k===base)compare(alternate,base,style);
 else compare(k,base,style);
}
el("proof-compare").onclick=()=>withOriginal(proofOf(state),"overlay");
el("proof-zoom").onclick=()=>withOriginal(proofOf(state),"pixels");
el("focus-compare").onclick=()=>withOriginal(chosenProof(),"vector");
el("memo-pair").onclick=()=>{
 if(entry!=="flow"||state.held.includes(current))return;
 const a=el("pick-left").value,b=el("pick-right").value;
 const sentence="對照　"+short(a)+" 與 "+short(b);
 const old=note(current).value;
 if(!old.split("\n").includes(sentence)){
   setMemo(draft,state,current,(old?old+"\n":"")+sentence);
   state=recalculate(draft);replyPage();
   note(current).value=draft.notes[current].text;
   el("memo-panel-"+current).open=true;
 }
 set(el("pair-message"),"已加入「"+byId[current].name+"」備註。可回到填答修改。");
};
el("switch-pair").onclick=()=>{
 const a=el("pick-left"),b=el("pick-right");
 [a.value,b.value]=[b.value,a.value];showPair();
};
el("origin-left").onclick=()=>{el("pick-left").value=base;showPair();};
el("pick-left").onchange=el("pick-right").onchange=showPair;
for(const n of all("[data-back]"))n.onclick=backToQuestion;
for(const n of all("[data-prev]"))n.onclick=()=>move(-1);
for(const n of all("[data-next]"))n.onclick=()=>move(1);
for(const n of all("[data-results]"))n.onclick=()=>go("result");
el("advance").onclick=()=>move(1);
el("view-result").onclick=()=>mode==="result"?backToQuestion():go("result");
el("view-report").onclick=()=>mode==="collection"?leaveCompare():compare();
el("unanswered").onclick=()=>go("flow",state.visible.find(id=>!isAnswered(state,id)));
el("cancel").onclick=()=>{
 const n=el("cancel").closest("details");n.open=false;$("summary",n).focus();
};
el("reset").onclick=()=>{
 draft=newDraft();state=recalculate(draft);view=originalView();savedY=0;
 for(const n of all("details"))n.open=false;
 stopTrial();set(el("tried"),"");el("pick-left").value="k0b";el("pick-right").value=alternate;
 current="pose";
 go("flow","pose");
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
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&mode!=="flow"){e.preventDefault();if(mode==="collection")leaveCompare();else backToQuestion();}});
el("bar").hidden=false;
render(state);
if(document.fonts)document.fonts.ready.then(()=>{
 if(Array.from(document.fonts).some(f=>f.status==="error")){
   el("font-warning").hidden=false;
   set(el("font-warning"),"目前未載入部分英文字型，請用瀏覽器開啟。");
 }
});
