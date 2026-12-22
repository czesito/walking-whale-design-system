const required=()=>["work","surface","format","tone","sample","cutFormat","proof","ratio","stock","copy","crop","impression","borrow","outcome","memory"];
const proofChoice=()=>{
 const {proof:family,ratio,crop,stock,copy,impression}=view;
 const personal=impression==="mine";
 return {family,ratio,crop,stock,copy,...personal?pose(family,view.points[family]):{}};
};
function description(){
 const {proof:k,ratio,crop,stock,copy,impression}=view;
 const x=Number((view.points[k]*100).toFixed(1));
 return [familyName(k),ratioNames[ratio],stockNames[stock],cropNames[crop],copyNames[copy],impression==="mine"?positions[k]+" "+x+"%":"靜稿"].join(" · ");
}
const phoneSave=()=>{
 const c=document.createElement("canvas"),o=proofChoice();
 visual.render(c,o,o.ratio==="wide"?2240:1600);
 return c.toDataURL("image/png");
};
function saveInline(){
 const n=el("save-as");n.src=phoneSave();n.hidden=false;
}
el("long-save").ontoggle=e=>{if(e.target.open)saveInline();};
el("export").onclick=()=>{
 const a=document.createElement("a"),o=proofChoice();
 a.download=["Walking-Whale",o.family,o.ratio,o.stock,o.crop,o.copy,
  view.impression==="mine"?Math.round(1000*view.points[o.family]):"still"].join("-")+".png";
 a.href=phoneSave();document.body.append(a);a.click();a.remove();
 set(el("pair-message"),"若裝置沒有開始下載，請展開下面的圖片，長按儲存。");
};
function proofPage(){
 const o=proofChoice();
 const caption=description();
 const canvas=el("proof-sheet");
 set(el("lab-tag"),caption);
 canvas.setAttribute("aria-label",caption);
 drawOnce(canvas,o);
 const d=o.family==="D"&&o.stock==="mono"?" 黑白稿用疏密不同的短線留出反光。":"";
 set(el("lab-brief"),concepts[o.family][1]+d);
 set(el("pair-message"),"");
 el("memo-pair").hidden=entry!=="flow"||state.held.includes(current);
 el("long-save").open=false;
 el("save-as").hidden=true;
}
function openProof(opts){
 Object.assign(view,opts);go("collection");
}
function defaultProof(){
 const k=onPaper(state)||inMotion(state)||view.work;
 if(mode==="flow"&&current==="play")return preserve();
 const opts={proof:k,crop:cropOf(),impression:"still",copy:"type"};
 if(current==="print")Object.assign(opts,{ratio:view.format,stock:view.tone});
 if(current==="crop")Object.assign(opts,{ratio:view.cutFormat,proof:sampleFamily(),stock:"pearl"});
 if(current==="reading")Object.assign(opts,{proof:view.memory,copy:"bare"});
 if(current==="trace"&&["bare","keep"].includes(view.outcome))Object.assign(opts,{proof:traceFamily(),impression:"mine",crop:view.outcome==="bare"||traceFamily()!==k?"field":cropOf(),copy:view.outcome==="bare"?"bare":"type"});
 openProof(opts);
}
function preserve(){
 openProof({proof:view.work,impression:"mine",ratio:interactionFormat(),stock:"pearl",crop:"field",copy:view.surface});
}
el("pin").onclick=preserve;
function rebuildGallery(){
 const grid=el("lead-grid"),list=state.options.lead.filter(k=>families.includes(k));
 const visible=list.map(k=>el("lead-"+k).closest("[data-plate]"));
 const hidden=families.filter(k=>!list.includes(k)).map(k=>el("lead-"+k).closest("[data-plate]"));
 // Preserve input nodes, including those filtered out, across a change of shortlist.
 if(grid.dataset.keys===list.join(""))return;
 grid.dataset.keys=list.join("");
 const cells=all(".ww-columns__first,.ww-columns__second",grid);
 for(const [i,n] of [...visible,...hidden].entries()){
  n.hidden=i>=visible.length;cells[i].append(n);
 }
 all(".ww-columns",grid).forEach((r,i)=>r.hidden=i*2>=visible.length);
}
function preview(){
 for(const key of required())press(key);
 if(mode==="collection"){proofPage();return;}
 if(mode==="result"){selected();return;}
 if(current==="play"){stageInfo();return;}
 if(current==="print"){
  const msg={pearl:"英文字句相同。方幅和直幅會重新排字、取景。",dark:"深藍版用淺色線條。D 改從水下往上看。",
   mono:"黑白版只用一色墨。D 改以短線保留反光，這裡看的是印刷前的螢幕模擬。"};
  set(el("mode-note"),msg[view.tone]);
  for(const family of families)drawOnce(el("print-"+family),{family,ratio:view.format,stock:view.tone});
 }else if(current==="lead"){
  rebuildGallery();
  for(const family of state.options.lead.filter(k=>families.includes(k)))
   drawOnce(el("lead-"+family),{family,copy:"bare",...pose(family,view.points[family])});
 }else if(current==="crop"){
  const family=sampleFamily();
  el("extra-cut").hidden=!!onPaper(state);
  set(el("cut-name"),onPaper(state)?familyName(family)+"　·　三種距離":"尚未選定靜稿，可換圖示範。這題只記距離。");
  for(const [crop] of cuts)drawOnce(el("crop-"+crop),{family,ratio:view.cutFormat,crop});
 }else if(current==="trace")finalPair();
 else if(current==="reading"){
  set(el("memory-name"),familyName(view.memory)+"　·　純圖回看");
  drawOnce(el("memory"),{family:view.memory,copy:"bare",...pose(view.memory,view.points[view.memory])});
 }
}
function selected(){
 const k=onPaper(state),other=inMotion(state);
 el("chosen").hidden=!k&&!other;
 if(k||other){
   const label=k?"靜稿　"+familyName(k)+(cuts.some(c=>c[0]===pick(state,"crop"))?"　·　"+cropNames[cropOf()]:"　·　中景示意"):"互動　"+familyName(other);
   set(el("chosen-caption"),label);
   drawOnce(el("chosen-art"),k?{family:k,crop:cropOf()}:{family:other,copy:"bare",...pose(other,view.points[other])});
 }
}
for(const b of all("[data-select]"))b.onclick=()=>{
 const {select,val}=b.dataset;
 if(select==="surface"&&val!==view.surface){revealTitle(val);return;}
 if(select==="work"||select==="surface")stop();
 view[select]=val;
 preview();
};
for(const b of all("[data-enlarge]"))b.onclick=()=>{
 openProof({proof:b.dataset.enlarge,stock:view.tone,ratio:view.format,crop:"field",copy:"type",impression:"still"});
};
for(const b of all("[data-cut]"))b.onclick=()=>openProof({proof:sampleFamily(),stock:"pearl",crop:b.dataset.cut,ratio:view.cutFormat,copy:"type",impression:"still"});
let resizeTick=0;
window.addEventListener("resize",()=>{
 cancelAnimationFrame(resizeTick);
 resizeTick=requestAnimationFrame(()=>{if(!animating)preview();});
});
