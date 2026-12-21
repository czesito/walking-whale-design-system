// Only effective answers reach the summary. Source selections survive a whole
// skipped question. A removed individual choice quarantines its associated note.
const catalog=Object.fromEntries(items.map(q=>{
  const section=byId("q-"+q.id);
  const labels=Object.fromEntries(q.options.map(([id,title,detail])=>[id,title+"（"+detail.replace(/。$/,"")+"）"]));
  if(q.other)labels.other=q.other;
  labels.unknown="還沒決定";
  labels.comment="文字回覆";
  return [q.id,{...q,section,labels,inputs:all('input[type="radio"]',section),memo:byId("memo-"+q.id)}];
}));
const evaluate=createQuestionnaire(items.map(q=>({
  id:q.id,options:Object.keys(catalog[q.id].labels),skip:q.skip,after:q.after,omit:q.omit
})));
let state=evaluate(),current=items[0].id,page="flow";
const cache=new Map();
const selected=q=>q.inputs.find(el=>el.checked)?.value;
const admissible=(q,v)=>q.options.some(o=>o[0]===v);
function raw(){
  return Object.fromEntries(Object.values(catalog).map(q=>{
    const v=selected(q);
    const a=v?[v]:[];
    if(q.memo.value.trim() && (!v||!state.options[q.id]?.includes(v)))a.push("comment");
    return [q.id,a];
  }));
}
function configuration(){
  const config={...defaultProof},refs=[];
  for(const q of items) {
    const answer=state.answers[q.id]?.[0];
    if(admissible(q,answer))config[q.id]=answer;
    else if(state.visible.includes(q.id))refs.push(q.name+" "+q.options.find(row=>row[0]===config[q.id])[1].split("　")[0]);
  }
  if(config.palette==="pair" || !state.visible.includes("green")) config.green="none";
  if(!state.visible.includes("stress"))config.stress="plain";
  if(config.display==="marcellus" && ["word","line"].includes(config.stress)){
    config.stress=config.palette==="pair"?"plain":"tint";
    const i=refs.findIndex(str=>str.startsWith("標題強調"));
    if(i>=0)refs[i]="標題強調 "+(config.stress==="tint"?"C":"A");
  }
  return {config,refs};
}
function contrast(fg,bg){
  const l=k=>colour(k).slice(1).match(/../g).map(n=>parseInt(n,16)/255)
    .map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
    .reduce((sum,x,i)=>sum+x*[.2126,.7152,.0722][i],0);
  const a=l(fg),b=l(bg);
  return ((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toFixed(2)+"∶1";
}
function displaySpecs(c){
  const summary=byId("specs");
  summary.replaceChildren();
  const paletteDesc={line:"骨色只畫裝飾線",sand:"骨色細線，沉積米色小面積底",sea:"骨色細線，淺藍小面積底",pair:"保留兩色，用粗細與空間分層"};
  const chips={line:["tidal","bone"],sand:["tidal","bone","sediment"],sea:["tidal","bone","surface"],pair:[]};
  const side=chips[c.palette].map(colour).join("、");
  const face=key=>fonts[key][0]+" "+fonts[key][1];
  const usage={
    clear:["留白","每邊 "+gapLabel[c.clear]+"。標誌寬 160 px 時，每邊 "+gaps[c.clear]+" px。最低為 ½ H。"],
    palette:["配色","珍珠白 "+colour("pearl")+" 與深藍 "+colour("abyss")+"。"+paletteDesc[c.palette]+(side?"（"+side+"）":"")+"。"],
    green:["綠色",c.green==="none"?"識別不使用綠色。":(c.green==="accent"?"可用一處小點及狀態記號。":"只標示狀態。")+"記號 "+colour("biolum")+"，淺底綠字 "+colour("biolum-ink")+"。"],
    display:["標題",face(c.display)+"。大標約 42–74 px，章節標題 32–48 px。小於 18 px 改用內文或註記字。"],
    stress:["重音",({plain:"全句正體。",word:"只把關鍵詞換成同家族原生斜體。",tint:"關鍵詞用潮藍，深底換為淺藍。",line:"只在短標題中把後半句換成原生斜體。"})[c.stress]],
    body:["內文",face(c.body)+"，17 px，英文長段落靠左。每行以 68ch 為上限。"],
    leading:["行高",lines[c.leading].toFixed(2)+" 倍，17 px 字約 "+(17*lines[c.leading]).toFixed(1)+" px 行高。"],
    notes:["註記",({ui:"Inter 400，數字等寬。",index:"IBM Plex Mono 400 排編號與日期，Inter 400 排圖說。",mono:"IBM Plex Mono 400 排編號、日期與圖說。"})[c.notes]+"註記從 13 px 起。"],
    axis:["對齊",c.axis==="left"?"標題、註記及正文齊左。":"短標與題前編號置中，正文齊左。"]
  };
  for(const id of state.visible){
    const [name,spec]=usage[id];
    const tr=document.createElement("tr");
    const th=document.createElement("th"),td=document.createElement("td");
    th.scope="row";th.textContent=name;
    td.textContent=(admissible(catalog[id],state.answers[id]?.[0])?"":"暫用　")+spec;
    tr.append(th,td);summary.append(tr);
  }
}
function paletteKeys(){
  if(byId("palette-key").getClientRects().length) {
    chart("palette-key",[["pearl","Pearl"],["abyss","Abyss"],["tidal","Tidal"],["bone","Bone"],["sediment","Sediment"],["surface","Surface"]]);
    byId("contrast").textContent="珍珠白底的文字對比　深藍 "+contrast("abyss","pearl")+"，潮藍 "+contrast("tidal","pearl")+"。一般大小的螢幕文字採 4.5∶1 以上。";
  }
  if(byId("green-key").getClientRects().length) {
    chart("green-key",[["biolum","Biolum"],["biolum-ink","Biolum Ink"]]);
    byId("green-contrast").textContent="珍珠白底的文字對比　水綠 "+contrast("biolum","pearl")+"，深綠 "+contrast("biolum-ink","pearl")+"。水綠只作小面積記號，淺底綠字用深綠。";
  }
}
function redraw(){
  const {config:c,refs}=configuration();
  if(page==="proof"){
    combined(c);displaySpecs(c);
    byId("temporary").textContent=!state.answered.length?"這是我的第一組建議，還沒有替您勾選答案。可展開下方規格，或點選各項逐一比較。":refs.length?"未指定的部分先用 "+refs.join("、")+" 排給您看。這些暫用值不會寫入回覆。":"校樣已套用每一項有效的選擇。";
    byId("proof-note").textContent=setting.combo==="black"?"單黑為螢幕模擬。彩色強調暫時收起，請看文字的粗細、大小和間距能否分出層次。":setting.combo==="night"?"深底用珍珠白標誌。檢查細筆和字距是否仍然清楚。":c.palette==="pair"?"只用珍珠白與深藍，請留意標題、圖說和正文的層次。":c.green==="signal"?"綠色只標示狀態。這張純排印校樣不需要綠點。":"先看字和留白的關係，也可以切到單黑檢查層次。";
    return;
  }
  if(page!=="flow")return;
  const q=catalog[current];
  const studies=all("[data-study]",q.section).filter(el=>el.getClientRects().length);
  let cap=30;
  if(current==="display") {
    const available=Math.min(...studies.map(n=>canvasSize(n)))-5;
    cap=Math.min(30,...studies.map(el=>{
      const font=el.dataset.study;
      return (available/measure(words,font,100))*100*fonts[font][2];
    }));
  }
  for(const el of studies)fixture(el,current,el.dataset.study,c,cap);
  if(current==="clear"){
    markProof(byId("mark-test"),c.clear,setting.logo,byId("guides").checked);
    byId("measure").textContent=(!admissible(q,state.answers.clear?.[0])?"暫看 B　":"每邊 ")+gaps[c.clear]+" px";
  }
  paletteKeys();
  let hint="",tip=q.tip;
  const activeDisplay=state.answers.display?.[0],activeBody=state.answers.body?.[0];
  if(current==="stress"){
    hint=(admissible(catalog.display,activeDisplay)?"套用 ":"暫用 ")+fonts[c.display][0]+"。";
    if(c.display==="marcellus"){
      hint+="這套字沒有原生斜體，已收起斜體選項。";
      tip="建議 C。保留碑刻的正體，用潮藍讓 people 先被看見。";
    }else if(c.palette==="pair"){
      hint+="依照兩色的選擇，已收起潮藍字。";
      tip="建議 B。用真正的斜體讓 people 稍微慢下來，保留兩色識別。";
    }else tip="建議 B。"+tip;
  }
  if(current==="leading")hint=(admissible(catalog.body,activeBody)?"套用 ":"暫用 ")+fonts[c.body][0]+"，17 px。";
  if(current==="axis"&&refs.length)hint="未指定處以參考值試排，詳見「合看」。";
  const basis=$one("[data-basis]",q.section);
  basis.textContent=hint;
  basis.hidden=!hint;
  $one("[data-advice]",q.section).textContent=tip;
}
function $one(s,root=document){return root.querySelector(s);}
function completed(){return "已答 "+state.answered.length+" 題，共 "+state.visible.length+" 題";}
function record(){
  const report=["Walking Whale　基礎識別校樣 01",completed()];
  let group="";
  for(const id of state.answered){
    const q=catalog[id],v=state.answers[id][0];
    if(q.group!==group){group=q.group;report.push("","〔"+group+"〕");}
    report.push(q.name+"　"+q.labels[v]);
    const note=q.memo.value.trim();
    if(note)report.push("備註　"+note);
  }
  const extra=byId("overall").value.trim();
  if(extra)report.push("","合看備註　"+extra);
  return report.join("\n");
}
function list(name){
  const root=byId(name);
  root.replaceChildren();
  for(const [i,id] of state.visible.entries()){
    const q=catalog[id],v=state.answers[id][0],row=q.options.find(r=>r[0]===v);
    const button=document.createElement("button");
    button.type="button";button.className="ww-btn ww-btn--secondary";button.dataset.jump=id;
    const count=document.createElement("span"),detail=document.createElement("span");
    count.className="ww-mono";count.textContent=String(i+1).padStart(2,"0");
    const showReference=name==="proof-list"&&!v;
    const suggested=q.options.find(r=>r[0]===configuration().config[id])?.[1];
    detail.textContent=q.name+"　"+(row?row[1]:showReference?"暫用 "+suggested:!v?"未答":q.labels[v]);
    button.append(count,detail);button.addEventListener("click",()=>visit("flow",id));root.append(button);
  }
}
function refresh(announce=false){
  const previous=state;
  state=evaluate(raw());
  for(const id of state.visible){
    const q=catalog[id],options=state.options[id],choice=selected(q);
    if(choice&&!options.includes(choice)&&q.memo.dataset.choice===choice&&q.memo.value.trim()){
      const scraps=cache.get(id)||[];
      scraps.push(q.memo.value.trim());cache.set(id,scraps);q.memo.value="";q.memo.dataset.choice="";
    }
    for(const f of q.inputs){
      const item=f.closest("[data-item]");
      item.hidden=!options.includes(f.value);
      if(item.classList.contains("ww-card")){
        item.classList.toggle("ww-card--plain",!f.checked);
        item.classList.toggle("ww-card--wash",f.checked);
      }
    }
    const panel=$one("[data-cache]",q.section);
    panel.hidden=!cache.has(id);
    if(!panel.hidden)$one("textarea",panel).value=cache.get(id).join("\n");
  }
  state=evaluate(raw());
  if(!state.visible.includes(current))current=state.visible[0];
  const index=state.visible.indexOf(current),q=catalog[current];
  for(const item of Object.values(catalog))item.section.hidden=item.id!==current;
  for(const name of ["flow","reply","proof"])byId(name).hidden=name!==page;
  byId("intro").classList.toggle("ww-visually-hidden",page!=="flow"||index!==0);
  byId("intro").querySelector("p").hidden=page!=="flow"||index!==0;
  byId("view-proof").textContent=page==="proof"?"原題":"合看";
  byId("view-reply").textContent=page==="reply"?"原題":"回覆";
  byId("where").textContent=q.group+"　"+(index+1)+" / "+state.visible.length;
  byId("count").textContent=state.answered.length+" / "+state.visible.length;
  byId("clear").disabled=!selected(q)&&!q.memo.value&&!cache.has(current);
  byId("prev").disabled=index===0;
  byId("next").textContent=index===state.visible.length-1?"合看校樣":"下一題";
  const arrow=byId("advance");
  arrow.hidden=page!=="flow";
  arrow.title=byId("next").textContent;arrow.setAttribute("aria-label",arrow.title);
  paintQuestionnaireProgress(state);
  const events=[];
  const lost=previous.visible.filter(id=>!state.visible.includes(id)),again=state.visible.filter(id=>!previous.visible.includes(id));
  if(lost.length)events.push("略過「"+lost.map(id=>catalog[id].name).join("、")+"」");
  if(again.length)events.push("已恢復「"+again.map(id=>catalog[id].name).join("、")+"」");
  const back=previous.removed.filter(r=>state.options[r.id]?.includes(r.value));
  if(back.length)events.push("已恢復 "+back.length+" 個選項");
  if(announce&&events.length)byId("notice").textContent=events.join("。")+"。";
  if(page==="reply"){
    list("reply-list");
    byId("answer-count").textContent=completed()+"。可回到未答題，也可以直接複製。";
    byId("response").value=record();
    byId("copy").disabled=byId("select").disabled=!state.answered.length&&!byId("overall").value.trim();
    byId("copied").textContent=byId("copy").disabled?"目前沒有回答。點題名就能開始。":"複製後貼回原對話即可。";
  }
  if(page==="proof")list("proof-list");
  redraw();
}
function visit(where,id=current) {
  page=where;
  if(state.visible.includes(id))current=id;
  byId("notice").textContent="";
  refresh();
  byId(where==="flow"?"title-"+current:where+"-title").focus({preventScroll:true});
  window.scrollTo({top:0,behavior:"instant"});
}
for(const q of Object.values(catalog)){
  q.inputs.forEach(input=>input.addEventListener("change",()=>{
    if(input.value==="other")byId("note-"+q.id).open=true;
    q.memo.dataset.choice=input.value;
    byId("notice").textContent="";refresh(true);
  }));
  q.memo.addEventListener("input",()=>{
    const choice=selected(q);
    q.memo.dataset.choice=state.options[q.id]?.includes(choice)?choice:"";
    refresh();
  });
}
byId("clear").addEventListener("click",()=>{
  const q=catalog[current];
  q.inputs.forEach(f=>f.checked=false);q.memo.value="";q.memo.dataset.choice="";cache.delete(q.id);
  byId("notice").textContent="已清除這一題。";refresh(true);
});
all("[data-restore]").forEach(btn=>btn.addEventListener("click",()=>{
  const q=catalog[btn.dataset.restore];
  q.memo.value=[q.memo.value.trim(),...cache.get(q.id)].filter(Boolean).join("\n");
  const choice=selected(q);
  q.memo.dataset.choice=state.options[q.id]?.includes(choice)?choice:"";
  cache.delete(q.id);byId("note-"+q.id).open=true;refresh();q.memo.focus();
}));
all("[data-drop]").forEach(btn=>btn.addEventListener("click",()=>{cache.delete(btn.dataset.drop);refresh();}));
all("[data-tone]").forEach(btn=>btn.addEventListener("click",()=>{
  setting[btn.dataset.group]=btn.dataset.tone;
  all("[data-tone]",btn.parentElement).forEach(item=>{
    item.setAttribute("aria-pressed",String(item===btn));
  });
  redraw();
}));
byId("guides").addEventListener("change",redraw);
byId("prev").addEventListener("click",()=>visit("flow",state.visible[state.visible.indexOf(current)-1]));
byId("advance").addEventListener("click",()=>byId("next").click());
byId("next").addEventListener("click",()=>{
  const next=state.visible[state.visible.indexOf(current)+1];
  if(next)visit("flow",next);else visit("proof");
});
byId("view-proof").addEventListener("click",()=>visit(page==="proof"?"flow":"proof"));
byId("view-reply").addEventListener("click",()=>visit(page==="reply"?"flow":"reply"));
byId("finish").addEventListener("click",()=>visit("reply"));
byId("back-proof").addEventListener("click",()=>visit("proof"));
all("[data-resume]").forEach(button=>button.addEventListener("click",()=>visit("flow")));
const field=byId("response");
function selectText(){field.focus();field.select();field.setSelectionRange(0,field.value.length);}
byId("select").addEventListener("click",()=>{
  selectText();byId("copied").textContent="已全選，請使用裝置的複製功能。";
});
byId("copy").addEventListener("click",async()=>{
  let copied=false;
  try {await navigator.clipboard.writeText(field.value);copied=true;}
  catch {selectText();try{copied=document.execCommand("copy");}catch{}}
  byId("copied").textContent=copied?"已複製，請貼回對話。":"瀏覽器未允許自動複製。文字已全選，請長按後選複製。";
});
all("details").forEach(el=>el.addEventListener("toggle",paletteKeys));
window.addEventListener("resize",()=>requestAnimationFrame(redraw));
all("[data-js]").forEach(el=>el.hidden=false);
refresh();
window.sampleFonts.then(failed=>{
  const missing=failed.filter(Boolean);
  byId("fonts-state").textContent=missing.length?"部分字型無法載入。請先略過字樣題，改用瀏覽器開啟。未載入的字型有 "+missing.join("、")+"。":"字型已內嵌　／　所有選擇只留在本次開啟的頁面";
  redraw();
});
