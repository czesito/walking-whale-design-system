// The draft stays in this document. Only the evaluated projection is exposed
// to the progress meter, review screen, report selectors and plain text.
function newDraft(){
  return {answers:Object.create(null),notes:Object.create(null),remarks:Object.create(null)};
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
function recalculate(draft){
  const effective=evaluate(draft.answers);
  const notes=Object.create(null),held=[],written=[];
  for(const id of effective.skipped)if(draft.notes[id]?.text.trim())draft.notes[id].held=true;
  for(const id of effective.visible){
    const record=draft.notes[id];
    if(!record||!record.text.trim())continue;
    if(record.bound.some(v=>!effective.options[id].includes(v)))record.held=true;
    if(record.held){held.push(id);continue;}
    notes[id]=record.text.trim();
    written.push(id);
  }
  const remarks=Object.create(null),parked=[];
  for(const [k,note] of Object.entries(draft.remarks)){
   if(!note.text.trim())continue;
   if(!effective.answers.stock?.includes(k)){note.held=true;continue;}
   if(note.held)parked.push(k);
   else remarks[k]=note.text.trim();
  }
  return {...effective,notes,held,written,remarks,parked};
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
function annotate(draft,state,k,text){
 if(!state.answers.stock?.includes(k)||!catalog.some(r=>r[0]===k))throw Error("Select a visible part first");
 draft.remarks[k]={text,held:false};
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
  const result=["Walking Whale　品牌、主視覺與元件 03",countText(state)];
  let phase=-1;
  for(const id of state.visible){
    const q=byId[id];
    if(!isAnswered(state,id)&&!state.notes[id])continue;
    if(phase!==q.phase){phase=q.phase;result.push("","〔"+phases[phase]+"〕");}
    const answers=state.answers[id].map(k=>label(id,k));
    result.push("",q.name+"　"+(answers.length?answers.join("、"):"只留備註"));
    if(id==="stock")for(const k of state.answers.stock)if(state.remarks[k])result.push("　"+label(id,k)+"　"+state.remarks[k]);
    if(state.notes[id])result.push("備註　"+state.notes[id]);
  }
  return result.join("\n");
}
function changes(oldState,state){
  const messages=[];
  const n=state.visible.filter(id=>oldState.skipped.includes(id)).length;
  const m=oldState.removed.filter(r=>state.options[r.id]?.includes(r.value)).length;
  if(n)messages.push("恢復 "+n+" 題");
  if(m)messages.push("恢復 "+m+" 個選項");
  if(state.held.some(id=>!oldState.held.includes(id))||state.parked.some(k=>!oldState.parked.includes(k)))messages.push("有舊備註待確認");
  return messages.join("　");
}
