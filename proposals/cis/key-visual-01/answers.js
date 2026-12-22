// The draft stays in this document. Only the evaluated projection is exposed
// to the progress meter, review screen, report selectors and plain text.
function newDraft(){
  return {answers:Object.create(null),notes:Object.create(null),context:{},saved:new Map()};
}
const listOf=(draft,id)=>draft.answers[id]||[];
function filled(q,prev,k,on){
  if(!q.rows.some(r=>r[0]===k))throw Error("Unknown option "+q.id+" "+k);
  if(!on)return prev.filter(v=>v!==k);
  const exclusive=q.exclusive||[];
  if(!q.many||exclusive.includes(k))return [k];
  return q.rows.map(r=>r[0]).filter(v=>!exclusive.includes(v)&&(v===k||prev.includes(v)));
}
function setMemo(draft,state,id,text){
  if(!state.visible.includes(id))return;
  draft.notes[id]={text,bound:state.answers[id].slice(),held:false};
}
// Keep separate drafts for compositions that actually changed. Only
// transfer the current context back to the question engine.
function recalculate(draft){
  let effective=evaluate(draft.answers);
  for(const id of ["crop","trace"]){
    const still=onPaper(effective)||pick(effective,"print")||"open";
    const key=id==="crop"?still:[inMotion(effective)||shortlist(effective).join("")||pick(effective,"play")||"open",still,pick(effective,"crop")||"open"].join("/");
    if(draft.context[id]===key)continue;
    if(draft.context[id])draft.saved.set(id+"/"+draft.context[id],[draft.answers[id]||[],draft.notes[id]]);
    [draft.answers[id],draft.notes[id]]=draft.saved.get(id+"/"+key)||[[],null];
    draft.context[id]=key;
    effective=evaluate(draft.answers);
  }
  const notes=Object.create(null),held=[],written=[];
  for(const id of effective.visible){
    const record=draft.notes[id];
    if(!record||!record.text.trim())continue;
    if(record.bound.some(v=>!effective.options[id].includes(v)))record.held=true;
    if(record.held){held.push(id);continue;}
    notes[id]=record.text.trim();
    written.push(id);
  }
  return {...effective,notes,held,written,context:{...draft.context}};
}
function updateChoice(draft,state,id,key,checked=true){
  if(!state.options[id]?.includes(key))throw Error("Inactive option");
  draft.answers[id]=filled(byId[id],listOf(draft,id),key,checked);
  const record=draft.notes[id];
  if(record&&!record.held&&record.text.trim()){
    if(record.bound.some(v=>!draft.answers[id].includes(v)))record.held=true;
    else if(!record.bound.length)record.bound=draft.answers[id].filter(v=>state.options[id].includes(v));
  }
  return recalculate(draft);
}
function clearChoice(draft,id){
  draft.answers[id]=[];
  const record=draft.notes[id];
  if(record?.bound.length&&record.text.trim())record.held=true;
  return recalculate(draft);
}
function countText(state){
  return "已答 "+state.answered.length+" 題，共 "+state.visible.length+" 題";
}
const isAnswered=(s,id)=>s.answered.includes(id);
const canReply=s=>s.answered.length+s.written.length>0;
function summary(state){
  const result=["Walking Whale　主視覺 01　玩與讀",countText(state)];
  for(const id of state.visible){
    const q=byId[id];
    if(!isAnswered(state,id)&&!state.notes[id])continue;
    const answers=state.answers[id].map(k=>label(id,k));
    result.push("",q.name+"　"+(answers.length?answers.join("、"):"只留備註"));
    if(state.notes[id])result.push("備註　"+state.notes[id]);
  }
  return result.join("\n");
}
function changes(oldState,state){
  const messages=[];
  const n=state.visible.filter(id=>oldState.skipped.includes(id)).length;
  const m=oldState.removed.filter(r=>state.options[r.id]?.includes(r.value)).length;
  for(const id of ["crop","trace"]){
    if(oldState.context[id]===state.context[id]||!state.visible.includes(id))continue;
    if(state.answered.includes(id)||state.notes[id])messages.push("已恢復「"+byId[id].name+"」的回覆");
    else if(oldState.answered.includes(id)||oldState.notes[id])messages.push("換稿後可重看「"+byId[id].name+"」");
  }
  if(n)messages.push("恢復 "+n+" 題");
  if(m)messages.push("恢復 "+m+" 個選項");
  if(state.held.some(id=>!oldState.held.includes(id)))messages.push("有舊備註待確認");
  return messages.join("　");
}
