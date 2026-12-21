const byId=id=>document.getElementById(id);
const all=(s,root=document)=>[...root.querySelectorAll(s)];
const controls=items.map(q=>{
  const section=byId("q-"+q.id);
  return {...q,section,inputs:all("input",section),memo:byId("memo-"+q.id),
    cache:section.querySelector("[data-cache]"),drafts:[],
    labels:{...Object.fromEntries(q.options.map(([id,t])=>[id,t])),comment:"文字回覆"}};
});
const catalog=Object.fromEntries(controls.map(q=>[q.id,q]));
const evaluate=createQuestionnaire(controls.map(q=>({
  id:q.id,options:Object.keys(q.labels),after:q.after,skip:q.skip,omit:q.omit
})));
let state=evaluate(), page="flow", current="direction";
const view={view:"pair",version:"A",tone:"day"};
const checked=q=>q.inputs.find(el=>el.checked)?.value;
const field=byId("response");
function recompute(){
  const raw=Object.fromEntries(controls.map(q=>[q.id,[checked(q)]]));
  const initial=evaluate(raw);
  for(const q of controls){
    if(!initial.visible.includes(q.id))continue;
    const choice=checked(q),options=initial.options[q.id];
    if(choice && !options.includes(choice) && q.memo.dataset.link===choice && q.memo.value.trim()){
      q.drafts.push(q.memo.value.trim());
      q.memo.value="";q.memo.dataset.link="";
    }
    if(!initial.answers[q.id].length && q.memo.value.trim())raw[q.id]=["comment"];
    q.cache.hidden=!q.drafts.length;
    q.cache.querySelector("textarea").value=q.drafts.join("\n");
    for(const f of q.inputs){
      f.disabled=!options.includes(f.value);
      f.closest("label").hidden=f.disabled;
    }
  }
  return evaluate(raw);
}
function report(){
  const count=`已答 ${state.answered.length} 題，共 ${state.visible.length} 題`;
  const text=["Walking Whale　基礎識別校樣 02",count,""];
  const list=byId("reply-list");
  list.replaceChildren();
  for(const id of state.visible){
    const q=catalog[id],v=state.answers[id][0];
    const title=q.name+"　"+(q.labels[v]||"未答");
    const button=document.createElement("button");
    button.type="button";button.className="ww-btn ww-btn--secondary";
    button.dataset.jump=id;button.textContent=title;
    button.addEventListener("click",()=>visit("flow",id,true));
    list.append(button);
    if(!v)continue;
    text.push(title);
    if(q.memo.value.trim())text.push("備註　"+q.memo.value.trim());
  }
  const note=byId("overall").value.trim();
  if(note)text.push("合看備註　"+note);
  const empty=!state.answered.length&&!note;
  byId("answer-count").textContent=count+"。可點選題目修改，或直接複製。";
  field.value=text.join("\n").trimEnd();
  byId("copy").disabled=byId("select").disabled=empty;
  byId("copied").textContent=empty?"目前沒有回答。請先點選題目。":"複製後貼回原對話即可。";
}
function refresh(announce=false) {
  const old=state;
  state=recompute();
  if(!state.visible.includes(current))current=state.visible[0];
  const index=state.visible.indexOf(current);
  for(const q of controls)q.section.hidden=q.id!==current;
  for(const name of ["flow","proof","reply"])byId(name).hidden=name!==page;
  byId("intro").classList.toggle("ww-visually-hidden",page!=="flow");
  byId("count").textContent=state.answered.length+" / "+state.visible.length;
  byId("where").textContent="字標　"+(index+1)+" / "+state.visible.length;
  byId("prev").disabled=!index;
  byId("next").textContent=index===state.visible.length-1?"核對回覆":"下一題";
  byId("clear").disabled=!state.answered.includes(current)&&!catalog[current].drafts.length;
  byId("advance").hidden=page!=="flow";
  byId("view-proof").textContent=page==="proof"?"原題":"合看";
  byId("view-reply").textContent=page==="reply"?"原題":"回覆";
  paintQuestionnaireProgress(state);
  if(announce){
    const notices=[];
    if(old.visible.length>state.visible.length)notices.push("選擇保留定稿，已略過修整方向。");
    if(old.visible.length<state.visible.length)notices.push("已恢復「再校一處」。");
    const revived=old.removed.filter(x=>state.options[x.id]?.includes(x.value)).length;
    if(revived)notices.push("已恢復 "+revived+" 個選項。");
    if(state.visible.includes("focus")&&catalog.focus.drafts.length)
      notices.push("先前的備註等您確認後再加入回覆。");
    byId("notice").textContent=notices.join("");
  }
  if(page==="reply")report();
}
function draw(){
  if(page==="reply")return;
  const target=byId(page==="flow"?"compare":"combined");
  const w=Math.floor(target.getBoundingClientRect().width);
  if(w<204)return;
  const p=makePlates(specimens,choice,page==="proof"?view.tone:"day");
  if(page==="flow"){
    const detail=view.view==="detail", small=view.view==="small";
    const compare=detail?null:p.pair(w,small);
    target.innerHTML=detail?p.enlarged(w):compare.art;
    byId("detail-note").textContent=detail?"看 W 中間的交叉、A 的尖頂和 E 的字腳。兩條細線標出大寫 H 的頂線和基線。":
      small?"兩款都縮至螢幕最小寬 160 px。先看兩個 W 是否清楚，再看整排字的疏密。":
      "標誌同寬 "+compare.width+" px。細線以下是同一句 Marcellus 標題。";
  }else{
    const width=byId("minimum").checked||w<280?160:220;
    target.innerHTML=p.together(w,view.version,width);
    byId("caption").textContent=(view.version==="A"?"A 定稿":"B 試排")+"　寬 "+width+" px，四邊至少 "+p.gap(width)+" px。"+
      ({day:"珍珠白底，只有 people 在標題中換色。",night:"反白只用珍珠白，先看明暗層次。",black:"單黑是螢幕模擬，尚未實印。"})[view.tone];
  }
}
function jump(){
  const title=byId("title-"+current);
  title.focus({preventScroll:true});
  window.scrollTo({top:Math.max(0,title.getBoundingClientRect().top+window.scrollY-byId("bar").offsetHeight-58),behavior:"instant"});
}
function visit(next,id=current,focusQuestion=false){
  page=next;current=id;
  byId("notice").textContent="";
  refresh();draw();
  if(next==="flow"&&focusQuestion)jump();
  else{
    byId(next==="flow"?"main":next+"-title").focus({preventScroll:true});
    window.scrollTo({top:0,behavior:"instant"});
  }
}
for(const q of controls){
  for(const input of q.inputs)input.addEventListener("change",()=>{
    q.memo.dataset.link=input.value;
    if(input.value==="other")byId("note-"+q.id).open=true;
    refresh(true);
  });
  q.memo.addEventListener("input",()=>{
    const key=checked(q);
    q.memo.dataset.link=state.options[q.id]?.includes(key)?key:"";
    refresh();
  });
  q.cache.querySelector("[data-restore]").addEventListener("click",()=>{
    q.memo.value=[q.memo.value,...q.drafts].filter(Boolean).join("\n");
    q.drafts=[];byId("note-"+q.id).open=true;
    q.memo.dispatchEvent(new Event("input"));q.memo.focus();
  });
  q.cache.querySelector("[data-drop]").addEventListener("click",()=>{q.drafts=[];refresh();});
}
byId("clear").addEventListener("click",()=>{
  const q=catalog[current];
  q.memo.value="";q.memo.dataset.link="";q.drafts=[];
  q.inputs.forEach(el=>el.checked=false);refresh(true);
  if(!byId("notice").textContent)byId("notice").textContent="已清除本題。";
});
for(const name of Object.keys(view)){
  const buttons=all("[data-"+name+"]");
  for(const button of buttons)button.addEventListener("click",()=>{
    view[name]=button.dataset[name];
    for(const item of buttons){
      // On touch devices hover can persist after a tap on a selected chip.
      item.firstElementChild.classList.toggle("ww-waterline__paper",item===button);
      item.setAttribute("aria-pressed",String(item===button));
    }
    draw();
  });
}
byId("minimum").addEventListener("change",draw);
byId("advance").title="跳到本題";
byId("advance").setAttribute("aria-label","跳到本題");
byId("advance").addEventListener("click",jump);
byId("prev").addEventListener("click",()=>visit("flow",state.visible[state.visible.indexOf(current)-1],true));
byId("next").addEventListener("click",()=>{
  const next=state.visible[state.visible.indexOf(current)+1];
  if(next)visit("flow",next,true);else visit("reply");
});
byId("view-proof").addEventListener("click",()=>visit(page==="proof"?"flow":"proof"));
byId("open-proof").addEventListener("click",()=>visit("proof"));
byId("view-reply").addEventListener("click",()=>visit(page==="reply"?"flow":"reply"));
byId("finish").addEventListener("click",()=>visit("reply"));
all("[data-resume]").forEach(b=>b.addEventListener("click",()=>visit("flow",current,true)));
function selectText(){
  field.focus();field.select();field.setSelectionRange(0,field.value.length);
}
byId("select").addEventListener("click",()=>{
  selectText();byId("copied").textContent="已全選，請使用裝置的複製功能。";
});
byId("copy").addEventListener("click",async()=>{
  let done=false;
  try{await navigator.clipboard.writeText(field.value);done=true;}
  catch{selectText();try{done=document.execCommand("copy");}catch{}}
  byId("copied").textContent=done?"已複製，請貼回對話。":"文字已全選，請長按後選複製。";
});
window.addEventListener("resize",()=>requestAnimationFrame(draw));
all("[data-js]").forEach(el=>el.hidden=false);
refresh();draw();
