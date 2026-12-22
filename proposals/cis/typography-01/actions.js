// Nothing is sent automatically. The clipboard only receives effective answers.
const field=el("response");
function record(){
  const {cfg,actual}=selection();
  let group=-1;
  const lines=["Walking Whale　英文排印校樣 01",counts()];
  for(const id of state.answered){
    const q=byQuestion[id];
    if(q.group!==group){group=q.group;lines.push("","〔"+sections[group]+"〕");}
    const v=effective(id);
    let selected=labels(q);
    if(artistic(q,v)){
      const opt=q.options.find(o=>o.id===v);
      // Relative settings must not turn a provisional parent into a decision.
      const relative={
        display:["scale",({same:"與篇名共用 H1 規格",opening:"較篇名多 8 / 16 px",monument:"較篇名多 14 / 26 px"})[v]],
        lead:["body",({plain:"沿用正文",step:"正文加 2 px",large:"正文加 4 px"})[v]],
        minor:["body",v==="block"?"Libre Baskerville 600，正文加 1 px":opt.detail],
        measure:["body",resolveType(cfg,false).measure+" ch"],
        paragraph:["body",({little:"段距 0.6 em",space:"段距 1.0 em",indent:"次段首行縮排 1.25 em，段距 0"})[v]],
        captionLine:["caption",ratio(resolveType(cfg,false).caption.line)],
        index:["caption",opt.detail],quote:["body",v==="book"?"Libre Baskerville，正文加 5 / 8 px":v==="inscribed"?"Marcellus，窄 27 ／ 寬 36 px":"沿用正文"],
        leadLine:["lead",ratio(resolveType(cfg,false).lead.line)],
        quoteLine:["quote","依引句字體套用所選的行距級別"]
      }[id];
      let desc=detail(q,cfg,false);
      if(relative&&!actual[relative[0]])desc=relative[1];
      if(id==="leadLine"&&!actual.body)desc=ratio(resolveType(cfg,false).lead.line);
      if(id==="measure"&&!actual.bodyTrack)desc=resolveType(cfg,false).measure+" ch";
      if(desc)selected+="（"+desc+"）";
    }
    lines.push(keyFor(q)+"　"+q.name+"　"+selected);
    const note=controls[id].memo.value.trim();
    if(note)lines.push("備註　"+note);
  }
  const tail=el("overall").value.trim();
  if(tail)lines.push("","合看備註　"+tail);
  return lines.join("\n");
}
function report(){
  const empty=!state.answered.length&&!el("overall").value.trim();
  setName("answer-count",counts()+"。未答項目可稍後再填。");
  field.value=record();
  el("copy").disabled=el("manual").disabled=empty;
  setName("copied",empty?"尚無回覆。請點目錄中的題名開始。":"只複製您選下的答案和備註。請貼回原對話。");
  el("unfinished").hidden=state.visible.length===state.answered.length;
  el("undo-area").hidden=!undo;
  const open=all("details[open]",el("index")).map(d=>d.dataset.group);
  const groups=el("index");groups.replaceChildren();
  const preview=selection().cfg;
  for(const [i,name] of sections.entries()){
    const qs=visibleQuestions().filter(q=>q.group===i);
    if(!qs.length)continue;
    const left=qs.filter(q=>!effective(q.id));
    const panel=document.createElement("details");
    panel.dataset.group=String(i);
    const summary=document.createElement("summary");
    summary.className="ww-ui";
    summary.textContent=pad(i+1)+"　"+name+"　"+(qs.length-left.length)+" / "+qs.length;
    const box=document.createElement("div");
    box.className="ww-stack ww-stack--xs";
    for(const q of qs){
      const btn=jumpButton(q,labels(q));
      box.append(btn);
      if(!effective(q.id)){
        const tip=document.createElement("span");
        tip.className="ww-field__hint";
        tip.textContent="建議　"+shortSpec(q,preview);
        box.append(tip);
      }
    }
    if(left.length){
      const accept=button("只套用本組 "+left.length+" 題未答建議",()=>adopt(i));
      accept.dataset.adopt=String(i);box.append(accept);
    }
    panel.append(summary,box);
    panel.open=open.length?open.includes(String(i)):byQuestion[current].group===i;
    groups.append(panel);
  }
}
function adopt(group){
  const changed=[];
  for(const q of items.filter(q=>q.group===group)){
    if(!state.visible.includes(q.id)||effective(q.id))continue;
    const c=controls[q.id];
    changed.push([q.id,rawChoice(c),c.bound]);
    const value=recommend(q,state);
    c.inputs.forEach(i=>i.checked=i.value===value);
    c.bound=value;
    state=evaluate();
  }
  if(!changed.length)return;
  undo=changed;
  refresh();
  setName("batch-notice","已套用「"+sections[group]+"」的 "+changed.length+" 個建議。沒有覆蓋其他回答。");
  focusAt(el("undo"));
}
el("undo").addEventListener("click",()=>{
  if(!undo)return;
  for(const [id,choice,bound] of undo){
    const c=controls[id];c.inputs.forEach(i=>i.checked=i.value===choice);c.bound=bound;
  }
  undo=null;refresh();setName("batch-notice","已復原上一次整組套用。");focusAt(el("index-title"));
});
function focusAt(target){
  target.focus({preventScroll:true});
  const top=Math.max(0,target.getBoundingClientRect().top+window.scrollY-el("bar").offsetHeight-16);
  window.scrollTo({top,behavior:"instant"});
}
function visit(where,id=current,index=false){
  page=where;
  if(state.visible.includes(id))current=id;
  setName("notice","");setName("batch-notice","");
  view.compare="";
  if(page==="proof"){view.version="choice";chips("version",view.version);}
  if(page==="flow")el("guidance").open=false;
  refresh();
  if(index){focusAt(el("index-title"));return;}
  el(page==="flow"?"qtitle":page+"-title").focus({preventScroll:true});
  window.scrollTo({top:0,behavior:"instant"});
}
for(const c of Object.values(controls)){
  for(const input of c.inputs)input.addEventListener("change",()=>{
    undo=null;
    c.bound=input.value;
    if(input.value==="other")el("note-"+c.q.id).open=true;
    if(artistic(c.q,input.value))view.compare=input.value;
    refresh(true);
  });
  c.memo.addEventListener("input",()=>{
    undo=null;
    const v=rawChoice(c);c.bound=state.options[c.q.id]?.includes(v)?v:"";
    refresh(false,false);
  });
  c.cache.querySelector("[data-restore]").addEventListener("click",()=>{
    c.memo.value=[c.memo.value,...c.scraps].filter(Boolean).join("\n");
    c.scraps=[];el("note-"+c.q.id).open=true;
    c.memo.dispatchEvent(new Event("input"));c.memo.focus();
    setName("notice","已確認並加入舊備註。");
  });
  c.cache.querySelector("[data-drop]").addEventListener("click",()=>{
    c.scraps=[];refresh();setName("notice","已捨棄舊備註。");
  });
}
el("clear").addEventListener("click",()=>{
  undo=null;
  const c=controls[current];
  for(const input of c.inputs)input.checked=false;
  c.bound="";c.memo.value="";
  view.compare="";refresh(true);
  if(!el("notice").textContent)setName("notice","已清除本題。");
});
el("accept-one").addEventListener("click",()=>applyAnswer(current,recommend(byQuestion[current],state)));
el("take").addEventListener("click",()=>applyAnswer(current,view.compare));
el("lens").addEventListener("change",()=>{view.compare="";drawQuestion();});
for(const key of ["width","proofwidth","version"]){
  for(const btn of all("button[data-"+key+"]"))btn.addEventListener("click",()=>{
    view[key]=btn.dataset[key];
    if(key==="width"){view.proofwidth=view.width;chips("proofwidth",view.width);}
    chips(key,view[key]);draw();
  });
}
for(const zone of ["q","p"]){
  el(zone+"-actual").addEventListener("change",draw);
  el(zone+"-position").addEventListener("input",()=>requestAnimationFrame(draw));
}
el("night").addEventListener("change",drawProof);
el("view-proof").addEventListener("click",()=>visit(page==="proof"?"flow":"proof"));
el("view-reply").addEventListener("click",()=>visit(page==="reply"?"flow":"reply"));
el("jump-menu").addEventListener("click",()=>visit("reply",current,true));
el("proof-index").addEventListener("click",()=>visit("reply",current,true));
el("open-spec").addEventListener("click",()=>focusAt(el("spec-title")));
el("back-proof").addEventListener("click",()=>focusAt(el("proof-title")));
el("prev").addEventListener("click",()=>visit("flow",state.visible[state.visible.indexOf(current)-1]));
el("next").addEventListener("click",()=>{
  const next=state.visible[state.visible.indexOf(current)+1];
  if(next){el("q-position").value=0;visit("flow",next);}
  else visit("proof");
});
el("advance").addEventListener("click",()=>el("next").click());
el("finish").addEventListener("click",()=>visit("reply"));
el("review-all").addEventListener("click",()=>visit("proof"));
el("unfinished").addEventListener("click",()=>{
  const id=state.visible.find(k=>!effective(k));
  if(id)visit("flow",id);
});
for(const b of all("[data-resume]"))b.addEventListener("click",()=>visit("flow"));
function selectText(){field.focus();field.select();field.setSelectionRange(0,field.value.length);}
el("manual").addEventListener("click",()=>{selectText();setName("copied","已全選。請使用裝置的複製功能。");});
el("copy").addEventListener("click",async()=>{
  let ok=false;
  try{await navigator.clipboard.writeText(field.value);ok=true;}
  catch{selectText();try{ok=document.execCommand("copy");}catch{}}
  setName("copied",ok?"已複製，請貼回對話。":"瀏覽器未允許自動複製。文字已全選，請長按後選複製。");
});
// Save only on an explicit request. Only effective choices and notes are saved.
const storageKey="WalkingWhale.owner.en.typography.01.v1";
const storageFail=()=>setName("storage-info","無法使用本機暫存。請到「回覆」先複製目前答案。");
function savedReply(){
  const entries={};
  for(const id of state.answered)entries[id]={value:effective(id),text:controls[id].memo.value};
  return {id:storageKey,current,entries,overall:el("overall").value};
}
el("save").addEventListener("click",()=>{
  try{
    const snapshot=JSON.stringify(savedReply());
    if(localStorage.getItem(storageKey)&&!confirm("要用現在的有效回答取代上次暫存嗎？"))return;
    localStorage.setItem(storageKey,snapshot);
    if(localStorage.getItem(storageKey)!==snapshot)throw Error();
    setName("storage-info","已暫存有效回答。下次開啟同一檔案可按「讀取暫存」。");
  }catch{storageFail();}
});
el("erase").addEventListener("click",()=>{
  try{
    if(!localStorage.getItem(storageKey)){setName("storage-info","沒有暫存。");return;}
    if(!confirm("確定刪除這份問卷的本機暫存嗎？目前畫面上的答案會保留。"))return;
    localStorage.removeItem(storageKey);setName("storage-info","已刪除這份問卷的暫存。");
  }catch{storageFail();}
});
el("load").addEventListener("click",()=>{
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey)||"null");
    if(!saved||saved.id!==storageKey){setName("storage-info","沒有這個版本的暫存。");return;}
    if(!saved.entries||typeof saved.overall!=="string")throw Error();
    for(const [id,entry] of Object.entries(saved.entries)){
      const q=items.find(q=>q.id===id);
      if(!q||!specs.find(v=>v.id===id).options.includes(entry.value)||typeof entry.text!=="string")throw Error();
    }
    if((state.answered.length||el("overall").value||Object.values(controls).some(c=>c.scraps.length||rawChoice(c)||c.memo.value))
      &&!confirm("要以已暫存的進度取代目前畫面的答案嗎？"))return;
    for(const c of Object.values(controls)){
      const entry=saved.entries[c.q.id];
      c.inputs.forEach(i=>i.checked=i.value===entry?.value);
      c.scraps=[];c.bound=entry?.value||"";c.memo.value=entry?.text||"";
      el("note-"+c.q.id).open=!!c.memo.value;
    }
    el("overall").value=saved.overall;undo=null;state=evaluate();
    visit("flow",saved.current);setName("notice","已讀取暫存。"+counts()+"。");
  }catch{storageFail();}
});
let frame=0;
window.addEventListener("resize",()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);});
all("[data-js]").forEach(n=>n.hidden=false);
refresh();
window.typeFaces.then(failed=>{
  const names=[...new Set(failed.filter(Boolean))];
  if(!names.length)view.mode="native";
  setName("font-info",names.length?"此裝置限制字型載入。校樣改用同款字體的向量外框。":"英文字型已內嵌，可離線使用。未按暫存前不會保留答案。");
  draw();
});
