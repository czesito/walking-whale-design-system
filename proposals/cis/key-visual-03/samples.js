const sectionName=p=>settings.stops.find(r=>r[0]===stepOf(p))?.[1]||"入水途中";
let resultProgress=0;
const samples={action:0,entry:0,input:1};
function entrySettings(){
 const base=chosen(state,art.identity,innerWidth<740);
 for(const id in sceneGroups)view[id]=base[id];
 view.progress=Number(settings.positions[current]||0);
 view.trace=false;
}
function updateState(){
 pausedStatus();
 set(el("full-title"),sectionName(full.progress));
 el("follow-line").hidden=current!=="cut"||mode==="result";
 for(const b of all("[data-trace]")){
  b.setAttribute("aria-pressed",String(view.trace));set(b,view.trace?"收線":"沿線");
 }
 for(const id in sceneGroups)chooseView(id,view[id]);
 chooseView("step-"+current,stepOf(view.progress));
 const caption=el("caption-"+current);
 if(caption){
  const s=["試看",sectionName(view.progress)];
  if(current==="cut")s.push((view.cut==="near"?"L1　78":"L2　48")+" 號水紋"+(view.trace?"，已標出原線":""));
  else if(current==="voice"||current==="promise")s.push(art.passage(view));
  else s.push(...["cover","cut","paper"].map(k=>label(k,view[k]).split("　")[0]));
  set(caption,s.join("　"));
 }
}
function compare(id){
 const [,,vs,titles,modes]=settings.demos[id],value=samples[id];
 chooseView("mode-"+id,value);
 for(const [i,c] of all("[data-version]",panel(id)).entries()){
  art.specimen(c,id,vs[i],value,3);
  const extra=id==="input"?["，欄位空白","，提示填寫完整信箱","，顯示格式正確與確認記號","，顯示鍵盤外框"][value]:
   id==="action"?"，開始對話和看作品":"，服務項目 The face you show";
  c.setAttribute("aria-label",titles[i]+"，"+modes[value]+extra);
 }
}
function transcript(o){
 const words=[art.descriptor,art.claim,art.passage(o)];
 for(const page of art.reading.slice(1)){
  words.push(page.label);
  for(const row of page.lines)words.push(row.join(" · "));
 }
 el("transcript").replaceChildren(...words.map(s=>{
  const p=document.createElement("p");p.textContent=s;return p;
 }));
}
function preview(){
 const o=chosen(state,art.identity,innerWidth<740);
 const chosenPanel=el("chosen");
 const any=Object.keys(sceneGroups).some(k=>real(k,pick(state,k)))||pick(state,"cover")==="split";
 chosenPanel.hidden=!any;
 if(mode==="result"&&any){
  const cap=["cover","cut","paper"].map(k=>label(k,o[k]).split("　")[0]);
  set(el("chosen-caption"),"合看　"+cap.join("　")+"　未指定處先用建議稿");
  chooseView("assembled",resultProgress===.46?".46":resultProgress);
  const small=innerWidth<740;
  art.paint(el("chosen-art"),{...o,progress:resultProgress,focus:view.focus,level:view.level,time:view.seconds,quality:true,touch:view.touch},
   small?400:960,small?538:575,small?2:1.6);
 }
 if(mode==="flow"&&settings.demos[current])compare(current);
 transcript(mode==="result"?o:view);
 updateState();redraw();
}
function changeTrial(id,value){
 if(id==="assembled"){resultProgress=Number(value);preview();return;}
 if(id==="depth"){seek(Number(value));return;}
 if(id.startsWith("mode-")){samples[current]=Number(value);compare(current);return;}
 if(id.startsWith("step-"))view.progress=Number(value);
 else if(real(id,value))view[id]=value;
 preview();
}
for(const b of all("[data-select]"))b.onclick=()=>changeTrial(b.dataset.select,b.dataset.val);
for(const b of all("[data-open]"))b.onclick=()=>showJourney();
for(const b of all("[data-begin]"))b.onclick=()=>showJourney(true);
for(const b of all("[data-trace]"))b.onclick=()=>{view.trace=!view.trace;updateState();redraw();};
el("reopen").onclick=()=>showJourney();
function archive(id,node){
 const c=document.createElement("canvas");
 const ref=proofCanvas(id);
 const o=getOptions(false);
 const width=ref.clientWidth>491?960:420,height=width===960?590:514;
 art.paint(c,{...o,quality:true},width,height,Math.min(4,1920/width));
 const img=$("[data-still]",node);
 img.src=c.toDataURL("image/png");img.hidden=false;
 const spec=[...["cover","cut","paper","voice","promise"].map(k=>label(k,o[k]).split("　")[0]),
  "水平 "+Math.round(o.focus*100)+"%","高度 "+Math.round(o.level*100)+"%",sectionName(o.progress),
  "段落 "+o.progress.toFixed(2),"時間 "+o.time.toFixed(1)+" 秒",o.trace?"沿線":""].filter(Boolean).join(" · ");
 set($("[data-pin-note]",node),spec);
 const save=$("[data-save]",node);
 save.onclick=()=>{
   const a=document.createElement("a");
   a.href=img.src;a.download="Walking-Whale-03-"+o.cover+"-"+Math.round(o.progress*100)+".png";
   document.body.append(a);a.click();a.remove();
 };
 const attach=$("[data-attach]",node);
 attach.disabled=state.held.includes(id);
 attach.onclick=()=>{
  if(state.held.includes(id))return;
  const old=note(id).value;
  const line="試看　"+spec;
  if(!old.split("\n").includes(line)){
   note(id).value=old?old+"\n"+line:line;
   note(id).dispatchEvent(new Event("input"));el("memo-panel-"+id).open=true;
  }
  set($("[data-pin-note]",node),"已加入備註　"+spec);
 };
}
for(const d of all("[data-plate]"))d.ontoggle=()=>{
 const id=d.closest("[data-question]").dataset.question;
 if(d.open&&mode==="flow"&&current===id)archive(id,d);
};
