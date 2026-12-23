const host=()=>root.closest("#combined[open]");
const inline=()=>embedded&&!host();
const box=()=>host()||window;
const offset=()=>host()?host().scrollTop:scrollY;
const pages=Object.fromEntries(["index","case","essay","desk","short-note","pass","shift","manual","papers"].map(k=>[k,id(k)]));
const currentView=()=>view;
const lastOffset=k=>view===k?offset():memory[k]||0;
const area=k=>["case","essay","short-note","pass"].includes(k)?"index":k==="shift"?"desk":k;
const memory=Object.create(null);
const scroll=y=>{if(!inline())box().scrollTo({top:Math.max(0,y),behavior:"instant"});};
function resetCopy(section){
 for(const n of all("[data-copy-kind]",section)){
  one("label",n).hidden=true;one("textarea",n).value="";set(one("small",n),"");
 }
}
function copyState(){
 for(const key of all("[data-copy12]"))key.onclick=async()=>{
  const group=key.closest("[data-copy-kind]");
  const kind=group.dataset.copyKind;
  const value=kind==="intro"?id("short-message").textContent:kind==="shift"?id("shift-memo").textContent:kind==="path"?id("manual-path").textContent:id("manual-code").textContent;
  const state=one("small",group),tip=one("label",group),t=one("textarea",group);
  if(!value)return;
  try{await navigator.clipboard.writeText(value);set(state,"Copied.");tip.hidden=true;}
  catch{
   tip.hidden=false;t.value=value;t.focus();t.select();t.setSelectionRange(0,t.value.length);
   set(state,"Selected. Use Copy on your device.");
  }
 };
}
let view="",lastTrigger=null,backTo=null;
function attributes(values){for(const [k,v] of Object.entries(values))root.dataset[k]=v;}
attributes(choices);
root.dataset.online="";
for(const btn of all("[data-erase]")){
 const input=id(btn.dataset.erase);btn.id="erase-"+input.id;
 btn.onclick=()=>{input.value="";input.dispatchEvent(new Event("input",{bubbles:true}));input.focus();};
}
const shelf=library(),workshop=shiftDesk(),manual=makeGuide(),print=printRoom();
copyState();
function doPage(k){
 root.dataset.page=k;
 for(const [name,n] of Object.entries(pages))n.hidden=k!==name;
 for(const a of all(".ww-book__nav [data-page]")){
  if(a.dataset.page===area(k))a.setAttribute("aria-current","page");
  else a.removeAttribute("aria-current");
 }
 const reading=k==="case"||k==="essay";
 one(".ww-chapter-strip").hidden=!reading;
 id("book-menu").hidden=true;id("show-chapters").setAttribute("aria-expanded","false");
 view=k;
}
function syncRoom(k){
 if(view&&!inline())memory[view]=offset();
 doPage(k);
}
function show(k,opts={}){
 if(!Object.hasOwn(pages,k)&&records.some(d=>d.id===k)){
  shelf.brief(k);k="short-note";
 }
 if(!Object.hasOwn(pages,k))k="index";
 if(view&&!inline()&&!opts.quiet){
  if(["case","essay"].includes(view))shelf.watch();
  memory[view]=offset();
 }
 if(id("desk-layer").open)journal.roster.dismiss(false);
 if(["case","essay","desk"].includes(k))journal.open(k,{scroll:false});
 doPage(k);
 if(k==="index")shelf.refresh();
 if(k==="pass"){if(opts.article)shelf.refreshPass(opts.article);else shelf.compose();}
 if(k==="desk")journal.roster.refresh();
 if(k==="manual")manual.draw();
 if(k==="papers")print.refresh();
 if(k==="shift"){workshop.enter();workshop.refresh();}
 if(!opts.quiet){
  const y=opts.restore??(opts.back?memory[k]:0);
  const dest=opts.back&&lastTrigger?.isConnected&&lastTrigger.getClientRects().length?lastTrigger:
   y?one(".ww-book__nav [aria-current]"):one("h1",pages[k]);
  if(dest&&opts.focus!==false)dest.focus({preventScroll:true});
  scroll(y||0);
 }
 journal.refresh();
}
function request(k,opts={}){
 if(inline()){expand(k,opts);return;}
 const old=view;
 const hash=opts.article?"pass-"+opts.article:k;
 if(!embedded&&old!==k)try{history.pushState({page:k},"","#"+hash);}catch{}
 if(opts.trigger)lastTrigger=opts.trigger;
 if(old==="index"&&k!=="index")backTo=old;
 show(k,{...opts,back:opts.back??(k==="index"&&old!=="index"&&backTo==="index")});
 if(opts.section)journal.go("#"+opts.section);
 if(opts.classTime)journal.roster.open(opts.classTime,false);
}
for(const b of all("[data-page]")){
 if(!b.matches("a,button"))continue;
 b.addEventListener("click",e=>{
  e.preventDefault();e.stopPropagation();request(b.dataset.page);
 });
}
id("read-top").onclick=()=>{scroll(0);one(".ww-book__nav [aria-current]").focus({preventScroll:true});};
function reset(){
 shelf.reset();workshop.reset();journal.reset();manual.reset();print.reset();resetCopy(root);
 for(const k of Object.keys(memory))delete memory[k];
 lastTrigger=backTo=null;
}
function apply(values){
 attributes(values);shelf.refresh();manual.draw();print.refresh();workshop.refresh();
 if(view==="pass")shelf.compose();
}
function sample(task,values){
 attributes(values);root.dataset.peek=task;
 const k=tasks[task]||"index";
 if(k==="index"){shelf.clear();shelf.sample(task);}
 if(k==="pass")shelf.refreshPass();
 if(k==="shift")workshop.pick(task,true);
 if(k==="manual")manual.sample(task);
 if(k==="papers")print.sample(task);
 show(k,{quiet:true});
}
const tasks={shelf:"index",find:"index",trail:"index",jacket:"pass",intro:"pass",
 loading:"shift",empty:"shift",lost:"shift",race:"shift",partial:"shift",handover:"shift",
 lookup:"manual",recipe:"manual",snippet:"manual",migration:"manual",
 meeting:"papers",cover:"papers",plan:"papers",estimate:"papers",header:"papers",sign:"papers"};
function explore(k,options={}){
 delete root.dataset.peek;
 show(k||view,{...options,quiet:false,focus:false});
 if(options.section)journal.go("#"+options.section);
 if(options.classTime)journal.roster.open(options.classTime,false);
}
function start(first){
 function route(options){
  const hash=location.hash.slice(1);
  if(hash.startsWith("pass-")&&records.some(d=>d.id===hash.slice(5))){
   show("pass",{...options,article:hash.slice(5)});
  }else show(hash||first,options);
 }
 if(embedded)show(first,{focus:false});
 else{
  window.addEventListener("popstate",()=>route({back:true}));
  route({focus:false});
 }
}
shelf.reset();
return {start,request,show,apply,reset,sample,explore,shelf,workshop,manual,print,journal,
 get page(){return view;},refresh:()=>{journal.refresh();print.fit();},
 closing:()=>{if(id("desk-layer").open)journal.roster.dismiss(false);}};
