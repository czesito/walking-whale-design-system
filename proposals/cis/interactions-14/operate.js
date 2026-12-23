const one=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>Array.from(r.querySelectorAll(s)),id=s=>document.getElementById(s);
const write=(el,s)=>{if(el.textContent!==s)el.textContent=s;};
const say=(el,s,success=false)=>{write(el,s);el.toggleAttribute("data-done",success);};
let hasNotes=false;
function openSheet(d,button,where){
 if(d.open)return;
 d.returnTo=button||document.activeElement;
 d.showModal(); d.scrollTop=0;
 if(where)where.focus({preventScroll:true});
}
for(const d of all("dialog.ww-docket")){
 d.addEventListener("click",e=>{
   if(e.target.closest("[data-dismiss]")){d.close();return;}
   if(e.target!==d)return;
   const b=d.getBoundingClientRect();
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close();
 });
 d.addEventListener("close",()=>{
   const go=d.returnTo;
   if(go&&!go.disabled&&go.getClientRects().length)go.focus({preventScroll:true});
   d.returnTo=null;
 });
}
const levelButtons=all("[data-part]",id("services"));
const servicePlate=id("column");
function applyLayer(){
 const n=Number(servicePlate.dataset.wwActive||0);
 levelButtons.forEach((b,i)=>{
  b.setAttribute("aria-expanded",String(n===i));id("level-"+i).hidden=n!==i;
 });
}
for(const b of levelButtons)b.onclick=()=>{
 if(b.getAttribute("aria-expanded")==="true"){
   b.setAttribute("aria-expanded","false");
   id(b.getAttribute("aria-controls")).hidden=true;
   return;
 }
 all("[data-ww-pick]",servicePlate)[+b.dataset.part].click();
 applyLayer();
};
new MutationObserver(applyLayer).observe(servicePlate,{attributes:true,attributeFilter:["data-ww-active"]});applyLayer();
const scenes=all("button[data-scene]"),experiment=id("experiment");
let source=null;
function closeExample(){
 experiment.hidden=true;
 for(const n of scenes)n.setAttribute("aria-expanded","false");
 if(source){source.focus({preventScroll:true});source.scrollIntoView({block:"center",behavior:"instant"});}
}
function openExample(i,button=scenes[i]){
 if(!experiment.hidden&&button===source&&button.getAttribute("aria-expanded")==="true"){closeExample();return;}
 source=button;experiment.hidden=false;
 for(const [j,k] of ["register","archive-preview","table-preview"].entries()){
   id(k).hidden=i!==j;
   scenes[j].setAttribute("aria-expanded",String(j===i));
 }
 if(matchMedia("(max-width:760px)").matches)scenes[i].closest("article").after(experiment);
 else one(".ww-cuts").after(experiment);
 jump(experiment);
}
for(const i of [0,1,2])scenes[i].onclick=()=>openExample(i);
id("close-experiment").onclick=closeExample;
function placement(){
 if(!experiment.hidden&&source){
  const i=scenes.findIndex(b=>b.getAttribute("aria-expanded")==="true");
  if(i<0)return;
  if(matchMedia("(max-width:760px)").matches)scenes[i].closest("article").after(experiment);
  else one(".ww-cuts").after(experiment);
 }
}
matchMedia("(max-width:760px)").addEventListener?.("change",placement);
for(const b of all("[data-archive]"))b.addEventListener("ww:toggle",()=>write(id("path"),b.dataset.archive==="artist"?"陳安　／　1986 年作品目錄":"《山與海之間》　／　第 7 件展品"));
for(const b of all("[data-layout]"))b.addEventListener("ww:toggle",()=>{
 const apart=b.dataset.layout==="apart";id("seating").toggleAttribute("data-apart",apart);
 write(id("table-say"),apart?"兩桌之間要留走道。先問客人能不能分桌坐。":"兩張桌子可以併起來。這一家人能坐在一起。");
});
const trial=id("register"),slots=all("[data-slot]",trial);
const filter=id("condition-list"),search=id("search"),rowStatus=id("register-state");
const detail=id("booking"),quantity=id("quantity"),form=id("reservation"),commit=id("commit"),notice=id("booking-notice");
const firstCounts=slots.map(b=>all('[data-place="open"]',b).length),slotNames=slots.map(b=>b.children[0].textContent+" "+b.children[1].textContent);
let counts=firstCounts.slice(),held=null,waiting=null,current=2,pending=false,version=0,refreshing=false;
const filterBy=()=>one("input:checked",filter).value;
function flagBusy(button,value,normal,busy){
 button.setAttribute("aria-busy",String(value));button.setAttribute("aria-disabled",String(value));
 write(one("span",button),value?busy:normal);
}
function updateList(){
 const f=filterBy(),query=search.value.trim().replace("：",":");
 let visible=0;
 for(const [i,b] of slots.entries()){
  const n=counts[i],match=slotNames[i].includes(query)&&(f==="all"||(f==="open"?n>0:n===1));
  b.hidden=!match;if(match)visible++;
  b.disabled=refreshing||pending||!!waiting||!!held;
  const qty=held?.i===i?held.qty:0;
  for(const [j,tick] of all("i",b).entries())tick.dataset.place=j>=8-n?"open":j>=8-n-qty?"held":"full";
  write(one("[data-capacity]",b),n?"剩 "+n+" 位":"額滿");
  b.setAttribute("aria-label",slotNames[i]+"，"+(n?"剩 "+n+" 位":"額滿")+(qty?"，已暫留 "+qty+" 位":""));
 }
 id("undo").hidden=!held;
 id("restart").disabled=pending||refreshing;
 id("refresh").disabled=pending||!!waiting||!!held||refreshing;
 id("no-slots").hidden=visible!==0;
 id("drop-filter").hidden=f==="all";id("drop-phrase").hidden=!query;
 id("nearby").hidden=held!==null||!!waiting||!counts[1]||refreshing||pending;
 write(id("result-total"),(f==="all"?"":f==="last"?"剩一位　／　":"有名額　／　")+visible+" 個時段"+(refreshing?"，保留上次結果，正在核對":""));
}
id("conditions").onclick=()=>{
 filter.hidden=!filter.hidden;id("conditions").setAttribute("aria-expanded",String(!filter.hidden));
};
search.oninput=filter.onchange=updateList;
id("drop-phrase").onclick=()=>{search.value="";updateList();search.focus();};
id("drop-filter").onclick=()=>{one("[value=all]",filter).checked=true;updateList();id("conditions").focus();};
id("nearby").onclick=()=>{search.value="鋼琴";one("[value=all]",filter).checked=true;updateList();slots[1].focus();};
id("refresh").onclick=()=>{
 const stamp=++version;refreshing=true;updateList();
 say(rowStatus,"剛才的名額仍可讀，核對完再暫留。");
 setTimeout(()=>{if(stamp!==version)return;refreshing=false;updateList();say(rowStatus,"已核對，名額沒有變動。",true);},900);
};
function startOver(){
 ++version;counts=firstCounts.slice();waiting=held=null;pending=refreshing=false;
 search.value="";one("[value=all]",filter).checked=true;
 one("input[value=normal]",trial).checked=true;
 id("lookup-hold").hidden=true;filter.hidden=true;id("conditions").setAttribute("aria-expanded","false");
 say(rowStatus,"示例已重設。");updateList();
}
id("restart").onclick=startOver;
id("undo").onclick=()=>{
 if(!held)return;
 const {i,qty}=held;counts[i]+=qty;held=null;say(rowStatus,"已復原。"+slotNames[i]+" 還有 "+counts[i]+" 位。",true);
 updateList();(slots[i].hidden?id("restart"):slots[i]).focus({preventScroll:true});
};
const fullDigits=value=>value.trim().replace(/[０-９]/g,d=>String(d.charCodeAt(0)-0xff10));
function checkNumber(explicit){
 const input=fullDigits(quantity.value);
 const ok=/^[1-9]\d*$/.test(input)&&Number(input)<=counts[current];
 const hint=counts[current]===1?"此時段只剩 1 位。":"可暫留 1 至 "+counts[current]+" 位。";
 if(explicit||ok||quantity.getAttribute("aria-invalid")==="true"){
   quantity.setAttribute("aria-invalid",String(!ok));
   write(id("count-help"),ok?hint:/^[1-9]\d*$/.test(input)?"人數超過可用名額。"+hint:"請輸入正整數。"+hint);
 }
 return ok;
}
quantity.oninput=()=>checkNumber(false);
function book(i){
 if(pending||waiting||refreshing||held)return;
 current=i;
 write(id("reservation-title"),slotNames[i]);
 write(id("reservation-info"),counts[i]?"開啟時剩 "+counts[i]+" 位。本頁只作操作示意。":"這個時段已額滿。請回到課表選擇其他時段。");
 form.hidden=!counts[i];
 quantity.disabled=false;quantity.value="1";quantity.dataset.wwMax=String(counts[i]);
 quantity.dispatchEvent(new Event("input",{bubbles:true}));
 checkNumber(true);flagBusy(commit,false,"確認暫留","正在核對");
 detail.setAttribute("aria-describedby","reservation-info");id("reservation-info").hidden=false;say(notice,"");id("back-register").hidden=!!counts[i];id("reconcile").hidden=true;one("details",detail).open=false;
 openSheet(detail,slots[i],one("[data-dismiss]",detail));
}
for(const [i,b] of slots.entries())b.onclick=()=>book(i);
function finalise(i,qty,recovered){
 counts[i]-=qty;held={i,qty};waiting=null;
 const result=counts[i]?"還有 "+counts[i]+" 位。":"已額滿。";
 const text=(recovered?"原紀錄已成立，只計一次。":"已暫留 "+qty+" 位。")+slotNames[i]+" "+result;
 say(rowStatus,text,true);say(notice,text,true);
 id("lookup-hold").hidden=true;id("reconcile").hidden=true;
 id("back-register").hidden=false;updateList();
 if(detail.open){notice.focus({preventScroll:true});detail.returnTo=id("undo");}
}
id("check-original").onclick=()=>{
 if(!waiting)return;
 finalise(waiting.i,waiting.qty,true);
};
id("lookup-hold").onclick=()=>openSheet(detail,id("lookup-hold"),id("check-original"));
form.onsubmit=e=>{
 e.preventDefault();
 if(pending||waiting||held||!counts[current]||form.hidden)return;
 if(!checkNumber(true)){quantity.focus();quantity.select();return;}
 const i=current,qty=Number(fullDigits(quantity.value)),mode=one("input[name=exception]:checked",trial).value,stamp=++version;
 pending=true;flagBusy(commit,true,"確認暫留","正在核對");
 quantity.disabled=true;
 say(notice,"正在核對原本的 "+counts[i]+" 個名額。");
 say(rowStatus,"正在核對 "+slotNames[i]+"，底下保留前次結果。");
 updateList();
 setTimeout(()=>{
   if(stamp!==version)return;
   pending=false;form.hidden=true;id("reservation-info").hidden=true;detail.setAttribute("aria-describedby","booking-notice");quantity.disabled=false;flagBusy(commit,false,"確認暫留","正在核對");
   one("input[value=normal]",trial).checked=true;
   if(mode==="lost"){
     waiting={i,qty};const text="暫留編號 017 尚未收到回覆。請先查原紀錄。";
     say(notice,text);say(rowStatus,text);id("reconcile").hidden=false;id("lookup-hold").hidden=false;
     if(detail.open){detail.returnTo=id("lookup-hold");id("check-original").focus({preventScroll:true});}
   }else if(mode==="taken"){
     const was=counts[i];counts[i]=0;
     const text="開啟時剩 "+was+" 位，現在剩 0 位。另一位同事已訂走，本次沒有暫留。";
     say(notice,text);say(rowStatus,text);id("back-register").hidden=false;
     if(detail.open){detail.returnTo=id("restart");notice.focus({preventScroll:true});}
   }else finalise(i,qty,false);
   updateList();
 },760);
};
updateList();
const summary="按下確認之前\nWalking Whale　工作手記\n\n共享名單除了剩餘名額，還要讓接班的人知道前一位同事的承諾。\n\n如果換成您，會怎麼交代這個暫留的位置？";
id("take-note").onclick=async()=>{
 const box=id("copy-note"),field=one("textarea",box);
 try{await navigator.clipboard.writeText(summary);box.hidden=true;say(id("note-reply"),"已複製摘要與問題。",true);}
 catch{box.hidden=false;field.value=summary;field.focus();field.select();field.setSelectionRange(0,summary.length);say(id("note-reply"),"已選取，請用裝置的複製功能。");}
};
