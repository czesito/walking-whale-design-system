const phaseLabels=["待命時尾鰭舒展，保持緩慢起伏。","收到訊息，整體向前轉，打開中心。","回覆中，線圈稍微展開。"];
function presenceCaption(){
 set(el("caption-presence"),phaseLabels[view.pose]);
 set(el("small-label"),["Waiting for a message","Message received","Preparing a reply"][view.pose]);
}
function updateState(){
 pausedStatus();
 chooseView("track",full.route);
 const opts=sampleSettings();
 for(const id of ["route","under","hint","life"])chooseView(id,opts[id]);
 chooseView("friction",stepOf(view.progress));
 chooseView("presence",view.pose);chooseView("colour",view.ink?"ink":"paper");
 for(const id of ["route","life","under"])chooseView("step-"+id,stepOf(view.progress));
 const route=routeName(opts.route);
 set(el("caption-route"),(opts.route==="A"?"A　水面":"A＋D　下潛")+"　·　上方切換試看，下方勾選才會寫進回覆。");
 set(el("caption-under"),labelOf("under",view.under)+"　·　試試把光移到另一側，再看主張。");
 el("reopen").hidden=current==="presence"&&mode==="flow";
 set(el("caption-hint"),labelOf("hint",view.hint)+"　·　全幅會依觸控或滑鼠換提示。");
 set(el("caption-life"),labelOf("life",view.life)+"　·　"+route+"。切換時會沿用水面的節奏。");
 set(el("caption-friction"),route+"　·　可以點任一段回看，不用重新捲到那裡。");
 presenceCaption();
 redraw();
}
function entrySettings(){
 const picked=chosen(state,{...art.identity,life:view.life,hint:view.hint,under:view.under,route:view.route});
 for(const k of ["route","under","hint","life"])view[k]=picked[k];
 view.progress=current==="hint"?0:current==="friction"?.46:1;
 if(current==="presence"){view.pose=0;view.phase=0;}
 if(current==="hint")view.moved=false;
}
function selected(){
 const chosenRoute=hasReal("route",pick(state,"route"));
 el("chosen").hidden=!chosenRoute;
 if(!chosenRoute)return;
 const opts=chosen(state,art.identity);
 const c=el("chosen-art");
 const text=routeName(opts.route)+"　·　"+(opts.route==="AD"?(hasReal("under",pick(state,"under"))?labelOf("under",opts.under)+"　·　":"D1 示意　·　"):"")+"閱讀畫面";
 set(el("chosen-caption"),text);
 art.paint(c,{...opts,focus:view.focus,time:view.seconds,progress:1,quality:true},1056,640,1.35);
}
function preview(){
 updateState();
 if(mode==="result")selected();
}
function changeTrial(id,value){
 if(id==="track"){
  full.route=value;view.route=value;
 }else if(id==="depth"){
  seek(Number(value));return;
 }else if(id==="friction"||id.startsWith("step-")){
  view.progress=Number(value);
 }else if(id==="presence"){
  sceneStart=-1;view.pose=Number(value);
  if(view.paused)view.phase=view.pose;
 }else if(id==="colour"){
  view.ink=value==="ink";
 }else{
  view[id]=value;
  if(id==="hint")view.moved=false;
 }
 updateState();
}
for(const b of all("[data-select]"))b.onclick=()=>changeTrial(b.dataset.select,b.dataset.val);
for(const b of all("[data-open]"))b.onclick=()=>showJourney();
el("reopen").onclick=()=>showJourney();
el("perform").onclick=()=>{
 if(view.paused)return;
 sceneStart=performance.now();view.phase=0;view.pose=0;updateState();
};
el("prints").ontoggle=()=>{
 if(!el("prints").open)return;
 for(const crop of ["quiet","close"]){
  art.paint(el(crop),{route:"A",crop,brief:crop==="close",time:3.1,progress:1,focus:.785,quality:true},1080,648,1.35);
 }
};
function archive(id,node){
 const c=document.createElement("canvas");
 const ref=proofCanvas(id);
 const o=getOptions(false);
 const width=ref.clientWidth||640,height=ref.clientHeight||400;
 art.paint(c,{...o,quality:true},width,height,Math.min(4,1920/width));
 const img=$("[data-still]",node);
 img.src=c.toDataURL("image/png");img.hidden=false;
 const spec=[routeName(o.route),o.route==="AD"?labelOf("under",o.under):"",labelOf("hint",o.hint),labelOf("life",o.life),
  "浪峰 "+Math.round(o.focus*100)+"%","進度 "+Math.round(o.progress*100)+"%","時間 "+o.time.toFixed(1)+" 秒"].filter(Boolean).join(" · ");
 set($("[data-pin-note]",node),spec);
 const save=$("[data-save]",node);
 save.onclick=()=>{
   const a=document.createElement("a");
   a.href=img.src;a.download="Walking-Whale-02-"+o.route+"-"+Math.round(o.progress*100)+".png";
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
