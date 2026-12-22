const specimen=el("specimen"),tests=el("tests"),room=el("combined");
const firstTrial=el("versions"),how=el("how"),take=el("take");
const chips=Object.create(null);
const setPressed=(n,on)=>n.setAttribute("aria-pressed",String(on));
const chosen=id=>state.answers[id]?.find(k=>variants[id]?.some(([v])=>v===k));
let viewing=null,was=null,origin=null,backY=0;
function clearSamples(){
 for(const key of Object.keys(chips))delete chips[key];
 tapeReader.rewind();postTrial.reset();was=null;viewing=null;
 chooseOld("0");
}
function arrange(root=specimen){
 for(const {id,key} of combination(state))root.dataset[id]=key;
}
function sampleKind(kind){
 const post=kind==="send";
 tapeReader.root.hidden=post;postTrial.stage.hidden=!post;
 tapeReader.root.dataset.trial=kind;
 if(!post)tapeReader.settle();
 postTrial.refresh(true);
}
function switchInk(key,remember=true){
 if(!variants[current]?.some(row=>row[0]===key))return;
 if(remember)chips[current]=key;
 viewing=key;
 specimen.dataset[current]=key;
 const caption=label(current,key),active=chosen(current);
 for(const b of all("button",firstTrial))setPressed(b,b.dataset.try===key);
 put(take,(active===key?"已選 ":"選 ")+caption);
 put(el("active-trial"),active?"已選 "+label(current,active):"試用不會代答");
 put(how,byId[current].id==="pace"&&matchMedia("(prefers-reduced-motion:reduce)").matches?
   "裝置已啟用減少動態。":"試看 "+caption+"　·　"+(key===picks[current]?"本輪建議":"對照款"));
 if(current==="pace"){
  tapeReader.settle();
  if(remember)tapeReader.next();
 }
 if(current==="error")tapeReader.refreshError();
 if(current==="send")postTrial.refresh(true);
}
function syncChip(id,key){
 if(!variants[id])return;
 switchInk(variants[id].some(v=>v[0]===key)?key:viewing||picks[id]);
}
function showSelection(){
 const set=el("selection");
 set.replaceChildren();
 const intro=document.createElement("p");
 intro.textContent="目前搭配";
 set.append(intro);
 for(const item of combination(state)){
  const row=document.createElement(item.origin==="proposed"?"div":"button");
  const name=document.createElement("span"),value=document.createElement("span"),status=document.createElement("span");
  name.textContent=byId[item.id].name;
  value.textContent=item.caption;
  status.textContent={chosen:"已選",pending:"暫用",proposed:"建議"}[item.origin];
  row.dataset.origin=item.origin;
  row.append(name,value,status);
  if(row.tagName==="BUTTON"){
   row.type="button";row.dataset.changeTrial=item.id;
   row.setAttribute("aria-label","回到"+byId[item.id].name+"，"+item.caption+"，"+status.textContent);
   row.onclick=()=>go("flow",item.id);
  }
  set.append(row);
 }
 const tip=document.createElement("p");
 tip.textContent="已選和暫用的項目可以點回去改。要多看一區，請回第一題勾選。";
 set.append(tip);
}
function displayTrial(){
 const q=byId[current],test=q.trial;
 tests.hidden=!test||test==="previous";
 if(tests.hidden){postTrial.refresh(true);return;}
 const different=was!==current;
 was=current;
 $("[data-stand]",panel(current)).append(tests);
 tests.dataset.study=test;
 const choices=variants[current];
 arrange();viewing=null;
 firstTrial.replaceChildren();
 firstTrial.hidden=!choices;
 el("record").hidden=!choices;
 el("selection").hidden=test!=="whole";
 el("larger").hidden=test==="start";
 el("make-error").hidden=test!=="error";
 el("how").parentNode.hidden=test==="start"||test==="whole";
 if(different&&test!=="send")tapeReader.rewind();
 if(test==="whole")showSelection();
 sampleKind(test==="whole"?"start":test);
 if(choices){
  for(const [val,caption] of choices){
   const b=document.createElement("button");b.type="button";b.className="ww-fw__nav";
   b.dataset.try=val;
   const tag=document.createElement("b");
   tag.textContent=val.toUpperCase();
   b.append(tag,document.createTextNode(caption.split("　")[1]));
   b.onclick=()=>switchInk(val);
   firstTrial.append(b);
  }
  switchInk(chips[current]||chosen(current)||picks[current],false);
  if(test==="error"&&different){
   tapeReader.fill("",false);
   tapeReader.save(false);
  }
 }else put(how,"");
}
take.onclick=()=>{
 if(!viewing||!variants[current]?.some(([k])=>k===viewing))return;
 render(updateChoice(draft,state,current,viewing),true);switchInk(viewing,false);
};
el("make-error").onclick=()=>{tapeReader.fill("",false);tapeReader.save();};
function visit(which){
 sampleKind(which==="post"?"send":"full");
 for(const b of all("[data-test]"))setPressed(b,b.dataset.test===which);
 const line=which==="post"?["send"]:groups.filter(id=>id!=="send");
 const names=line.map(id=>specimen.dataset[id].toUpperCase()).join(" · ");
 put(el("version-line"),names+"　"+(which==="post"?"只在本頁示意。":"資料皆為虛構，可自由修改。"));
 room.scrollTop=0;
}
function openFull(trigger){
 if(room.open)return;
 origin=trigger;backY=scrollY;
 el("room-place").append(specimen);
 room.showModal();
 visit(current==="send"?"post":"tape");
 focus(el("close-room"));
}
for(const b of all("[data-full]"))b.onclick=()=>openFull(b);
for(const b of all("[data-test]"))b.onclick=()=>visit(b.dataset.test);
el("close-room").onclick=el("fold-end").onclick=()=>room.close();
el("fresh").onclick=()=>{
 tapeReader.rewind();postTrial.reset();
 visit(postTrial.stage.hidden?"tape":"post");focus(el("close-room"));
};
room.addEventListener("click",e=>{
 // The shared legacy drawer closes on an internal link. Here links stay in this study.
 if(e.target.closest("a[href]"))e.stopPropagation();
 if(e.target===room)room.close();
});
room.addEventListener("close",()=>{
 if(room.open)return;
 tests.insertBefore(specimen,el("record"));
 const test=byId[current].trial;
 sampleKind(test==="whole"?"start":test);
 focus(origin);toY(backY);
});
const old=el("revisit"),rail=$("[data-ww-chapters]",old);
function chooseOld(n){
 for(const b of all("[data-history]",old))setPressed(b,b.dataset.history===n);
 for(const a of all("[data-old]",old))a.hidden=a.dataset.old!==n;
}
for(const b of all("[data-history]",old))b.onclick=()=>chooseOld(b.dataset.history);
rail.addEventListener("ww:navigate",e=>{
 e.preventDefault();
 const {link,target}=e.detail;
 for(const t of all(".ww-replay08__destination>div",old))t.hidden=t!==target;
 for(const a of all("nav a",rail)){
  if(a===link)a.setAttribute("aria-current","location");
  else a.removeAttribute("aria-current");
 }
 focus(target);
});
$(".ww-chapters__brand",rail).onclick=e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();$("[data-ww-surface]",rail).click();
};
header.hidden=false;
render(state);displayTrial();
document.fonts.ready.then(()=>{document.body.dataset.ready="true";});
