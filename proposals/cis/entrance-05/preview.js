// Trial state is a projection. Switching prototypes never marks an answer.
function examplesFor(id){
 if(id==="fit")return [["mix","我的搭配","已勾選的項目一起試。沒有選的地方只用起點的樣式。","我的搭配"]];
 return byId[id].rows.filter(r=>r[3]);
}
function descriptions(){
 const samples=examplesFor(study);
 const [,name,explanation]=samples.find(row=>row[0]===selected)||samples[0];
 put(el("specimen"),name);put(el("description"),explanation);
 put(el("instruction"),byId[study].try);
 for(const b of all("#compares button"))press(b,b.dataset.preview===selected);
}
function widthMode(use){
 el("well").toggleAttribute("data-narrow",use);
 press(el("size"),use);put(el("size"),use?"原寬度":"手機寬度");
}
function prepare(setting,start){
 finishFlight();
 const sameScene=start===false;
 selected=setting;
 settings=study==="base"?{...sets[setting]}:combination(state);
 if(!starts())settings[study]=selected;
 if(study==="body")settings.at="corner";
 if(study==="mobile")widthMode(true);
 descriptions();
 if(!sameScene){
  trial.again=true;trial.open=false;trial.mail=false;
  life.hover.target=0;life.pose.target=0;snap(life.pose);
  life.x.target=settings.place==="left"?.76:.689;life.y.target=.432;
  snap(life.x);snap(life.y);life.drag=null;life.pressure.target=0;
  immerse(false,false);
 }
 if(["place","edge","hint","at","base","fit"].includes(study)){
  trial.open=false;trial.again=true;trial.mail=false;
  if(study!=="at")immerse(false,false);
 }
 if(["room","mobile","invite","resume"].includes(study)){
  if(!trial.entries.length){
   const given=examples[trial.seed][0];
   trial.entries.push([given,response(given)]);
  }
  trial.again=false;trial.open=study!=="resume";trial.mail=false;
 }
 drawState();renderLog();drawStill();
 if(study==="flight"&&sameScene)repeat();
}
function showScene(id="base",value=null){
 const from=mode;
 if(from!=="show"){savedTop=scrollY;backPage=from;}
 study=id;
 const samples=examplesFor(id);
 const choice=value||state.answers[id]?.[0]||(id==="base"?selected:combination(state)[id]);
 const initial=samples.find(r=>r[0]===choice)?.[0]||samples[0][0];
 const keys=samples.map(([val,name,explanation,short])=>{
  const b=document.createElement("button");
  b.type="button";b.className="ww-fw__nav";b.dataset.preview=val;
  if(id==="base"||id==="fit"){
   if(id==="base"){
    const s=document.createElement("span");s.textContent=val.toUpperCase();b.append(s);
   }
   b.append(short);
  }else b.textContent=short;
  b.setAttribute("aria-label","試看"+name);
  b.title=explanation;b.onclick=()=>prepare(val,false);
  return b;
 });
 el("compares").replaceChildren(...keys);
 mode="show";viewControls();
 put(el("notice"),"");put(el("leave"),backPage==="result"?"回到回覆":"回到題目");
 widthMode(id==="mobile");
 prepare(initial,true);toY(0);
 if(from!=="show")focus($("#compares [aria-pressed=true]"));
}
el("size").onclick=()=>{
 finishFlight();widthMode(!el("well").hasAttribute("data-narrow"));resizeStage();
};
for(const n of all("[data-manual]"))n.onclick=()=>el("help").showModal();
for(const n of all("[data-close]"))n.onclick=()=>n.closest("dialog").close();
function resizeStage(){
 if(!active())return;
 grow(opening);grow(answer);
 drawStill();
 if(trial.open)log.scrollTop=log.scrollHeight;
}
// Shrink the test stage to the visible space while a software keyboard is
// open. Do not steal scroll from the survey or resize on pinch-zoom.
let keyboardFit=null;
function keyboard(){
 const v=window.visualViewport;
 if(!v)return;
 const editing=active()&&[opening,answer].includes(document.activeElement);
 const raised=editing&&v.scale<=1.05&&innerHeight-v.height>105;
 if(keyboardFit){keyboardFit.cancel();keyboardFit=null;}
 document.body.toggleAttribute("data-writing",raised);
 if(!raised||!stage.animate)return;
 const px=Math.max(152,Math.floor(v.height-header.offsetHeight-5));
 keyboardFit=stage.animate([{height:px+"px"},{height:px+"px"}],{duration:1,fill:"both"});
 requestAnimationFrame(()=>{
  if(!keyboardFit||!active())return;
  toY(0);
 });
}
if("ResizeObserver" in window){
 const o=new ResizeObserver(resizeStage);o.observe(stage);
}
window.addEventListener("resize",resizeStage);
window.visualViewport?.addEventListener("resize",keyboard);
for(const action of ["focusin","focusout"])document.addEventListener(action,()=>requestAnimationFrame(keyboard));
