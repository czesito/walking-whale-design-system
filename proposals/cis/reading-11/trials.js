// Move the actual pages into the larger reading area. A comparison switch
// changes presentation only. It never checks a questionnaire input.
const specimen=el("specimen"),tests=el("tests"),room=el("combined");
const firstTrial=el("versions"),how=el("how"),take=el("take");
const chosen=id=>state.answers[id]?.find(k=>variants[id]?.some(([v])=>v===k));
const area=id=>["cover","summary","join"].includes(id)?"case":["list","filters","inspect","select","batch"].includes(id)?"desk":"essay";
const pageOf=id=>variants[id]?area(id):"case";
let viewing=null,origin=null,backY=0,inUse={},lastQuestion=null,localTop=0;
function clearSamples(){
 journal.reset();viewing=null;lastQuestion=null;
}
function arrange(key=null){
 inUse=Object.fromEntries(combination(state).map(({id,key})=>[id,key]));
 if(key&&variants[current])inUse[current]=key;
 journal.apply(inUse);
}
function switchInk(k){
 if(!variants[current]?.some(r=>r[0]===k))return;
 viewing=k;arrange(k);
 const caption=label(current,k),active=chosen(current);
 for(const b of all("[data-try]",firstTrial))b.setAttribute("aria-pressed",String(b.dataset.try===k));
 put(take,(active===k?"已選 ":"選 ")+caption);
 put(el("active-trial"),active?"已選 "+label(current,active):"試用不會代答");
 put(how,caption+" · "+(k===picks[current]?"建議":"對照款"));
 if(current==="toc"){specimen.scrollTop=0;el("book-menu").hidden=true;el("show-chapters").setAttribute("aria-expanded","false");}
 if(current==="filters"&&k==="z2"&&el("filter-open").getAttribute("aria-expanded")==="true")el("filter-open").click();
 if(current==="inspect"&&k==="o1"&&el("class-card").hidden)journal.roster.open("17:00",false,false);
 journal.refresh();
}
function syncChip(id,k){
 if(variants[id])switchInk(variants[id].some(([v])=>v===k)?k:viewing||picks[id]);
}
function showSelection(){
 const set=el("selection");set.replaceChildren();
 const intro=document.createElement("p");
 intro.textContent="目前搭配";set.append(intro);
 for(const item of combination(state)){
  if(item.origin==="inactive")continue;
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
 const section=byId[current],test=section.trial;
 tests.hidden=!test;
 if(!test){lastQuestion=null;return;}
 $("[data-stand]",panel(current)).append(tests);
 const fresh=lastQuestion!==current;lastQuestion=current;viewing=null;
 tests.dataset.study=test;
 const choices=variants[current];
 firstTrial.replaceChildren();
 firstTrial.hidden=!choices;el("record").hidden=!choices;
 el("selection").hidden=test!=="whole";el("larger").hidden=test==="start";
 el("middle").hidden=test!=="meter";el("open-sample").hidden=test!=="inspect";el("again-batch").hidden=test!=="batch";
 el("how").parentNode.hidden=!choices;
 el("fieldbook").dataset.focus=test;
 specimen.scrollTop=0;
 const preview=["toc","meter"].includes(current);
 specimen.tabIndex=preview?0:-1;
 if(preview)specimen.setAttribute("aria-label","可捲動的英文試讀。按完整試讀能看整頁。");
 else specimen.removeAttribute("aria-label");
 if(["list","filters","inspect","select","batch"].includes(current)&&fresh)journal.roster.sample(current);
 if(fresh&&current==="whole")journal.roster.sample("filters");
 arrange();journal.open(pageOf(current),{scroll:false});
 if(current==="batch"&&fresh)journal.roster.seed();
 if(test==="whole")showSelection();
 if(choices){
  for(const [v,s] of choices){
   const b=document.createElement("button");b.type="button";b.className="ww-fw__nav";
   b.dataset.try=v;
   const tag=document.createElement("b");tag.textContent=v.toUpperCase();
   b.append(tag,document.createTextNode(s.split("　")[1]));
   b.onclick=()=>switchInk(v);
   firstTrial.append(b);
  }
  switchInk(chosen(current)||picks[current]);
 }else put(how,"");
 journal.refresh();
}
take.onclick=()=>{
 if(!viewing||!variants[current]?.some(([k])=>k===viewing))return;
 render(updateChoice(draft,state,current,viewing),true);switchInk(viewing);
};
el("middle").onclick=()=>{
 const n=el("essay-part-2");
 specimen.scrollTop+=n.getBoundingClientRect().top-specimen.getBoundingClientRect().top-79;
 journal.refresh();
};
el("open-sample").onclick=()=>journal.roster.open("17:00");
el("again-batch").onclick=()=>{journal.roster.sample("batch");journal.roster.seed();};
function syncRoom(id){
 const matches=combination(state).filter(x=>x.origin!=="inactive"&&area(x.id)===id);
 const names=matches.map(x=>inUse[x.id].toUpperCase()).join(" · ");
 put(el("version-line"),names);
}
function openFull(trigger,which=pageOf(current),time=null,hash=null){
 if(room.open)return;
 origin=trigger;backY=scrollY;localTop=specimen.scrollTop;
 el("room-place").append(specimen);specimen.removeAttribute("aria-label");specimen.tabIndex=-1;
 delete el("fieldbook").dataset.focus;
 room.showModal();room.scrollTop=0;
 journal.open(which,{scroll:false});
 journal.roster.refresh();journal.refresh();syncRoom(which);
 focus(el("close-room"));
 if(time)journal.roster.open(time,true);
 else if(hash)journal.go(hash);
 else if(current==="meter")journal.go("#essay-part-2");
 else if(current==="notes"||current==="quote")journal.go(current==="notes"?"#essay-part-1":"#essay-part-2");
 else if(current==="share")journal.go("#essay-part-4");
 else if(current==="join")journal.go(inUse.join==="j3"?"#case-part-3":"#case-part-1");
}
function viewInRoom(id,time=null,hash=null){openFull(document.activeElement,id,time,hash);}
for(const b of all("[data-full]"))b.onclick=()=>openFull(b);
el("close-room").onclick=el("fold-end").onclick=()=>room.close();
el("fresh").onclick=()=>{
 const id=journal.page;journal.reset();arrange(viewing);journal.open(id);focus(el("close-room"));
};
room.addEventListener("click",e=>{
 if(e.target.closest("a[href]"))e.stopPropagation();
 if(e.target===room)room.close();
});
room.addEventListener("close",()=>{
 if(room.open)return;
 journal.roster.dismiss(false);
 tests.insertBefore(specimen,el("record"));
 el("fieldbook").dataset.focus=byId[current].trial;
 if(["toc","meter"].includes(current)){
  specimen.tabIndex=0;specimen.setAttribute("aria-label","可捲動的英文試讀。按完整試讀能看整頁。");
 }
 journal.open(pageOf(current),{scroll:false});
 if(current==="inspect"&&inUse.inspect==="o1")journal.roster.open("17:00",false,false);
 specimen.scrollTop=localTop;
 if(!origin?.isConnected||origin===document.body||!origin.getClientRects().length)origin=el("title-"+current);
 focus(origin);toY(backY);
});
header.hidden=false;
render(state);displayTrial();
document.fonts.ready.then(()=>{document.body.dataset.ready="true";journal.refresh();});
