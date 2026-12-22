const el=id=>document.getElementById(id);
const all=(s,root=document)=>[...root.querySelectorAll(s)];
const qid=(id,n)=>el(id+"-"+n);
const pad=n=>String(n).padStart(2,"0");
const keyFor=q=>pad(items.indexOf(q)+1);
const evaluator=createQuestionnaire(specs);
const defaults=makeChoices(evaluator).cfg;
const controls=Object.fromEntries(items.map(q=>{
  const section=el("q-"+q.id);
  return [q.id,{q,section,memo:el("memo-"+q.id),inputs:all('input[type="radio"]',section),
    cache:section.querySelector("[data-cache]"),scraps:[],bound:""}];
}));
const view={width:"narrow",proofwidth:"narrow",version:"choice",compare:"",mode:"paths"};
let state=evaluator(),current=items[0].id,page="flow",undo=null;
const rawChoice=c=>c.inputs.find(i=>i.checked)?.value||"";
const rawAnswers=()=>Object.fromEntries(items.map(({id})=>[id,rawChoice(controls[id])]));
const visibleQuestions=()=>state.visible.map(id=>byQuestion[id]);
const effective=id=>state.answers[id]?.[0];
const counts=()=>`已答 ${state.answered.length} 題，共 ${state.visible.length} 題`;
const selection=()=>makeChoices(evaluator,state.answers);
const setName=(id,value)=>{el(id).textContent=value;};
function evaluate(){
  const raw=rawAnswers(),candidate=evaluator(raw);
  // Quarantine a note when the particular letter it described is no longer
  // available. Never discard or export a hidden choice or restore its text silently.
  for(const id of candidate.visible){
    const c=controls[id], allowed=candidate.options[id];
    if(raw[id]&&!allowed.includes(raw[id])&&c.bound===raw[id]&&c.memo.value.trim()){
      c.scraps.push(c.memo.value.trim());c.memo.value="";c.bound="";
    }
    if(c.memo.value.trim()&&!candidate.answers[id].length)raw[id]="note";
    for(const input of c.inputs){
      input.disabled=!allowed.includes(input.value);
      const label=input.closest("[data-item]");
      label.hidden=input.disabled;
      label.querySelector(".ww-divider")?.classList.toggle("ww-divider--strong",input.checked);
    }
    c.cache.hidden=!c.scraps.length;
    if(c.scraps.length)c.cache.querySelector("textarea").value=c.scraps.join("\n");
  }
  return evaluator(raw);
}
function labels(q,s=state){
  const id=q.id;
  const answer=s.answers[id]?.[0];
  const opt=q.options.find(o=>o.id===answer);
  return opt?opt.code+"　"+opt.title:labelFor(q,answer);
}
function message(old){
  const hints=[];
  const lost=old.visible.filter(k=>!state.visible.includes(k));
  const found=state.visible.filter(k=>!old.visible.includes(k));
  if(lost.length)hints.push("已略過「"+lost.map(id=>byQuestion[id].name).join("、")+"」。");
  if(found.length)hints.push("已恢復「"+found.map(id=>byQuestion[id].name).join("、")+"」。");
  const revived=old.removed.filter(r=>state.options[r.id]?.includes(r.value));
  if(revived.length)hints.push("已恢復 "+revived.length+" 個選項。");
  const newly=state.removed.filter(r=>old.options[r.id]?.includes(r.value));
  if(newly.length)hints.push(newly[0].id==="index"?"圖說已是 13 px，編號不再往下縮。":"只有編號，已收起分類專用字距。");
  const pending=state.visible.filter(k=>controls[k].scraps.length);
  if(pending.length)hints.push("「"+pending.map(id=>byQuestion[id].name).join("、")+"」有舊備註待確認。");
  return hints.join("");
}
function refresh(announce=false,paint=true){
  const old=state;
  state=evaluate();
  if(!state.visible.includes(current))current=state.visible[0];
  const idx=state.visible.indexOf(current);
  const q=byQuestion[current],ctrl=controls[current];
  for(const c of Object.values(controls))c.section.hidden=c.q.id!==current;
  for(const name of ["flow","proof","reply"])el(name).hidden=page!==name;
  el("mast").classList.toggle("ww-visually-hidden",page!=="flow"||idx>0);
  setName("count",state.answered.length+" / "+state.visible.length);
  paintQuestionnaireProgress(state);
  setName("view-proof",page==="proof"?"原題":"合看");
  setName("view-reply",page==="reply"?"原題":"回覆");
  el("advance").hidden=page!=="flow";
  setName("where",sections[q.group]+"　題號 "+keyFor(q));
  setName("qtitle",q.title);setName("lead",q.lead);
  el("clear").disabled=!state.answered.includes(current)&&!rawChoice(ctrl);
  el("prev").disabled=!idx;
  const next=idx+1<state.visible.length?items.find(x=>x.id===state.visible[idx+1]):null;
  const nextTitle=next?(next.group===q.group?"下一題":"下一組"):"合看排印";
  setName("next",nextTitle);
  el("advance").title=nextTitle;el("advance").setAttribute("aria-label",nextTitle);
  setName("hint",next?"接著看「"+next.name+"」。可略過，稍後從目錄返回。":"看完合樣後，到「回覆」複製文字。");
  if(announce)setName("notice",message(old));
  if(page==="reply")report();
  if(paint)draw();
}
function toggleButton(btn,active){
  btn.setAttribute("aria-pressed",String(active));
  const label=btn.querySelector("span");
  if(label)label.className=active?"ww-waterline__paper":"ww-waterline__abyss";
}
function chips(prop,sel){
  for(const button of all("button[data-"+prop+"]"))toggleButton(button,button.dataset[prop]===sel);
}
function button(text,fn,style="secondary"){
  const b=document.createElement("button");
  b.type="button";b.className="ww-btn ww-btn--"+style;b.textContent=text;
  b.addEventListener("click",fn);
  return b;
}
const widthOf=node=>Math.max(200,Math.floor(node.getBoundingClientRect().width));
function showPlate(host,plate,zone,padHeight=0){
  host.innerHTML=plate.svg;
  const svg=host.firstElementChild;
  const w=widthOf(host), sw=plate.w, sh=padHeight||plate.h;
  const actual=w<sw&&el(zone+"-actual").checked;
  let x=0,vw=sw;
  if(actual){
    vw=w;x=(sw-w)*Number(el(zone+"-position").value)/100;
  }else if(w>sw){x=(sw-w)/2;vw=w;}
  svg.setAttribute("viewBox",`${short(x)} 0 ${vw} ${sh}`);
  svg.dataset.sheet=String(sw);
  svg.dataset.scale=String(short(Math.min(1,w/vw)));
  svg.dataset.ink=String(plate.h);
}
function zoom(zone,host,sw){
  const w=widthOf(host),show=w<sw-1;
  const actual=el(zone+"-actual").checked;
  el(zone+"-zoom").hidden=!show;
  el(zone+"-pan").hidden=!show||!actual;
  if(show){
    setName(zone+"-zoom-info",actual?"原寸 100%　下方滑桿可平移。":"寬版 "+sw+" px，縮圖 "+Math.round(100*w/sw)+"%。");
  }
}
function applyAnswer(id,value){
  const control=controls[id];
  const input=control.inputs.find(x=>x.value===value);
  if(!input||input.disabled||!state.visible.includes(id))return;
  input.checked=true;input.dispatchEvent(new Event("change"));
}
function adviceFor(q,v,rec){
  if(q.id==="index"&&rec==="match")return "我選 B。圖說已是 13 px，索引維持同字級，靠等寬字的形狀分出層次。";
  if(q.id==="kickerTrack"&&v.kicker==="number")return "我選 A。單獨排編號時，IBM Plex Mono 本身的空隙已經足夠。讓數字緊靠，查找編號時一眼就能讀完。";
  if(q.id==="leadLine"){
    const {body,lead}=resolveType({...v,leadLine:rec},false);
    const code=q.options.find(o=>o.id===rec).code;
    return "我選 "+code+"。"+px(lead.size)+" 的導言配 "+ratio(lead.line)+"行高，每行 "+px(lead.size*lead.line)+"，最接近正文的 "+px(body.size*body.line)+"。換段時字級變了，行與行之間的節奏仍然一致。";
  }
  return q.advice;
}
function drawQuestion(){
  const c=controls[current],q=c.q,root=c.section;
  const v=selection().cfg;
  const wide=!!q.wideOnly||view.width==="wide";
  for(const b of all("button[data-width]"))b.disabled=q.wideOnly&&b.dataset.width==="narrow";
  chips("width",wide?"wide":"narrow");
  const lens=el("lens").checked;
  el("compare-wrap").hidden=!lens;
  const options=q.options.filter(o=>state.options[current].includes(o.id));
  const recommended=recommend(q,state);
  const previous=effective(current);
  if(!options.some(o=>o.id===view.compare))view.compare=artistic(q,previous)?previous:recommended;
  const gallery=root.querySelector("[data-gallery]");
  const columns=!wide&&!lens&&widthOf(root)>=888&&window.matchMedia("(min-width: 961px)").matches;
  gallery.className=columns?"ww-grid ww-grid--"+options.length:"ww-stack ww-stack--sm";
  root.querySelector("legend").textContent=lens?"單選　試看後再選擇":"單選　直接點樣字即可選擇";
  const draws=[];
  for(const o of options){
    const opt=root.querySelector('[data-item="'+o.id+'"]');
    const host=opt.querySelector("[data-sample]");
    const comment=opt.querySelector("[data-comment]");
    const settings=makeChoices(evaluator,state.answers,{[current]:o.id}).cfg;
    const sizeLabel=detail(q,settings,wide);
    opt.querySelector("[data-value]").textContent=sizeLabel;
    host.hidden=lens;
    const holder=lens?el("switch-view"):host;
    const readingWidth=widthOf(holder);
    const width=wide?Math.max(920,readingWidth):Math.min(readingWidth,columns?405:432);
    const plate=example(current,settings,width,wide,view.mode);
    comment.hidden=lens||!plate.note;
    comment.textContent=plate.note;
    if(!lens)showPlate(host,plate,"q");
    draws.push({o,holder,sizeLabel,plate});
  }
  const active=draws.find(row=>row.o.id===view.compare);
  zoom("q",active.holder,active.plate.w);
  let basis=wide?"寬版":"窄版";
  basis+=" · "+active.plate.w+" px";
  if(current==="scale")basis+="　字級依序是篇名、章名、小節。";
  else if(current==="kickerTrack"&&v.kicker==="number")basis+="　只有編號，略過分類專用字距。";
  else if(current==="index"&&v.caption==="small")basis+="　13 px 圖說，索引至少同級。";
  else if(current==="measure")basis+="　1 ch 約為數字 0 的寬度。";
  else if(current==="leadLine")basis+="　導言 "+px(resolveType(v,wide).lead.size);
  else if(["bodyTrack","paragraph","emphasis"].includes(current))basis+="　正文 "+px(resolveType(v,wide).body.size);
  else if(current.startsWith("display")&&q.id!=="display")basis+="　大字 "+px(resolveType(v,wide).opening.size);
  else if(current==="captionLine")basis+="　圖說 "+px(resolveType(v,wide).caption.size);
  else if(current==="quoteLine")basis+="　"+families[resolveType(v,wide).quote.font][0];
  if(lens)basis+="　切換只供試看。";
  setName("basis",basis);
  if(lens){
    const container=el("switch-plate");
    if(container.dataset.trial!==current||container.childElementCount!==options.length){
      container.replaceChildren();container.dataset.trial=current;
      for(const o of options){
        const btn=button("",()=>{view.compare=o.id;drawQuestion();},"icon");
        btn.classList.add("ww-chip");btn.dataset.pick=o.id;
        btn.setAttribute("aria-label","試看 "+o.code+" "+o.title);
        const label=document.createElement("span");label.textContent=o.code;
        btn.append(label);container.append(btn);
      }
    }
    chips("pick",view.compare);
    const h=Math.max(...draws.map(p=>p.plate.h));
    showPlate(active.holder,active.plate,"q",h);
    setName("switch-label",active.o.code+"　"+active.o.title+"　"+active.sizeLabel);
    setName("switch-note",active.plate.note);
    el("switch-note").hidden=!active.plate.note;
    setName("take",previous===active.o.id?"已選 "+active.o.code:"選 "+active.o.code+" 款");
    el("take").disabled=previous===active.o.id;
  }
  setName("advice",adviceFor(q,v,recommended));
  setName("accept-one","採用 "+q.options.find(o=>o.id===recommended).code+" 款建議");
  el("accept-one").disabled=previous===recommended;
}
function jumpButton(q,value,withNumber=true){
  const skip=!value;
  const b=button((withNumber?keyFor(q)+"　":"")+q.name+"　"+(skip?"未答":value),
    ()=>visit("flow",q.id));
  b.dataset.jump=q.id;
  return b;
}
function specTable(cfg,wide){
  const compact=widthOf(el("sheet"))<530;
  const head=el("spec-cols");head.replaceChildren();
  const names=compact?["用途","字級　·　行高　·　字距"]:["用途","字體與字重","窄 / 寬","行高","字距"];
  names.forEach((value,i)=>{
    const th=document.createElement("th");th.scope="col";th.textContent=value;
    if(i>0)th.className="ww-num";
    head.append(th);
  });
  const tb=el("spec-rows");tb.replaceChildren();
  for(const cells of specRows(cfg)){
    const tr=document.createElement("tr");
    const data=compact?[cells[0],cells.slice(2).join(" · ")]:cells;
    for(const [i,v] of data.entries()){
      const cell=document.createElement(i?"td":"th");
      if(i===0)cell.scope="row";else cell.className="ww-num";
      cell.textContent=String(v);
      if(i===1&&compact){
        const family=document.createElement("span");
        family.className="ww-field__hint";family.textContent=cells[1];family.lang="en";
        cell.append(document.createElement("br"),family);
      }
      tr.append(cell);
    }
    tb.append(tr);
  }
  const t=resolveType(cfg,false);
  const style=resolveType(cfg,wide);
  const delta=Math.abs(style.lead.size*style.lead.line-style.body.size*style.body.line);
  const transition=cfg.lead==="plain"?"篇名之後直接進入正文，先看篇名下的留白是否足夠。":
    "導言比正文大 "+px(style.lead.size-style.body.size)+"，實際行高相差 "+px(delta)+"。";
  const distinction=style.h3.size-style.body.size;
  const purpose=distinction<=3?"請看字形和標題上方的留白能否分出層次。":
    "連讀兩段時，留意小節標題會不會打斷閱讀。";
  setName("pairing",transition+"這張"+(wide?"寬":"窄")+"版裡，小節標題比正文大 "+px(distinction)+"。"+purpose);
  const para=t.indent?"次段縮排 "+px(t.indent):"段間 "+px(t.paragraph);
  setName("rhythm","正文行高 "+px(t.body.size*t.body.line)+"，"+para+"。欄寬上限 "+t.measure+" ch，約 "+Math.round(measureWidth(t))+" px。篇名下 "+px(t.join)+"，章名前 "+px(t.section[0])+"、後 "+px(t.section[1])+"。");
}
function drawProof(){
  const s=selection(),advised=view.version==="default",wide=view.proofwidth==="wide";
  const cfg=advised?defaults:s.cfg;
  const node=el("combined");
  el("combined-layout").className=wide?"ww-stack":"ww-split";
  const w=widthOf(node),full=wide?Math.max(w,920):Math.min(w,445);
  const p=combined(cfg,full,wide,view.mode,el("night").checked);
  zoom("p",node,full);
  showPlate(node,p,"p");
  const count=s.temporary.length;
  setName("provisional",advised?"整篇使用設計建議，您的答案保持原樣。":
    !state.answered.length?"先看完整建議。沒有預選任何答案。":
    count?"其中 "+count+" 題暫用建議，未替您勾選。可在規格表下方逐題查看。":"已套用您選擇的全部排印條件。");
  setName("combined-note",(wide?"寬版":"窄版")+" · "+full+" px。"+
     (el("night").checked?"反白僅用珍珠白，檢查單色層級。":"珍珠白底，標題中的 people 用潮藍。"));
  setName("sheet-state",advised?"這是設計師建議。":count?"這是試排值，尚有 "+count+" 項暫用建議。":"這是您的排印選擇。");
  specTable(cfg,wide);
  const list=el("spec-list");list.replaceChildren();
  for(const q of visibleQuestions()){
    const temporary=s.temporary.includes(q.id);
    const title=temporary?"暫用 "+shortSpec(q,s.cfg):shortSpec(q,s.cfg);
    list.append(jumpButton(q,title));
  }
  el("proof-list").hidden=advised;
}
function draw(){
  if(page==="flow")drawQuestion();
  if(page==="proof")drawProof();
}
