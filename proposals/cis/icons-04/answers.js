// The draft stays in this document. Only the evaluated projection is exposed
// to the progress meter, review screen, report selectors and plain text.
function newDraft(){
  return {answers:Object.create(null),notes:Object.create(null),context:"",saved:new Map()};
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
  // Store a separate review for each combination. An affirmative decision
  // is intentionally not revived when the reader switches away and back.
  let effective=evaluate(draft.answers);
  const key=basis(effective);
  if(key!==draft.context){
    if(draft.context){
      const proof=draft.answers.proof||[],memo=draft.notes.proof;
      if(proof.includes("approve")&&memo)memo.held=true;
      draft.saved.set(draft.context,[
        proof.includes("approve")?[]:proof,memo,draft.answers.focus||[],draft.notes.focus
      ]);
    }
    [draft.answers.proof,draft.notes.proof,draft.answers.focus,draft.notes.focus]=draft.saved.get(key)||[[],null,[],null];
    draft.context=key;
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
  return {...effective,notes,held,written,context:key};
}
function updateChoice(draft,state,id,key,checked=true){
  if(!state.options[id]?.includes(key)||(id==="proof"&&key==="approve"&&!proofOf(state)))throw Error("Inactive option");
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
  const result=["Walking Whale　踏地定稿校樣 04",countText(state)];
  const key=proofOf(state);
  if(key)result.push("校樣組合　"+print(key));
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
  if(oldState.context!==state.context){
    if(pick(oldState,"proof")==="approve")messages.push("已取消先前的定稿選擇");
    else if(state.answered.includes("proof")||state.notes.proof||state.answered.includes("focus"))messages.push("已恢復這款的意見");
    else if(oldState.answered.includes("proof")||oldState.notes.proof)messages.push("換款後請再看合樣");
  }
  if(n)messages.push("恢復 "+n+" 題");
  if(m)messages.push("恢復 "+m+" 個選項");
  if(state.held.some(id=>!oldState.held.includes(id)))messages.push("有舊備註待確認");
  return messages.join("　");
}
