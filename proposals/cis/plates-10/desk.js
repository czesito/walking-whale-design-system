function proofDesk(root){
 const q=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s));
 const search=q("#find-proof"),list=all("[data-file]"),group=q("#found");
 const resetFilter=q("#all-proofs"),clear=q("#clear-proof"),hint=q("#copies-hint");
 const stocks=all("#stocks input"),stock=q("#paper-kind"),crosses=q("#crosses"),memo=q("#instructions"),amount=q("#copies");
 const fail=q("#interrupt"),save=q("#save-proof"),undo=q("#undo"),phase=q("#phase"),text=q("#message");
 const buttons=[q("#less"),q("#more")],holder=q(".ww-desk__fields");
 const info=list.map(b=>[b.querySelector(".ww-desk__folio").textContent,b.querySelector(".ww-desk__label").textContent]);
 const count=q("#matches"),empty=q("#empty-found"),defaultHint=hint.textContent,ready=text.textContent;
 const vanilla=()=>info.map((_,i)=>({count:String([24,6,2,4][i]),stock:i%3,registered:i!==3,note:""}));
 let edition=0,records=vanilla(),drafts=vanilla(),history=[],busy=false,saveTimer=0,lookup=0;
 const read=()=>({count:amount.value,stock:+stock.value,registered:crosses.checked,note:memo.value});
 const put=(node,string)=>{if(node.textContent!==string)node.textContent=string;};
 const invalid=()=>!/^\d+$/.test(amount.value.trim())||Number(amount.value)<1||Number(amount.value)>50;
 const test=()=>{
  const bad=invalid();
  amount.setAttribute("aria-invalid",String(bad));
  put(hint,bad?(!amount.value.trim()?"Enter the number of copies you need.":"Use a whole number between 1 and 50."):defaultHint);
  return !bad;
 };
 function limits(){
  buttons[0].disabled=!invalid()&&+amount.value<=1;
  buttons[1].disabled=!invalid()&&+amount.value>=50;
 }
 function show(mode,title,message){
  root.dataset.phase=mode;put(phase,title);put(text,message);
  put(save.firstElementChild,mode==="pending"?"Saving…":mode==="failed"?"Try again":"Save proof");
  save.setAttribute("aria-disabled",String(busy));save.setAttribute("aria-busy",String(busy));
  undo.hidden=busy||!history[edition]||mode==="editing"||mode==="failed";
 }
 function edit(){
  if(busy)return;
  drafts[edition]=read();
  if(amount.getAttribute("aria-invalid")==="true"&&!invalid())test();
  limits();
  show("editing","Unsaved changes","Save this proof to keep your changes on this page.");
 }
 function choose(i){
  if(busy)return;
  edition=i;
  const {count,stock:k,registered,note}=drafts[i];
  amount.value=count;stock.value=String(k);stocks[k].checked=true;
  crosses.checked=registered;memo.value=note;
  amount.removeAttribute("aria-invalid");put(hint,defaultHint);limits();
  put(q(".ww-desk__edit .ww-desk__folio"),"Proof "+info[i][0]);
  put(q(".ww-desk__edit h3"),info[i][1]);
  list.forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)));
  if(JSON.stringify(read())!==JSON.stringify(records[i]))edit();else show("ready","Ready",ready);
 }
 function filter(delay=0){
  clearTimeout(lookup);
  const word=search.value.trim().toLowerCase();
  clear.hidden=!search.value;
  resetFilter.hidden=!search.value;
  function match(){
   const found=info.map(pair=>pair.join(" ").toLowerCase().includes(word));
   const total=found.filter(Boolean).length;
   group.setAttribute("aria-busy","false");
   list.forEach((b,i)=>b.hidden=!found[i]);
   empty.hidden=total>0;group.hidden=total===0;
   put(count,total===0?"No proofs found":total+(total>1?" proofs":" proof"));
  }
  if(!delay||!word){match();return;}
  group.setAttribute("aria-busy","true");put(count,"Looking through proofs…");
  lookup=setTimeout(match,delay);
 }
 function lock(value){
  busy=value;holder.disabled=value;
  for(const b of list)b.disabled=value;
 }
 function receipt(record){
  return info[edition][1]+" · "+record.count+(+record.count===1?" copy":" copies")+" · "+stocks[record.stock].closest("label").lastElementChild.firstChild.textContent+
   (record.registered?" · With marks":" · No marks");
 }
 function saveNow(){
  if(busy)return;
  if(!test()){
   amount.focus();
   show("editing","Check copies","Your other choices are still here.");return;
  }
  const current=read(),simulate=fail.checked;
  current.count=String(+current.count);amount.value=current.count;drafts[edition]=current;
  fail.checked=false;
  lock(true);show("pending","Saving proof","Keeping a copy on this page…");
  saveTimer=setTimeout(()=>{
   lock(false);
   if(simulate){
    show("failed","Proof not saved","The test interruption ended. Your changes are here. Try again.");return;
   }
   history[edition]=records[edition];records[edition]={...current};
   show("saved","Saved on this page",receipt(current));
  },960);
 }
 function restore(){
  if(!history[edition]||busy)return;
  records[edition]=history[edition];history[edition]=null;
  drafts[edition]={...records[edition]};choose(edition);
  show("undone","Previous proof restored",receipt(records[edition]));
  save.focus({preventScroll:true});
 }
 function reset(){
  clearTimeout(saveTimer);clearTimeout(lookup);lock(false);
  records=vanilla();drafts=vanilla();history=[];search.value="";fail.checked=false;filter();choose(0);
 }
 function style(values){
  for(const id of ["search","paper","amount","response"])root.dataset[id]=values[id];
  q("#stocks").hidden=values.paper==="p3";q("#stock-select").hidden=values.paper!=="p3";
  buttons.forEach(b=>b.hidden=values.amount==="q1");
 }
 const openFocus=()=>{search.value="";filter();search.focus();};
 list.forEach((b,i)=>b.onclick=()=>choose(i));
 clear.onclick=resetFilter.onclick=openFocus;
 search.oninput=()=>filter(320);
 search.addEventListener("keydown",e=>{
  if(e.isComposing)return;
  if(e.key==="Enter"){
   e.preventDefault();filter();const first=list.find(b=>!b.hidden);if(first)first.focus();
  }else if(e.key==="Escape"&&search.value){e.stopPropagation();e.preventDefault();openFocus();}
 });
 stocks.forEach((b,i)=>b.onchange=()=>{stock.value=String(i);edit();});
 stock.onchange=()=>{stocks[+stock.value].checked=true;edit();};
 buttons.forEach((b,i)=>b.onclick=()=>{
  amount.value=String(invalid()?1:Math.max(1,Math.min(50,+amount.value+(i?1:-1))));edit();test();
 });
 memo.oninput=crosses.onchange=amount.oninput=edit;
 amount.onblur=test;
 amount.addEventListener("keydown",e=>{
  if(!e.isComposing&&e.key==="Enter"){e.preventDefault();saveNow();}
 });
 save.onclick=saveNow;undo.onclick=restore;
 reset();root.hidden=false;
 function showFin(){
  if(busy)return;
  search.value="";filter();choose(2);
 }
 return {reset,style,save:saveNow,showFin};
}
