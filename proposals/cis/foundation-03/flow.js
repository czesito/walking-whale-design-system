// Preview controls are independent of the two choices. Only effective answers
// are included in the copied record. An unanswered setting is never inferred.
const byId=id=>document.getElementById(id);
const all=(s,root=document)=>[...root.querySelectorAll(s)];
const controls=items.map(q=>{
  const section=byId("q-"+q.id);
  return {...q,section,inputs:all("input",section),memo:byId("memo-"+q.id),
    labels:{...Object.fromEntries(q.options.map(([id,t])=>[id,t])),comment:"文字回覆"}};
});
const catalog=Object.fromEntries(controls.map(q=>[q.id,q]));
const evaluate=createQuestionnaire(controls.map(q=>({
  id:q.id,options:Object.keys(q.labels),after:q.after,skip:q.skip
})));
const field=byId("response"),art=spacingArt(model);
let state=evaluate(), page="flow", current="track";
const view={track:"words",space:"words",scene:"new",version:"mine",tone:"day"};
function configuration(){
  const b=state.answers.track?.[0],g=state.answers.space?.[0];
  return {b:/^B[1-5]$/.test(b)?b:"",g:/^G[1-4]$/.test(g)?g:""};
}
function combination(){
  const {b,g}=configuration();
  return (b||"B3")+(g||"G3");
}
const human=code=>code.slice(0,2)+" × "+code.slice(2);
function selectedCaption(code){
  const {b,g}=configuration();
  const unset=[!b?"B3":"",!g?"G3":""].filter(Boolean);
  return human(code)+(unset.length?"　暫看 "+unset.join("、")+"，未列入回覆。":"　已套用兩項選擇。");
}
function recompute(){
  return evaluate(Object.fromEntries(controls.map(q=>{
    const value=q.inputs.find(input=>input.checked)?.value;
    return [q.id,value|| (q.memo.value.trim()?"comment":null)];
  })));
}
function report(){
  const count=`已答 ${state.answered.length} 題，共 ${state.visible.length} 題`;
  const text=["Walking Whale　基礎識別校樣 03",count,""];
  const {b,g}=configuration();
  const list=byId(page==="proof"?"proof-list":"reply-list");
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
  if(page==="proof")return;
  if(b&&g)text.push("搭配　"+human(b+g)+"（字標放大 8%，尾尖與頭頂齊高）");
  const note=byId("overall").value.trim();
  if(note)text.push("合看備註　"+note);
  const empty=!state.answered.length&&!note;
  byId("answer-count").textContent=count+"。點題目可修改，也可以直接複製。";
  field.value=text.join("\n").trimEnd();
  byId("copy").disabled=byId("select").disabled=empty;
  byId("copied").textContent=empty?"目前沒有回答。請先點選題目。":"複製後貼回原對話即可。";
}
function refresh(announce=false){
  const old=state;
  state=recompute();
  if(!state.visible.includes(current))current=state.visible[0];
  const index=state.visible.indexOf(current);
  for(const q of controls)q.section.hidden=q.id!==current;
  for(const name of ["flow","proof","reply"])byId(name).hidden=name!==page;
  byId("intro").classList.toggle("ww-visually-hidden",page!=="flow");
  byId("count").textContent=state.answered.length+" / "+state.visible.length;
  byId("where").textContent=catalog[current].name+"　"+(index+1)+" / "+state.visible.length;
  byId("prev").disabled=!index;
  byId("next").textContent=index===state.visible.length-1?(state.skipped.length?"核對回覆":"合看搭配"):"下一題";
  byId("clear").disabled=!state.answered.includes(current);
  byId("advance").hidden=page!=="flow";
  byId("advance").title=byId("next").textContent;
  byId("advance").setAttribute("aria-label",byId("next").textContent);
  byId("view-proof").textContent=page==="proof"?"原題":"合看";
  byId("view-reply").textContent=page==="reply"?"原題":"回覆";
  paintQuestionnaireProgress(state);
  if(announce){
    let msg="";
    if(old.visible.length>state.visible.length)msg="已略過兩詞間隔，原選擇與備註不會列入回覆。";
    if(old.visible.length<state.visible.length)msg="已恢復「兩詞間隔」，可回頭確認。";
    byId("notice").textContent=msg;
  }
  if(page!=="flow")report();
}
function pressed(group,value){
  for(const button of all("button[data-"+group+"]")){
    const active=button.dataset[group]===value;
    button.firstElementChild.classList.toggle("ww-waterline__paper",active);
    button.setAttribute("aria-pressed",String(active));
  }
}
function stage(){
  const node=byId("stage"),w=Math.floor(node.getBoundingClientRect().width);
  const prior=view.scene==="old",code=prior?"before":combination();
  if(w>0)node.innerHTML=art.logo(code,w,byId("line").checked);
  byId("caption").textContent=prior?"上輪 B　原字高和原尾勢。這張只作對照。":selectedCaption(code);
}
function drawRows(){
  const section=catalog[current].section, mode=view[current], track=current==="track";
  const {b}=configuration();
  pressed("view",mode);
  const base=track?"固定兩詞間隔 G3。百分比是整行字寬相對於鯨骨的比例。":
    (b?"沿用 "+b:"字距先用 B3 試看")+"，只改 G 與 W 的距離。右側數字以大寫 H 的高度為單位。";
  const detail=track?"放大 W–A、L–K、L–E 三處。":"放大兩個詞交界的四個字母。";
  section.querySelector("[data-basis]").textContent=mode==="close"?detail+base:base;
  for(const node of all("[data-print]",section)){
    const key=node.dataset.print, code=track?key+"G3":(b||"B3")+key;
    const set=model.sets[code],w=Math.floor(node.getBoundingClientRect().width);
    if(w<=0)continue;
    node.innerHTML=mode==="close"?art.close(code,w,current):mode==="logo"?art.logo(code,w):art.words(code,w);
    node.dataset.pair=code;
    section.querySelector('[data-measure="'+key+'"]').textContent=track?set.percent+"%":set.ratio.toFixed(2)+" H";
  }
}
function combined(){
  const node=byId("combined"),w=Math.floor(node.getBoundingClientRect().width);
  if(!w)return;
  const code=view.version==="rec"?"B3G2":view.version==="prior"?"before":combination();
  const ink=code==="before"?1520.52:Math.max(model.stats.width,model.sets[code].width);
  const minimum=byId("minimum").checked;
  const width=minimum?160*model.frame/ink:Math.min(333,Math.floor(w*.77));
  const displayed=Math.round(width*ink/model.frame);
  node.innerHTML=makePlates(specimens,choices,view.tone).together(w,code,width);
  byId("basis").textContent=view.version==="rec"?"建議 B3 × G2　試看不改答案。":view.version==="prior"?"上輪 B　保留原來的字高和尾勢。":selectedCaption(code);
  byId("proof-note").textContent=(minimum?"各版等比例縮放到可見圖文寬 160 px。":"各版維持相同比例，這款圖文寬約 "+displayed+" px。")+
    ({day:"淺底以潮藍標示 people。",night:"反白只用珍珠白。",black:"單黑是螢幕模擬。"})[view.tone];
}
function draw(){
  if(page==="flow"){stage();drawRows();}
  if(page==="proof")combined();
}
function visit(next,id=current,focusQuestion=false){
  page=next;current=id;
  if(page==="proof"){view.version="mine";pressed("version","mine");}
  byId("notice").textContent="";
  refresh();draw();
  const target=byId(page==="flow"?(focusQuestion?"title-"+current:"main"):page+"-title");
  target.focus({preventScroll:true});
  const top=page==="flow"&&focusQuestion?target.getBoundingClientRect().top+window.scrollY-byId("bar").offsetHeight-66:0;
  window.scrollTo({top:Math.max(0,top),behavior:"instant"});
}
for(const q of controls){
  for(const input of q.inputs)input.addEventListener("change",()=>{
    if(["other","retry"].includes(input.value))byId("note-"+q.id).open=true;
    view.scene="new";pressed("scene","new");
    refresh(true);stage();
  });
  q.memo.addEventListener("input",()=>{refresh();stage();});
}
byId("clear").addEventListener("click",()=>{
  const q=catalog[current];
  q.inputs.forEach(el=>el.checked=false);q.memo.value="";
  refresh(true);draw();
  if(!byId("notice").textContent)byId("notice").textContent="已清除本題。";
});
for(const key of ["scene","tone","version","view"]){
  for(const button of all("button[data-"+key+"]"))button.addEventListener("click",()=>{
    const value=button.dataset[key];
    view[key==="view"?current:key]=value;
    pressed(key,value);
    draw();
  });
}
byId("line").addEventListener("change",stage);
byId("minimum").addEventListener("change",combined);
byId("advance").addEventListener("click",()=>byId("next").click());
byId("prev").addEventListener("click",()=>visit("flow",state.visible[state.visible.indexOf(current)-1],true));
byId("next").addEventListener("click",()=>{
  const next=state.visible[state.visible.indexOf(current)+1];
  if(next)visit("flow",next,true);
  else visit(state.skipped.length?"reply":"proof");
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
