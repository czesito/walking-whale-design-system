const specimen=el("specimen"),tests=el("tests"),room=el("combined");
const firstTrial=el("versions"),how=el("how"),take=el("take");
const setPressed=(n,on)=>n.setAttribute("aria-pressed",String(on));
const chosen=id=>state.answers[id]?.find(k=>variants[id]?.some(([v])=>v===k));
const zones={plate:el("proof"),desk:el("desk"),first:$("[data-voices=first]"),craft:$("[data-voices=craft]"),post:postTrial.stage};
const keys={plate:["technique","leaders","caption"],first:["first"],craft:["craft"],desk:["search","paper","amount","response"],post:[]};
const part=id=>Object.keys(keys).find(k=>keys[k].includes(id))||"plate";
let viewing=null,origin=null,backY=0,scene="plate",was=null,activeSet={};
function clearSamples(){
 studio.reset();postTrial.reset();edition.reset();authors.reset();partners.reset();was=null;viewing=null;
}
function arrange(trial=null,reposition=false){
 const values=Object.fromEntries(combination(state).map(({id,key})=>[id,key]));
 if(trial&&variants[current])values[current]=trial;
 if(reposition||values.technique!==activeSet.technique)edition.view(values.technique,false);
 edition.style(values.leaders,values.caption);
 partners.style(values.first);authors.style(values.craft);studio.style(values);
 activeSet=values;
}
function sampleKind(kind,full=false){
 const name=full?kind:part(kind);
 for(const [key,n] of Object.entries(zones))n.hidden=key!==name;
 zones.desk.dataset.partial=full?"all":kind;
 if(name==="plate")edition.measure();
 postTrial.refresh(true);
}
function switchInk(key,manual=true){
 if(!variants[current]?.some(row=>row[0]===key))return;
 viewing=key;
 if(current==="technique"){
  activeSet.technique=key;
  if(el("proof").dataset.technique!==key)edition.view(key,manual);
 }else arrange(key);
 const caption=label(current,key),active=chosen(current);
 for(const b of all("button",firstTrial))setPressed(b,b.dataset.try===key);
 put(take,(active===key?"已選 ":"選 ")+caption);
 put(el("active-trial"),active?"已選 "+label(current,active):"試用不會代答");
 put(how,caption+" · "+(key===picks[current]?"建議":"對照款"));
}
function syncChip(id,key){
 if(!variants[id])return;
 switchInk(variants[id].some(v=>v[0]===key)?key:viewing||picks[id]);
}
function refreshStart(){
 if(current==="scope")arrange(null,true);
}
function showSelection(){
 const set=el("selection");set.replaceChildren();
 const intro=document.createElement("p");
 intro.textContent="目前搭配";set.append(intro);
 for(const item of combination(state)){
  const row=document.createElement(item.origin==="proposed"?"div":"button");
  const caption={chosen:"已選",pending:"暫用",proposed:"建議"}[item.origin];
  row.dataset.origin=item.origin;
  for(const t of [byId[item.id].name,item.caption,caption]){
   const span=document.createElement("span");span.textContent=t;row.append(span);
  }
  if(row.tagName==="BUTTON"){
   row.type="button";row.dataset.changeTrial=item.id;
   row.setAttribute("aria-label","回到"+byId[item.id].name+"，"+item.caption+"，"+caption);
   row.onclick=()=>go("flow",item.id);
  }
  set.append(row);
 }
 const tip=document.createElement("p");
 tip.textContent="點已選或暫用的題名可以回去改。如果想多比一組，請回第一題勾選。";set.append(tip);
}
function displayTrial(){
 const q=byId[current],test=q.trial;
 tests.hidden=!test;
 if(!test){postTrial.refresh(true);return;}
 const change=was!==current;
 was=current;viewing=null;
 $("[data-stand]",panel(current)).append(tests);
 tests.dataset.study=test;
 const choices=variants[current];
 firstTrial.replaceChildren();
 firstTrial.hidden=!choices;el("record").hidden=!choices;
 el("selection").hidden=test!=="whole";el("larger").hidden=test==="start";
 el("make-error").hidden=test!=="amount";el("fail-next").hidden=test!=="response";
 el("how").parentNode.hidden=test==="start"||test==="whole";
 arrange(null,change);
 if(test==="whole")showSelection();
 sampleKind(test);
 if(choices){
  for(const [val,caption] of choices){
   const b=document.createElement("button");b.type="button";b.className="ww-fw__nav";
   b.dataset.try=val;
   const tag=document.createElement("b");
   tag.textContent=val.toUpperCase();
   b.append(tag,document.createTextNode(val==="s2"?"水紋":caption.split("　")[1]));
   b.onclick=()=>switchInk(val);
   firstTrial.append(b);
  }
  switchInk(chosen(current)||picks[current],false);
 }else put(how,"");
}
for(const b of all("[data-tech]"))b.addEventListener("click",()=>{
 if(current==="technique"&&!room.open)switchInk(b.dataset.tech);
 if(room.open&&scene==="plate")explainScene();
});
take.onclick=()=>{
 if(!viewing||!variants[current]?.some(([k])=>k===viewing))return;
 render(updateChoice(draft,state,current,viewing),true);switchInk(viewing,false);
};
el("make-error").onclick=()=>{
 const n=el("copies");if(n.disabled)return;
 n.value="51";n.dispatchEvent(new Event("input"));studio.save();
};
el("fail-next").onclick=()=>{
 const n=el("copies");if(n.disabled)return;
 if(!/^\d+$/.test(n.value)||+n.value<1||+n.value>50){
  n.value="24";n.dispatchEvent(new Event("input"));
 }
 el("interrupt").checked=true;studio.save();
};
function explainScene(){
 const words={plate:"印刷工坊　·　左右拖動，或按圖下的箭頭。",first:"首頁初談　·　三段虛構對話。",craft:"工坊文章　·　按引句下方的箭頭會回到圖版。",desk:"校樣工具　·　內容虛構，試填與儲存都只在本頁。",post:"N0　·　兩處送出鍵都用分筆。按 Try an example，再按箭頭。"};
 const names=keys[scene].map(id=>(id==="technique"?zones.plate.dataset.technique:activeSet[id]).toUpperCase()).join(" · ");
 put(el("version-line"),[names,words[scene]].filter(Boolean).join("　"));
}
function visit(which){
 scene=which;sampleKind(which,true);
 for(const b of all("[data-test]"))setPressed(b,b.dataset.test===which);
 explainScene();room.scrollTop=0;
}
function openFull(trigger){
 if(room.open)return;
 origin=trigger;backY=scrollY;
 el("room-place").append(specimen);
 room.showModal();
 visit(part(current));focus(el("close-room"));
}
function visitPlate(kind,i){
 if(!room.open)openFull(document.activeElement);
 visit("plate");edition.view(kind,true,true);edition.detail(i);explainScene();
 focus($('[data-tech="'+kind+'"]'));
}
for(const b of all("[data-full]"))b.onclick=()=>openFull(b);
for(const b of all("[data-test]"))b.onclick=()=>visit(b.dataset.test);
el("close-room").onclick=el("fold-end").onclick=()=>room.close();
el("fresh").onclick=()=>{
 studio.reset();postTrial.reset();edition.reset();authors.reset();partners.reset();
 arrange(viewing,true);visit(scene);focus(el("close-room"));
};
room.addEventListener("click",e=>{
 if(e.target.closest("a[href]"))e.stopPropagation();
 if(e.target===room)room.close();
});
room.addEventListener("close",()=>{
 if(room.open)return;
 tests.insertBefore(specimen,el("record"));
 const test=byId[current].trial;
 arrange(viewing,true);sampleKind(test);
 focus(origin);toY(backY);
});
header.hidden=false;
render(state);displayTrial();
document.fonts.ready.then(()=>{document.body.dataset.ready="true";});
