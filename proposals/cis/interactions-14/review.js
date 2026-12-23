const guide=id("guide"),answer=id("questions"),rail=id("rail"),box=id("result"),flow=id("flow");
const wrap=one(".ww-guidebook__page",answer),memoField=k=>id("note-"+k),topic=k=>id("q-"+k);
let draft=newDraft(),state=recalculate(draft),at=state.visible[0],preview=false,showingType="a";
const updateText=(n,s)=>{if(n.textContent!==s)n.textContent=s;};
function fonts(k,announce=true) {
 showingType=k;
 document.body.dataset.type=k;
 for(const b of all("[data-face]"))b.setAttribute("aria-pressed",String(b.dataset.face===k));
 const title=variants.find(d=>d[0]===k)[1];
 for(const n of all("[data-preview]"))updateText(n,"正在試看 "+title);
 if(announce)updateText(id("type-changed"),"已切換為"+title+"，不影響回覆。");
 document.fonts.ready.then(fitStage);
}
for(const b of all("[data-face]"))b.onclick=()=>{fonts(b.dataset.face);if(b.classList.contains("ww-guide__sample"))guide.close();};
function openGuide(){
 openSheet(guide,id("try"),one("[data-dismiss]",guide));
 one(".ww-guidebook__page",guide).scrollTop=0;
 one("#hold").disabled=brush.disabled;
 one("#hold").setAttribute("aria-pressed",String(still));
 write(one("#hold"),one("span",brush).textContent);
}
function closeThen(a,callback){
 a.returnTo=null;
 a.addEventListener("close",()=>requestAnimationFrame(callback),{once:true});
 a.close();
}
id("try").onclick=openGuide;
id("answer").onclick=()=>questionAt(at);
one("[data-fill]",guide).onclick=()=>closeThen(guide,()=>questionAt(at));
for(const b of all("[data-try]"))b.onclick=()=>closeThen(answer,openGuide);
for(const b of all("[data-go]"))b.onclick=()=>{
 closeThen(guide,()=>{
   if(b.dataset.go==="register"){
    if(experiment.hidden||id("register").hidden)openExample(0);else jump(experiment);
   }else jump(id(b.dataset.go));
 });
};
for(const b of all("[data-locate]"))b.onclick=()=>{
 const n=id(b.dataset.locate),body=one(".ww-guidebook__page",guide);
 if(n.tagName==="DETAILS")n.open=true;
 (n.tagName==="DETAILS"?one("summary",n):n).focus({preventScroll:true});
 body.scrollTop+=n.getBoundingClientRect().top-body.getBoundingClientRect().top-5;
};
const libraryRows=all("[data-widget]",guide);
id("part-filter").oninput=e=>{
 const q=e.target.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
 let count=0;
 for(const n of libraryRows){
  n.hidden=!q.every(t=>(n.dataset.widget+" "+n.textContent).toLowerCase().includes(t));
  if(!n.hidden)count++;
 }
 for(const g of all("[data-family]",guide))g.hidden=!one("[data-widget]:not([hidden])",g);
 write(id("remain"),count?count+" / 44 項":"沒有符合的項目，請換個名稱再試。");
};
for(const set of all("[data-button-set]")){
 const sign=one("[data-sign]",set),start=one("[data-first]",set),output=one("[data-return]",set),back=one("[data-unset]",set);
 let saving=false;
 start.onclick=()=>{
   if(saving||!back.hidden)return;
   sign.disabled=false;
   write(output,"原內容是「暫留一位」。可以確認保留。");
 };
 sign.onclick=()=>{
  if(saving||sign.disabled||!back.hidden)return;
  saving=true;flagBusy(sign,true,"確認保留","核對中");
  write(output,"正在核對，只處理一次。");
  setTimeout(()=>{
   const active=document.activeElement===sign;
   saving=false;flagBusy(sign,false,"確認保留","核對中");
   sign.disabled=true;start.disabled=true;back.hidden=false;
   write(output,"已保留一位。只在本頁示意。");
   if(active&&guide.open)back.focus({preventScroll:true});
  },820);
 };
 back.onclick=()=>{
  back.hidden=true;start.disabled=false;
  write(output,"已復原。可以再試一次。");start.focus({preventScroll:true});
 };
}
let fromLink;
for(const a of all("[data-pen-link]"))a.onclick=e=>{
 e.preventDefault();fromLink=a;id("back-to-link").hidden=false;id("pen-note").focus();
};
id("back-to-link").onclick=()=>{fromLink?.focus();id("back-to-link").hidden=true;};
id("hold").onclick=()=>{
 brush.click();write(id("hold"),one("span",brush).textContent);id("hold").setAttribute("aria-pressed",String(still));
 write(id("pulse-note"),still?"已停住。所有內容立即可讀。":"動態已恢復。可以重播。");
};
reduce.addEventListener?.("change",()=>{
 id("hold").disabled=brush.disabled;
 id("hold").setAttribute("aria-pressed",String(still));
 write(id("hold"),one("span",brush).textContent);
});
let replays=0;
id("replay").onclick=()=>{
 const show=all("[data-effect]",id("show-movement"));
 for(const n of show)n.classList.remove(n.dataset.effect,"is-revealed");
 void id("show-movement").offsetHeight;
 if(!still)for(const n of show)n.classList.add(n.dataset.effect,"is-revealed");
 write(id("pulse-note"),(still?"減少動態，三項都已就位。":"標題浮現、細線展開，三項依序落下。")+"第 "+(++replays)+" 次。");
};
function summaryView(){
 const reviewText=reportText(state);
 const permitted=canReply(state);
 write(id("real-count"),countText(state));
 answer.querySelector("#reply").value=reviewText;
 write(id("pending"),state.held.length?"有 "+state.held.length+" 則舊備註待確認，暫不列入回覆。":"");
 id("missing").hidden=state.answered.length===state.visible.length;
 id("copy-reply").disabled=id("select-reply").disabled=!permitted;
 write(id("copied"),permitted?"":"可以先選一項，或只寫備註。");
 id("jumps").replaceChildren(...state.visible.map((q,i)=>{
   const b=document.createElement("button");
   b.type="button";b.className="ww-press";b.dataset.jump=q;
   b.textContent=(i+1)+"　"+byId[q].name+"　"+(isAnswered(state,q)?"已答":state.notes[q]?"只留備註":"未答")+(state.held.includes(q)?"　備註待確認":"");
   b.onclick=()=>questionAt(q);
   return b;
 }));
}
function repaint(value,announce=false){
 const restore=announce?changes(state,value):"";
 state=value;
 if(!state.visible.includes(at))at=state.visible[0];
 for(const n of all("[data-meter-box]")){
   paintQuestionnaireProgress(state,n);
   write(one("[data-real]",n),state.answered.length+" / "+state.visible.length);
 }
 write(id("changes"),restore);
 for(const q of items){
   const k=q.id,panel=topic(k),applicable=state.visible.includes(k);
   panel.hidden=!applicable||at!==k;
   for(const row of all("[data-option]",panel)){
     const input=one("input",row),on=applicable&&state.options[k].includes(input.value);
     row.hidden=input.disabled=!on;
     input.checked=on&&state.answers[k].includes(input.value);
   }
   if(!applicable)continue;
   write(one("[data-rank]",panel),(state.visible.indexOf(k)+1)+" / "+state.visible.length);
   const value=draft.notes[k]?.text||"",held=state.held.includes(k);
   if(memoField(k).value!==value)memoField(k).value=value;
   memoField(k).readOnly=held;
   one("[data-held]",panel).hidden=!held;
   if(held)one("[data-notes]",panel).open=true;
   write(one("[data-note]",panel),held?"舊備註待確認":value.trim()?"查看或修改備註":"備註（選填）");
   one("[data-clear]",panel).disabled=!state.answers[k].length&&!value;
   write(one("[data-outcome]",panel),state.answers[k].length?q.many?"已選 "+state.answers[k].length+" 項":"已選 1 項":state.notes[k]?"只留備註":"未選");
 }
 write(one("span",id("advance")),state.visible.at(-1)===at?"看回覆":"下一題");
 id("prev").disabled=state.visible[0]===at&&!preview;
 write(id("prev"),preview?"回填答":"上一題");
 id("summary").hidden=preview||at===state.visible.at(-1);
 id("advance").hidden=preview;
 flow.hidden=preview;box.hidden=!preview;
 if(preview)summaryView();
}
function questionAt(q,summary=false){
 preview=summary;at=q;
 repaint(recalculate(draft));
 if(!answer.open)openSheet(answer,id("answer"),one("[data-dismiss]",answer));
 wrap.scrollTop=0;
 one("h3",preview?box:topic(at)).focus({preventScroll:true});
}
for(const q of items){
 const k=q.id,n=topic(k);
 n.onchange=e=>{
   const b=e.target;
   if(!b.matches("[data-option] input"))return;
   repaint(updateChoice(draft,state,k,b.value,b.checked),true);
   if(b.checked&&b.value==="other"){one("[data-notes]",n).open=true;memoField(k).focus();}
 };
 memoField(k).oninput=e=>{
   if(state.held.includes(k))return;
   setMemo(draft,state,k,e.target.value);repaint(recalculate(draft));
 };
 one("[data-keep]",n).onclick=()=>{setMemo(draft,state,k,memoField(k).value);repaint(recalculate(draft));memoField(k).focus();};
 one("[data-drop]",n).onclick=()=>{delete draft.notes[k];repaint(recalculate(draft));memoField(k).focus();};
 one("[data-clear]",n).onclick=()=>{repaint(clearChoice(draft,k),true);one("h3",n).focus();};
}
id("advance").onclick=()=>{
 const n=state.visible[state.visible.indexOf(at)+1];
 questionAt(n||at,!n);
};
id("prev").onclick=()=>questionAt(preview?at:state.visible[state.visible.indexOf(at)-1]||at);
id("summary").onclick=()=>questionAt(at,true);
id("missing").onclick=()=>questionAt(state.visible.find(k=>!isAnswered(state,k))||at);
id("reset").onclick=()=>{
 draft=newDraft();state=recalculate(draft);
 for(const d of all("details",answer))d.open=false;
 id("reply").value="";
 for(const q of items)memoField(q.id).value="";
 questionAt("decision");
};
id("cancel-reset").onclick=()=>{const container=id("reset").closest("details");container.open=false;one("summary",container).focus();};
function manual(){
 const n=id("reply");n.focus();n.select();n.setSelectionRange(0,n.value.length);
 write(id("copied"),"已全選。請用裝置的複製功能。");
}
id("select-reply").onclick=manual;
id("copy-reply").onclick=async()=>{
 if(!canReply(state))return;
 try{await navigator.clipboard.writeText(id("reply").value);write(id("copied"),"已複製，可以貼回原對話。");}catch{manual();}
};
rail.hidden=false;repaint(state);
fonts("a",false);
const toolsHeight=()=>{document.body.style.setProperty("--top-space",rail.offsetHeight+"px");fitStage();};
let railFrame=0;
new ResizeObserver(()=>{
 if(!railFrame)railFrame=requestAnimationFrame(()=>{railFrame=0;toolsHeight();});
}).observe(rail);
toolsHeight();
