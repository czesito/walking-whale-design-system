const one=(s,r=document)=>r.querySelector(s);
const all=(s,r=document)=>Array.from(r.querySelectorAll(s));
const id=k=>document.getElementById(k);
const write=(el,text)=>{if(el.textContent!==text)el.textContent=text;};
const answer=id("questions"),rail=id("rail"),box=id("result"),flow=id("flow"),contents=id("index");
const wrap=one(".ww-guidebook__page",answer),memoField=k=>id("note-"+k),topic=k=>id("q-"+k);
let draft=newDraft(),state=recalculate(draft),at=state.visible[0],preview=false,shortcut=false;
const marks=all("[data-mark]"),remarks=all("[data-remark]");
const marked=k=>!!state.answers.stock?.includes(k);
function paintMarks(){
 const count=catalog.filter(([k])=>marked(k)).length;
 for(const n of all("[data-total]"))write(n,count?"已圈選 "+count+" 處":"尚未圈選修正");
 for(const b of marks){
  const k=b.dataset.mark,yes=marked(k);
  b.setAttribute("aria-pressed",String(yes));
  write(one("span",b),yes?"取消圈選":"圈選修正");
  b.setAttribute("aria-label",(yes?"取消圈選，":"圈選修正，")+label("stock",k));
  write(one("[data-flag]",b.parentElement),yes?(state.parked.includes(k)?"備註待確認":"已列入回覆"):"");
 }
 for(const b of all("[data-target]",contents))one("small",b).hidden=!marked(b.dataset.target);
 for(const n of remarks){
  const k=n.dataset.remark,visible=marked(k),old=state.parked.includes(k);
  n.hidden=!visible;
  const input=one("textarea",n),value=visible?draft.remarks[k]?.text||"":"";
  if(input.value!==value)input.value=value;
  input.readOnly=old;input.disabled=!visible;
  one("[data-parked]",n).hidden=!old;
 }
}
for(const entry of remarks){
 const k=entry.dataset.remark,field=one("textarea",entry);
 const keep=()=>{
   if(!marked(k))return;
   repaint(annotate(draft,state,k,field.value));
 };
 field.oninput=()=>{if(!field.readOnly)keep();};
 one("[data-admit]",entry).onclick=()=>{keep();field.focus();};
 one("[data-erase]",entry).onclick=()=>{delete draft.remarks[k];repaint(recalculate(draft));field.focus();};
}
for(const b of marks)b.onclick=()=>{
 const k=b.dataset.mark,yes=marked(k);
 let now=state;
 if(!now.answers.decision?.some(v=>["focus","edit"].includes(v))){
   shortcut=!now.answers.decision?.length;
   now=updateChoice(draft,now,"decision","edit");
 }
 now=updateChoice(draft,now,"stock",k,!yes);
 if(shortcut&&!now.answers.stock?.length){
   now=clearChoice(draft,"decision");shortcut=false;
 }
 repaint(now,true);
 write(id("changes"),(yes?"已取消":"已圈選")+label("stock",k)+"。"+changesForMarks()+id("revision").textContent);
};
function changesForMarks(){
 return state.answers.decision?.includes("edit")?"目前選擇修正圈選處。":"";
}
const jumpTo=k=>{
 const n=id(k);
 if(!n)return;
 n.focus({preventScroll:true});n.scrollIntoView({block:"start",behavior:"instant"});
};
id("start-reading").onclick=()=>jumpTo("part-name");
id("directory").onclick=()=>{
 contents.showModal();
 const area=one("nav",contents);area.scrollTop=0;
 one("[data-dismiss]",contents).focus({preventScroll:true});
};
for(const b of all("[data-target]",contents))b.onclick=e=>{
 e.preventDefault();
 contents.close();
 requestAnimationFrame(()=>jumpTo("part-"+b.dataset.target));
};
for(const d of [answer,contents]){
 one("[data-dismiss]",d).onclick=()=>d.close();
 d.addEventListener("click",e=>{
  if(e.target!==d)return;
  const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)d.close();
 });
}
for(const b of all("[data-fill]"))b.onclick=()=>{
 if(contents.open)contents.close();
 write(id("revision"),"");
 questionAt("decision");
};
function summaryView(){
 const reviewText=reportText(state);
 const permitted=canReply(state);
 write(id("real-count"),countText(state));
 answer.querySelector("#reply").value=reviewText;
 const pending=state.held.length+state.parked.length;
 write(id("pending"),pending?"有 "+pending+" 則舊備註待確認，暫不列入回覆。":"");
 id("missing").hidden=state.answered.length===state.visible.length;
 id("copy-reply").disabled=id("select-reply").disabled=!permitted;
 write(id("copied"),permitted?"":"可以先選一項，或只寫備註。");
 id("jumps").replaceChildren(...state.visible.map((q,i)=>{
   const b=document.createElement("button");
   b.type="button";b.className="ww-press";b.dataset.jump=q;
   b.textContent=(i+1)+"　"+byId[q].name+"　"+(isAnswered(state,q)?"已答":state.notes[q]?"只留備註":"未答")+((state.held.includes(q)||q==="stock"&&state.parked.length)?"　備註待確認":"");
   b.onclick=()=>questionAt(q);
   return b;
 }));
}
function repaint(value,announce=false){
 const restore=announce?changes(state,value):"";
 state=value;
 if(!state.visible.includes(at))at=state.visible[0];
 for(const n of all("[data-meter-box]")){
   paintQuestionnaireProgress(state,n);
   write(one("[data-real]",n),state.answered.length+" / "+state.visible.length);
 }
 if(announce){
   write(id("changes"),restore);
   write(id("revision"),restore);
 }
 paintMarks();
 for(const q of items){
   const k=q.id,panel=topic(k),applicable=state.visible.includes(k);
   panel.hidden=!applicable||at!==k;
   for(const row of all("[data-option]",panel)){
     const input=one("input",row),on=applicable&&state.options[k].includes(input.value);
     row.parentElement.hidden=input.disabled=!on;
     input.checked=on&&state.answers[k].includes(input.value);
   }
   if(!applicable)continue;
   write(one("[data-rank]",panel),(state.visible.indexOf(k)+1)+" / "+state.visible.length);
   const value=draft.notes[k]?.text||"",held=state.held.includes(k);
   if(memoField(k).value!==value)memoField(k).value=value;
   memoField(k).readOnly=held;
   one("[data-held]",panel).hidden=!held;
   if(held)one("[data-notes]",panel).open=true;
   write(one("[data-note]",panel),held?"舊備註待確認":value.trim()?"查看或修改備註":"備註（選填）");
   one("[data-clear]",panel).disabled=!state.answers[k].length&&!value;
   write(one("[data-outcome]",panel),state.answers[k].length?q.many?"已選 "+state.answers[k].length+" 項":"已選 1 項":state.notes[k]?"只留備註":"未選");
 }
 write(one("span",id("advance")),state.visible.at(-1)===at?"看回覆":"下一題");
 id("prev").disabled=state.visible[0]===at&&!preview;
 write(id("prev"),preview?"回填答":"上一題");
 id("summary").hidden=preview||at===state.visible.at(-1);
 id("advance").hidden=preview;
 id("copy-reply").hidden=!preview;
 flow.hidden=preview;box.hidden=!preview;
 if(preview)summaryView();
}
function questionAt(q,summary=false){
 preview=summary;at=q;
 repaint(recalculate(draft));
 if(!answer.open)answer.showModal();
 wrap.scrollTop=0;
 one("h3",preview?box:topic(at)).focus({preventScroll:true});
}
for(const q of items){
 const k=q.id,n=topic(k);
 n.onchange=e=>{
   const b=e.target;
   if(!b.matches("[data-option] input"))return;
   if(k==="decision")shortcut=false;
   repaint(updateChoice(draft,state,k,b.value,b.checked),true);
   if(b.checked&&b.value==="other"){one("[data-notes]",n).open=true;memoField(k).focus();}
 };
 memoField(k).oninput=e=>{
   if(state.held.includes(k))return;
   setMemo(draft,state,k,e.target.value);repaint(recalculate(draft));
 };
 one("[data-keep]",n).onclick=()=>{setMemo(draft,state,k,memoField(k).value);repaint(recalculate(draft));memoField(k).focus();};
 one("[data-drop]",n).onclick=()=>{delete draft.notes[k];repaint(recalculate(draft));memoField(k).focus();};
 one("[data-clear]",n).onclick=()=>{if(k==="decision")shortcut=false;repaint(clearChoice(draft,k),true);one("h3",n).focus();};
}
id("advance").onclick=()=>{
 const n=state.visible[state.visible.indexOf(at)+1];
 questionAt(n||at,!n);
};
id("prev").onclick=()=>questionAt(preview?at:state.visible[state.visible.indexOf(at)-1]||at);
id("summary").onclick=()=>questionAt(at,true);
id("missing").onclick=()=>questionAt(state.visible.find(k=>!isAnswered(state,k))||at);
id("reset").onclick=()=>{
 draft=newDraft();state=recalculate(draft);shortcut=false;
 write(id("revision"),"");write(id("changes"),"");
 for(const d of all("details",answer))d.open=false;
 id("reply").value="";
 for(const q of items)memoField(q.id).value="";
 questionAt("decision");
};
id("cancel-reset").onclick=()=>{const container=id("reset").closest("details");container.open=false;one("summary",container).focus();};
function manual(){
 const n=id("reply");n.focus();n.select();n.setSelectionRange(0,n.value.length);
 write(id("copied"),"已全選。請用裝置的複製功能。");n.scrollIntoView({block:"center"});
}
id("select-reply").onclick=manual;
id("copy-reply").onclick=async()=>{
 if(!canReply(state))return;
 try{await navigator.clipboard.writeText(id("reply").value);write(id("copied"),"已複製，可以貼回原對話。");id("copied").scrollIntoView({block:"nearest"});}catch{manual();}
};

for(const n of all("[data-app]"))n.hidden=false;
rail.hidden=false;
repaint(state);
function height(){
 const h=Math.ceil(rail.getBoundingClientRect().height);
 if(h)document.body.style.setProperty("--folio-top",h+"px");
}
new ResizeObserver(height).observe(rail);
height();
