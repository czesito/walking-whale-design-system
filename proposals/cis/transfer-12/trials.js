// Choose explicitly, including when transferring a set from the menu lab.
const specimen=el("specimen"),tests=el("tests"),room=el("combined"),nav=el("nav-room");
const firstTrial=el("versions"),how=el("how"),take=el("take");
const chosen=id=>state.answers[id]?.find(k=>variants[id]?.some(([v])=>v===k));
let viewing=null,origin=null,backY=0,inUse={},localTop=0;
const menuIds=["menu","tempo","locator","emblem"];
const isMenu=k=>menuIds.includes(k)||k==="habit";
const site=menuProof();
const edition=makeEdition(true,picks,(k,opts)=>expand(document.activeElement,k,opts));
function clearSamples(){
 edition.reset();viewing=null;site.reset();
}
function arrange(key=null){
 inUse=Object.fromEntries(combination(state).map(({id,key})=>[id,key]));
 if(key&&variants[current])inUse[current]=key;
 for(const k of menuIds)el("mini").dataset[k]=inUse[k];
 const codes=menuIds.map(chosen).filter(Boolean).map(k=>k.toUpperCase());
 el("saved-menu").hidden=!codes.length||current!=="scope";
 put(el("saved-menu"),"已選側欄　"+codes.join("　")+"。請勾想比較的組別。");
 edition.apply(inUse);
}
function switchInk(k){
 if(!variants[current]?.some(r=>r[0]===k))return;
 viewing=k;arrange(k);
 if(isMenu(current))el("mini").dataset.menu=inUse.menu;
 if(families[current]==="shift")edition.workshop.pick(current,true);
 if(current==="trail")edition.shelf.sample("trail");
 if(current==="find")edition.shelf.sample("find");
 const caption=label(current,k),active=chosen(current);
 for(const b of all("[data-try]",firstTrial))b.setAttribute("aria-pressed",String(b.dataset.try===k));
 put(take,(active===k?"已選 ":"選 ")+caption);
 put(el("active-trial"),active?"已選 "+label(current,active):"試用不會代答");
 put(how,caption+(k===picks[current]?" · 建議":" · 對照"));
 edition.refresh();
}
function syncChip(id,k){
 if(variants[id])switchInk(variants[id].some(([v])=>v===k)?k:viewing||picks[id]);
}
function showSelection(){
 const set=el("selection");set.replaceChildren();
 let family="";
 for(const item of combination(state)){
  if(item.origin==="inactive")continue;
  if(family!==families[item.id]){
   family=families[item.id];
   const h=document.createElement("h2");h.textContent=phases[topics.indexOf(family)];set.append(h);
  }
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
 tip.textContent="點已選或暫用的題名回去改。標成建議的組別尚未採用。";set.append(tip);
}
function displayTrial(){
 const test=byId[current].trial;
 tests.hidden=!test;
 if(!test)return;
 $("[data-stand]",panel(current)).append(tests);
 viewing=null;tests.dataset.study=test;
 const choices=variants[current],navigation=isMenu(current);
 const overview=current==="scope"||current==="whole";
 el("entry-points").hidden=!overview;
 el("recommendations").hidden=current!=="scope";
 firstTrial.replaceChildren();
 firstTrial.hidden=!choices;el("record").hidden=!choices;
 el("selection").hidden=current!=="whole";el("bench").hidden=overview;
 el("touch-menu").hidden=!navigation;el("larger").hidden=navigation;
 el("mini").hidden=!navigation;specimen.hidden=navigation||overview;
 put(how,navigation?"在首頁重複試用":"");
 arrange();
 if(current==="whole")showSelection();
 if(choices){
  if(!navigation)edition.sample(test,inUse);
  for(const [v,s] of choices){
   const b=document.createElement("button");b.type="button";b.className="ww-fw__nav";
   b.dataset.try=v;
   const tag=document.createElement("b");tag.textContent=v.toUpperCase();
   b.append(tag,document.createTextNode(s.split("　")[1]));
   b.onclick=()=>switchInk(v);
   firstTrial.append(b);
  }
  switchInk(chosen(current)||picks[current]);
 }
}
take.onclick=()=>{
 if(!viewing||!variants[current]?.some(([k])=>k===viewing))return;
 render(updateChoice(draft,state,current,viewing),true);switchInk(viewing);
};
const preserve=n=>{origin=n;backY=scrollY;localTop=specimen.scrollTop;};
function restore(){
 if(!origin?.isConnected||origin===document.body||!origin.getClientRects().length)origin=el("title-"+current);
 focus(origin);toY(backY);
}
function expand(trigger,which=null,opts={}){
 if(room.open)return;
 preserve(trigger);
 el("room-place").append(specimen);specimen.hidden=false;
 room.showModal();room.scrollTop=0;
 const ready=which||(!isMenu(current)&&variants[current]?edition.page:"index");
 edition.explore(ready,opts);
 put(el("version-line"),viewing?viewing.toUpperCase()+"　試用":"英文合樣");
 focus(el("close-room"));
}
for(const b of all("[data-full]"))b.onclick=()=>expand(b,""+(variants[current]&&!isMenu(current)?edition.page:"index"));
for(const b of all("[data-open]"))b.onclick=()=>expand(b,b.dataset.open);
el("close-room").onclick=el("fold-end").onclick=()=>room.close();
el("fresh").onclick=()=>{
 const k=edition.page;
 edition.reset();edition.apply(inUse);edition.explore(k);focus(el("close-room"));
};
room.addEventListener("click",e=>{if(e.target.closest("a[href]"))e.stopPropagation();if(e.target===room)room.close();});
room.addEventListener("close",()=>{
 if(room.open)return;
 edition.closing();tests.insertBefore(specimen,el("record"));
 const appears=variants[current]&&!isMenu(current);
 specimen.hidden=!appears;
 if(appears)edition.sample(current,inUse);
 specimen.scrollTop=localTop;restore();
});
const panel12=el("carry-panel");
function navFocus(b){
 preserve(b);panel12.hidden=true;
 const allow=state.visible.includes("menu");
 el("carry").hidden=!allow;
 put(el("site-pick"),allow?"只試開不會代答":"試用不會代答");
 site.tune(false);nav.showModal();site.load();
 site.apply(inUse,isMenu(current)?"play":"set");focus(el("close-nav"));
}
for(const b of all("[data-try-menu]"))b.onclick=()=>navFocus(b);
el("close-nav").onclick=()=>nav.close();
nav.addEventListener("close",()=>{if(!nav.open){site.tell("sleep");panel12.hidden=true;restore();}});
const activeKeys=()=>site.settings.menu==="n0"?["menu"]:menuIds;
el("carry").onclick=()=>{
 site.tune(false);panel12.hidden=false;
 put(el("carry-words"),activeKeys().map(k=>label(k,site.settings[k])).join("　／　"));
 focus(el("not-now"));
};
el("not-now").onclick=()=>{panel12.hidden=true;focus(el("carry"));};
nav.oncancel=e=>{if(!panel12.hidden){e.preventDefault();el("not-now").click();}};
el("confirm-nav").onclick=()=>{
 if(!state.visible.includes("menu"))return;
 let next=state;
 for(const k of activeKeys())next=updateChoice(draft,next,k,site.settings[k]);
 panel12.hidden=true;
 const here=current;
 nav.close();render(next,true);
 current=state.visible.includes(here)?here:"menu";
 go("flow",current);origin=el("title-"+current);backY=0;
 put(el("notice"),"已記錄側欄搭配，仍可逐題改。");
};
header.hidden=false;render(state);displayTrial();
document.fonts.ready.then(()=>{document.body.dataset.ready="true";edition.refresh();});
