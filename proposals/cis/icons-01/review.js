const el=id=>document.getElementById(id);
const $=(s,node=document)=>node.querySelector(s);
const all=(s,node=document)=>Array.from(node.querySelectorAll(s));
const panel=id=>el("q-"+id);
const note=id=>el("memo-"+id);
const set=(n,s)=>{if(n.textContent!==s)n.textContent=s;};
const pad=n=>String(n).padStart(2,"0");
const libraryView=installLibrary(info);
const originalView=()=>({lens:"64",crop:"plain",draftScale:"64",duo:"24",feature:"k2",place:"turn",night:false,water:true});
let draft=newDraft(),state=recalculate(draft),view=originalView(),mode="flow",current="seeds",savedY=0;
const idx=()=>state.visible.indexOf(current);
function showAnchor(n){
 n.focus({preventScroll:true});
 window.scrollTo({top:0,behavior:"instant"});
}
function preview(){
 const s=panel(current);
 for(const b of all("[data-select]",s))b.setAttribute("aria-pressed",String(view[b.dataset.select]===b.dataset.val));
 for(const n of all("[data-night]",s))n.checked=view.night;
 for(const n of all("[data-ground]",s))n.classList.toggle("ww-on-dark",view.night);
 for(const n of all("[data-quiet]",s))n.className=view.night?"ww-sm":"ww-field__label";
 for(const n of all("[data-old-png]",s))n.hidden=view.night;
 for(const n of all("[data-old-vector]",s))n.hidden=!view.night;
 const cropped=current==="seeds"?view.lens==="avatar":view.crop==="round";
 for(const n of all("[data-raw]",s))n.hidden=cropped;
 for(const n of all("[data-face]",s))n.hidden=!cropped;
 for(const n of all("[data-badge]",s)){
   const {badge,native,id}=n.dataset;
   const code=badge==="lens"?id:view.feature;
   const size=badge==="lens"?(cropped?"64":view.lens):badge==="focus"?view.draftScale:native;
   $("use",n).setAttribute("href","#badge-"+code+"-"+size);
 }
 set(el("scale-note"),view.lens==="avatar"?"圓形頭像原寸，上圖 64 px、下圖 32 px。淡圈只標出裁切範圍。K0 以舊版向量稿試排。":"放大檢視 "+view.lens+" px 稿。點圖圈選，切換尺寸不會改答。");
 for(const n of all("[data-compare]",s))n.hidden=!state.options.first?.includes(n.dataset.compare);
 if(current==="change"){
    const shape=shapes.find(([key])=>key===view.feature);
    set(el("feature-name"),shape[1]+" · "+view.draftScale+" px 稿");
    set(el("feature-desc"),shape[2]);
 }
 if(current==="confusion"){
    const shown=el("reveal").checked;
    for(const n of all("[data-duo]",s))n.innerHTML=info.vectors[n.dataset.duo][["16","24","32"].indexOf(view.duo)];
    for(const n of all("[data-answer-key]",s))n.hidden=!shown;
    comparisons.forEach(([a,b],i)=>{
      const label=$('[data-option="set'+i+'"] strong',s);
      set(label,"對照 "+String.fromCharCode(65+i)+(shown?"　"+words[a]+"／"+words[b]:""));
    });
 }
 if(current==="contexts"){
   for(const block of all("[data-place]",s)){
     block.hidden=block.dataset.place!==view.place;
     if(block.hidden)continue;
     all("[data-inline-art]",block).forEach((n,i)=>{
       const id=["camera","pen","pear"][i];
       const ref=view.water?"water-"+id:"art-"+id+"-b";
       n.innerHTML='<svg role="img" aria-label="'+words[id]+'" class="ww-engraving" viewBox="0 0 960 600"><title>'+words[id]+'</title><use href="#'+ref+'"/></svg>';
     });
   }
   set(el("context-note"),({turn:"內文從攝影師觀察到的痕跡，轉到果農的解釋。",opening:"開頭先讓讀者認出這篇故事的物件。",index:"並排看三張縮圖，留意水平線有沒有壓過物件本身。"})[view.place]);
 }
}
function replyPage(){
 const limit=state.visible.length;
 set(el("real-count"),countText(state)+(state.held.length?"。另有 "+state.held.length+" 則舊備註待確認，目前不列入回覆。":""));
 el("reply").value=summary(state);
 el("select").disabled=el("copy").disabled=!canReply(state);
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
 const forward=idx()===state.visible.length-1?"查看回覆":"下一題";
 set(el("advance"),forward==="下一題"?"下一題":"完成");
 el("advance").hidden=mode!=="flow";
 el("mast").hidden=mode!=="flow"||current!=="seeds";
 el("foot").hidden=mode==="result";
 set(el("view-report"),mode==="collection"?"填答":"圖庫");
 set(el("view-result"),mode==="result"?"填答":"回覆");
 for(const id of ["flow","result","collection"])el(id).hidden=id!==mode;
 for(const q of items){
   const id=q.id,b=panel(id),enabled=state.visible.includes(id);
   b.hidden=id!==current||!enabled;
   for(const option of all("[data-option]",b)){
     const n=$("input",option),valid=enabled&&state.options[id].includes(n.value);
     option.hidden=!valid;n.disabled=!valid;
     n.checked=valid&&state.answers[id].includes(n.value);
     if(id==="seeds"&&codes.includes(n.value))$(".ww-plates__specimen",option).dataset.active=String(n.checked);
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
   const text=answers.length?(id==="seeds"&&chosenKeys(state).length?chosenKeys(state).join("、").toUpperCase():q.many?"已勾選 "+answers.length+" 項":label(id,answers[0])):state.notes[id]?"只留備註":"未勾選";
   set($("[data-status]",b),text);
   set($("[data-next]",b),forward);
 }
 replyPage();preview();
}
function go(page,id=current,shelf=null,restore=false){
 if(!state.visible.includes(id))return;
 if(mode==="flow"&&page!=="flow")savedY=scrollY;
 if(page==="flow"&&id!==current&&id==="change")view.feature=priority(state)||chosenKeys(state)[0]||pick(state,"tab")||"k2";
 if(!codes.includes(view.feature))view.feature="k2";
 mode=page;current=id;
 render(recalculate(draft));
 if(mode==="collection")libraryView(shelf);
 const anchor=mode==="result"?el("result-title"):mode==="collection"?el("lib-title"):el("title-"+id);
 showAnchor(anchor);
 if(restore)window.scrollTo({top:savedY,behavior:"instant"});
}
function move(by){
 const id=state.visible[idx()+by];
 if(id)go("flow",id);
 else if(by>0)go("result");
}
function backToQuestion(){go("flow",current,null,true);}
for(const q of items){
 const id=q.id,s=panel(id);
 for(const input of all("[data-option] input",s)){
   input.onchange=()=>render(updateChoice(draft,state,id,input.value,input.checked),true);
 }
 $("[data-clear]",s).onclick=()=>{
   draft.answers[id]=[];
   if(draft.notes[id]?.bound.length&&draft.notes[id].text.trim())draft.notes[id].held=true;
   render(recalculate(draft),true);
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
 for(const node of all("[data-select]",s))node.onclick=()=>{
   view[node.dataset.select]=node.dataset.val;preview();
 };
 for(const n of all("[data-night]",s))n.onchange=()=>{view.night=n.checked;preview();};
}
el("water").onchange=()=>{view.water=el("water").checked;preview();};
el("reveal").onchange=preview;
for(const n of all("[data-library]"))n.onclick=()=>go("collection",current,n.dataset.library);
for(const n of all("[data-back]"))n.onclick=backToQuestion;
for(const n of all("[data-prev]"))n.onclick=()=>move(-1);
for(const n of all("[data-next]"))n.onclick=()=>move(1);
for(const n of all("[data-results]"))n.onclick=()=>go("result");
el("advance").onclick=()=>move(1);
el("view-result").onclick=()=>mode==="result"?backToQuestion():go("result");
el("view-report").onclick=()=>mode==="collection"?backToQuestion():go("collection");
el("unanswered").onclick=()=>go("flow",state.visible.find(id=>!isAnswered(state,id)));
el("cancel").onclick=()=>{
 const n=el("cancel").closest("details");n.open=false;$("summary",n).focus();
};
el("reset").onclick=()=>{
 draft=newDraft();state=recalculate(draft);view=originalView();savedY=0;
 for(const n of all("details"))n.open=false;
 el("water").checked=true;el("reveal").checked=false;
 go("flow","seeds");
};
function manual(){
 const text=el("reply");
 text.focus();text.select();text.setSelectionRange(0,text.value.length);
 set(el("copied"),"已全選，請長按回覆文字或用裝置的複製功能。");
}
el("select").onclick=manual;
el("copy").onclick=async()=>{
 if(!canReply(state))return;
 try{await navigator.clipboard.writeText(el("reply").value);set(el("copied"),"已複製，請貼回對話。");}
 catch{manual();}
};
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&mode!=="flow"){e.preventDefault();backToQuestion();}});
el("bar").hidden=false;
render(state);
if(document.fonts)document.fonts.ready.then(()=>{
 if(Array.from(document.fonts).some(f=>f.status==="error")){
   el("font-warning").hidden=false;
   set(el("font-warning"),"目前未載入部分英文字型，請用瀏覽器開啟。");
 }
});
