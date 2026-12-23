// Local classroom exercise. Only records in the currently filtered result
// can be selected. A record under inspection may finish leaving a filter.
function openDesk({root:desk,reach,back,refresh}){
 const one=s=>desk.querySelector(s),many=s=>Array.from(desk.querySelectorAll(s));
 const id=k=>one("#"+k),inputs=many("[data-include]"),jobs=many("[data-id]");
 const rows=new Map(jobs.map(tr=>[tr.dataset.id,tr]));
 const current=new Map(classes.map(c=>[c.id,{...c,edits:[]}]));
 const query=id("lookup"),selector=id("course"),sort=id("sort-by"),flip=id("flip");
 const filterPanel=id("filter-choices"),tags=one(".ww-find__filters"),results=id("sheet-entries");
 const card=id("class-card"),overlay=id("desk-layer"),home=id("card-anchor"),resetBox=id("clear-confirm");
 const qty=id("hold-qty"),subtract=id("subtract"),add=id("add"),submit=id("set-hold"),message=id("held-report");
 const allMatched=id("select-found"),tools=id("batch-tools"),confirm=id("mark-rows"),receipt=id("receipt");
 const line=document.createElement("tr"),cell=document.createElement("td");
 line.setAttribute("data-attached","");cell.colSpan=7;line.append(cell);
 let filter="all",pool="",up=true,active=null,selected=new Set(),matches=[],reviewing=false,undo=null;
 let fromCase=false,selectMode=false,usedSheet=false;
 const available=r=>r.limit-r.booked-r.held;
 const match=(r,k)=>k==="all"||k==="open"&&available(r)>0||k==="last"&&available(r)===1||
   k==="full"&&available(r)===0||k==="held"&&r.held>0||k==="checked"&&r.reviewed;
 const format=r=>available(r)===0?"Full":available(r)===1?"1 left":available(r)+" open";
 const text=(n,s)=>{if(n.textContent!==String(s))n.textContent=s;};
 const activeRow=()=>active?rows.get(active.id):null;
 function dots(n,r){
  const count=r.limit+"-"+r.booked+"-"+r.held;
  if(n.dataset.count===count)return;
  n.dataset.count=count;
  n.replaceChildren(...Array.from({length:r.limit},(_,i)=>{
   const dot=document.createElement("i");
   dot.dataset.dot=i<r.booked?"booked":i<r.booked+r.held?"held":"open";
   return dot;
  }));
 }
 function notice(s,yes=false){
  text(receipt,s);id("batch-result").hidden=!s;
  id("batch-result").toggleAttribute("data-done",yes);
  id("undo-check").hidden=!undo;
 }
 function picking(){
  if(desk.dataset.select==="m0"){selected.clear();reviewing=false;selectMode=false;}
  const mode=desk.dataset.select==="m1"||selectMode||selected.size>0;
  desk.toggleAttribute("data-selecting",mode);
  id("select-list").hidden=desk.dataset.select!=="m2";
  text(q("span",id("select-list")),mode?"Done":"Select");
  for(const box of inputs){
   box.checked=selected.has(box.value);
   box.disabled=!matches.some(r=>r.id===box.value);
   rows.get(box.value).toggleAttribute("data-chosen",box.checked);
  }
  allMatched.disabled=matches.length===0;
  allMatched.checked=selected.size===matches.length&&matches.length>0;
  allMatched.indeterminate=selected.size>0&&!allMatched.checked;
  tools.hidden=selected.size===0;
  const check=matches.filter(r=>selected.has(r.id)&&!r.reviewed);
  const preview=desk.dataset.batch==="a2";
  const extra=selected.size-check.length;
  if(!selected.size||!check.length)reviewing=false;
  text(id("chosen-count"),selected.size+" selected"+(extra?" · "+extra+" already checked":""));
  id("examine").hidden=!preview||reviewing||!check.length;
  confirm.hidden=!check.length||preview&&!reviewing;
  text(confirm.firstElementChild,"Mark "+check.length+" checked");
  id("check-list").hidden=!reviewing||!preview;
  q("ol",id("check-list")).replaceChildren(...check.map(r=>{
   const n=document.createElement("li");n.textContent=r.time+"　"+r.title+" · "+r.pool;return n;
  }));
 }
 function sortRows(items){
  const property=r=>sort.value==="left"?available(r):r[sort.value];
  return items.sort((a,b)=>{
   const v=property(a),w=property(b);
   return (up?1:-1)*(typeof v==="number"?v-w:v.localeCompare(w))||a.time.localeCompare(b.time);
  });
 }
 function render(){
  const words=query.value.trim().toLowerCase().split(/\s+/).filter(Boolean),records=Array.from(current.values());
  const found=records.filter(r=>(!pool||pool===r.pool)&&(!selector.value||r.title===selector.value)&&
   words.every(s=>[r.id,r.time,r.title,r.pool].join(" ").toLowerCase().includes(s)));
  for(const button of many("[data-only]")){
   const k=button.dataset.only;
   chosen(button,k===filter);text(q("b",button),found.filter(r=>match(r,k)).length);
  }
  matches=sortRows(found.filter(r=>match(r,filter)));
  const included=new Set(matches.map(r=>r.id));
  let dropped=0;
  for(const key of selected)if(!included.has(key)){selected.delete(key);dropped++;}
  if(dropped){reviewing=false;notice(dropped+(dropped===1?" selection cleared.":" selections cleared.")+" Only matching rows stay selected.");}
  id("one-left").nextSibling.nodeValue=records.filter(r=>available(r)===1).length===1?" class with one left":" classes with one left";
  text(id("remaining"),records.reduce((a,v)=>a+available(v),0));
  text(id("one-left"),records.filter(r=>available(r)===1).length);
  id("erase").hidden=!query.value;
  const filtered=!!(query.value||pool||selector.value||filter!=="all");
  id("clear-search").hidden=!filtered;
  const flags=[pool,selector.value,filter==="all"?"":q('[data-only="'+filter+'"] span').textContent].filter(Boolean);
  text(id("shown-count"),matches.length+(matches.length===1?" class":" classes")+(flags.length?" · "+flags.join(" · "):""));
  text(q("span",id("filter-open")),flags.length?"Filters ("+flags.length+")":"Filters");
  for(const n of many("[data-heading]")){
   const same=n.dataset.heading===sort.value;
   if(same)n.setAttribute("aria-sort",up?"ascending":"descending");else n.removeAttribute("aria-sort");
   text(q("span",n),same?(up?"↑":"↓"):"");
  }
  flip.setAttribute("aria-label",up?"Sort descending":"Sort ascending");
  flip.toggleAttribute("data-reverse",!up);
  const pinned=active&&!included.has(active.id);
  id("outside-filter").hidden=!pinned;
  const order=sortRows(records.slice());
  const sequence=order.map(x=>x.id).join();
  const moved=results.dataset.sequence!==sequence;
  for(const r of order){
   const tr=rows.get(r.id),left=available(r);
   tr.hidden=!included.has(r.id)&&r!==active;
   if(moved)results.append(tr);
   tr.dataset.cue=left===0?"full":left===1?"last":"open";
   tr.toggleAttribute("data-current",r===active);
   const button=q("[data-row-open]",tr);
   button.setAttribute("aria-expanded",String(r===active));
   button.setAttribute("aria-label",r.time+" "+r.title+", "+r.pool+" pool, "+format(r)+(r.reviewed?", checked":""));
   q("[data-stamp]",tr).hidden=!r.reviewed;
   text(q("[data-total]",tr),r.booked);
   text(q("[data-holds]",tr),r.held);
   text(q("[data-left]",tr),left);
   text(q("[data-label]",tr),format(r));
   text(q("[data-mobile-total]",tr),r.booked+" booked · "+r.held+" held");
   dots(q(".ww-register__dots",tr),r);
  }
  results.dataset.sequence=sequence;
  if(active&&card.parentNode===cell&&line.previousElementSibling!==activeRow())activeRow().after(line);
  const empty=!matches.length&&!active;
  id("empty-list").hidden=!empty;
  one(".ww-register__frame").hidden=empty;
  picking();refresh();
 }
 function clearFilter(){
  filter="all";pool="";query.value=selector.value="";one('input[name="pool-name"][value=""]').checked=true;
 }
 function dismiss(focus=true){
  const tr=activeRow();
  const open=overlay.open;
  if(open)overlay.close();
  if(card.parentNode!==home)home.append(card);
  line.remove();active=null;card.hidden=true;
  render();
  if(focus&&tr){
   const key=tr.hidden?query:q("[data-row-open]",tr);
   key.focus({preventScroll:true});
   if(!inlineDesk())key.scrollIntoView({block:"nearest",behavior:"instant"});
  }
 }
 function validate(flag=true){
  if(!active)return false;
  const left=available(active),n=Number(qty.value),ok=/^\d+$/.test(qty.value.trim())&&n>=1&&n<=left;
  subtract.disabled=ok&&n===1;add.disabled=ok&&n===left;
  text(submit.firstElementChild,ok&&n>1?"Hold "+n+" places":"Hold one place");
  const warn=flag&&!ok&&left;
  qty.setAttribute("aria-invalid",warn?"true":"false");
  text(id("hold-qty-tip"),warn?(left===1?"Only one place remains. Enter 1.":"Enter a whole number from 1 to "+left+"."):
   left===1?"There is one place left.":left+" places available.");
  return ok;
 }
 function cardState(words="",done=false){
  const r=active,left=available(r);
  text(id("arrival-id"),r.id+" · "+r.pool+" pool");text(id("arrival-name"),r.time+"　"+r.title);
  text(id("open-count"),left);text(id("open-count").nextElementSibling,left===1?"place left":"places left");
  dots(id("map"),r);
  for(const [key,value] of [["capacity",r.limit],["booked",r.booked],["held",r.held]])text(id(key),value);
  one("[data-hold-editor]").hidden=!left;id("no-space").hidden=!!left||done;
  id("undo-hold").hidden=r.edits.length===0;
  id("return-case").hidden=!fromCase;
  text(message,words);message.toggleAttribute("data-done",done);
  qty.value="1";qty.dataset.wwMax=String(left);validate(false);
 }
 const inlineDesk=()=>review&&!desk.closest("#combined[open]");
 function place(scroll){
  const sheet=desk.dataset.inspect==="o2";
  if(!sheet&&overlay.open)overlay.close();
  if(sheet){line.remove();overlay.append(card);}
  else {cell.append(card);activeRow().after(line);}
  card.hidden=false;
  if(sheet&&!overlay.open)overlay.showModal();
  if(sheet)overlay.scrollTop=0;
  usedSheet=sheet;
  if(scroll){
   if(sheet||inlineDesk())id("arrival-name").focus({preventScroll:true});
   else reach(activeRow(),id("arrival-name"),12);
   if(!sheet&&inlineDesk())card.scrollIntoView({block:"nearest",behavior:"instant"});
  }
 }
 function open(at,link=false,scroll=true){
  const record=classes.find(r=>r.time===at||r.id===at);if(!record)return;
  if(active)dismiss(false);
  active=current.get(record.id);
  fromCase=link;
  cardState();render();place(scroll);
 }
 function commit(){
  if(!active||!available(active))return;
  if(!validate()){qty.focus();return;}
  const n=Number(qty.value);
  active.edits.push(n);active.held+=n;
  render();cardState("Held "+n+(n===1?" place":" places")+" at "+active.time+". "+format(active)+".",true);
  if(!available(active))message.focus({preventScroll:true});
 }
 id("undo-hold").onclick=()=>{
  if(!active?.edits.length)return;
  const n=active.edits.pop();active.held-=n;
  render();cardState("Hold undone. "+format(active)+".");
  if(!active.edits.length)submit.focus({preventScroll:true});
 };
 id("return-case").onclick=()=>{dismiss(false);back();};
 id("close-class").onclick=()=>dismiss();
 overlay.addEventListener("cancel",e=>{e.preventDefault();dismiss();});
 overlay.addEventListener("close",()=>{if(active&&usedSheet&&!overlay.open&&card.parentNode===overlay)dismiss();});
 desk.addEventListener("keydown",e=>{
  if(e.isComposing||e.key!=="Escape")return;
  if(e.target===query&&query.value){e.stopPropagation();e.preventDefault();query.value="";filterChanged();return;}
  if(active){e.preventDefault();e.stopPropagation();dismiss();}
 });
 for(const tr of jobs){
  tr.addEventListener("click",e=>{
   if(e.target.closest(".ww-register__check"))return;
   const same=active?.id===tr.dataset.id;if(same)dismiss();else open(tr.dataset.id);
  });
 }
 function filterChanged(){
  if(active)dismiss(false);
  reviewing=false;render();
 }
 for(const n of many("[data-only]"))n.onclick=()=>{filter=n.dataset.only;filterChanged();};
 query.oninput=selector.onchange=filterChanged;
 for(const n of many('[name="pool-name"]'))n.onchange=()=>{pool=n.value;filterChanged();};
 query.onkeydown=e=>{
  if(e.key==="Enter"&&!e.isComposing){e.preventDefault();if(matches.length)q("[data-row-open]",rows.get(matches[0].id)).focus();}
 };
 id("erase").onclick=()=>{query.value="";filterChanged();query.focus();};
 id("restore-list").onclick=id("clear-search").onclick=()=>{clearFilter();filterChanged();query.focus();};
 id("filter-open").onclick=()=>{
  const expand=id("filter-open").getAttribute("aria-expanded")!=="true";
  id("filter-open").setAttribute("aria-expanded",String(expand));
  layoutFilters();
 };
 sort.onchange=()=>{up=true;filterChanged();};
 flip.onclick=()=>{up=!up;filterChanged();};
 for(const h of many("[data-heading]"))q("button",h).onclick=()=>{
  up=sort.value!==h.dataset.heading||!up;sort.value=h.dataset.heading;filterChanged();
 };
 for(const box of inputs)box.onchange=()=>{
  if(box.checked)selected.add(box.value);else selected.delete(box.value);
  reviewing=false;picking();
 };
 allMatched.onchange=()=>{
  selected=new Set(allMatched.checked?matches.map(x=>x.id):[]);
  reviewing=false;picking();
 };
 id("select-list").onclick=()=>{
  if(selectMode||selected.size){selectMode=false;selected.clear();}else selectMode=true;
  reviewing=false;picking();
 };
 id("examine").onclick=()=>{reviewing=true;picking();confirm.focus();};
 id("drop-rows").onclick=()=>{selected.clear();reviewing=false;picking();allMatched.focus();};
 confirm.onclick=()=>{
  if(desk.dataset.batch==="a2"&&!reviewing)return;
  const chosen=matches.filter(r=>selected.has(r.id)&&!r.reviewed);
  if(!chosen.length)return;
  for(const r of chosen)r.reviewed=true;
  undo=chosen;selected.clear();reviewing=false;
  notice("Checked "+chosen.length+(chosen.length===1?" class.":" classes."),true);
  render();receipt.focus({preventScroll:true});
 };
 id("undo-check").onclick=()=>{
  if(!undo)return;
  for(const r of undo)r.reviewed=false;
  undo=null;notice("Previous checks restored.");render();receipt.focus({preventScroll:true});
 };
 submit.onclick=commit;
 qty.onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing){e.preventDefault();commit();}};
 qty.oninput=()=>validate(qty.getAttribute("aria-invalid")==="true");
 qty.onblur=()=>validate();
 function layoutFilters(){
  const fold=desk.dataset.filters==="z2",on=fold||desk.clientWidth<760;
  const expanded=id("filter-open").getAttribute("aria-expanded")==="true";
  id("filter-open").hidden=!on;
  filterPanel.hidden=on&&!expanded;
  tags.hidden=fold&&!expanded;
 }
 let sizeFrame=0;
 new ResizeObserver(()=>{
  if(sizeFrame)return;
  sizeFrame=requestAnimationFrame(()=>{sizeFrame=0;layoutFilters();});
 }).observe(desk);
 function style(values){
  for(const k of ["list","filters","inspect","select","batch"])if(values[k])desk.dataset[k]=values[k];
  layoutFilters();
  if(active&&usedSheet!==(desk.dataset.inspect==="o2"))dismiss(false);
  if(desk.dataset.batch==="a1")reviewing=false;
  picking();
 }
 function reset(){
  if(active)dismiss(false);
  for(const r of classes)current.set(r.id,{...r,edits:[]});
  clearFilter();sort.value="time";up=true;reviewing=false;undo=null;selectMode=false;selected.clear();
  id("count-guide").open=false;resetBox.hidden=true;
  id("filter-open").setAttribute("aria-expanded","false");
  notice("");style({});render();
 }
 id("reset-desk").onclick=()=>{resetBox.hidden=false;id("keep-day").focus();};
 id("keep-day").onclick=()=>{resetBox.hidden=true;id("reset-desk").focus();};
 id("clear-day").onclick=()=>{reset();id("desk-title").focus();};
 desk.setAttribute("data-active","");reset();
 return {open,style,reset,dismiss,selected:()=>selected.size,refresh:layoutFilters,
  sample(kind){
   if(active)dismiss(false);
   clearFilter();
   selected.clear();selectMode=false;reviewing=false;notice("");
   id("filter-open").setAttribute("aria-expanded","false");
   sort.value="time";up=true;
   if(kind!=="filters")selector.value="Front crawl";
   render();layoutFilters();
  },
  seed(){
  if(!selected.size&&desk.dataset.select!=="m0"){
   selectMode=true;
   for(const r of matches.filter(v=>!v.reviewed).slice(0,2))selected.add(r.id);
   picking();
  }
 }};
}
