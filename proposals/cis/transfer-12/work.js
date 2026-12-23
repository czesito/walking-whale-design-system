function shiftDesk(){
 const keys=all("[data-scene]").map(n=>n.dataset.scene);
 const labels=["Schedule","Search","Interrupted hold","Last place","Batch check"];
 const log=new Map();
 let here=keys[0];
 const target=k=>one('[data-situation="'+k+'"]');
 const body=()=>target(here);
 const initial={
  loading:"Wait for the current counts.",
  empty:"Find front crawl at 17:00 in the South pool.",
  lost:"Verify H-017 before offering a place.",
  race:"A13 is full. Check alternatives with the swimmer.",
  partial:"Review A13. Two rows are already checked."
 };
 function note(key,words,done=false){
  log.set(key,{words,done});
 }
 function write(){
  resetCopy(id("shift"));
  const entries=Array.from(log,([key,r])=>[labels[keys.indexOf(key)],r]);
  const lines=(done)=>entries.filter(([,v])=>v.done===done).map(([label,v])=>label+" · "+v.words).join("\n")||"None.";
  const digest=root.dataset.handover==="j1"?
    "Still open\n"+lines(false)+"\n\nSettled\n"+lines(true):
    entries.map(([label,v],i)=>String(i+1).padStart(2,"0")+"　"+label+" · "+(v.done?"Settled":"Open")+"\n"+v.words).join("\n\n");
  set(id("shift-memo"),"Shift note · Practice records\n\n"+(entries.length?digest:"Open an exercise first. Nothing to pass on yet."));
  one("[data-copy12]",id("shift")).disabled=!entries.length;
 }
 function refresh(){
  for(const n of all("[data-situation]"))n.hidden=n.dataset.situation!==here;
  for(const b of all("[data-scene]"))pressed(b,b.dataset.scene===here);
  for(const n of all("[data-display]",id("shift")))n.hidden=root.dataset[n.closest("[data-situation]").dataset.situation]!==n.dataset.display;
  id("see-handover").hidden=["partial","handover"].includes(here);
  set(one("span",id("next-exercise")),here==="handover"?"First exercise":here==="partial"?"View handover":"Next example");
  if(here==="handover")write();
 }
 function begin(k){
  const n=target(k);
  if(k==="handover")return;
  one("[data-before]",n).hidden=false;
  one("[data-after]",n).hidden=true;
  for(const d of all("details",n))d.open=false;
  for(const b of all("[data-step]",n))b.hidden=b.dataset.step==="undo";
  set(id("race-note"),"Ask whether the change works for the swimmer. Nothing has been reserved.");
  if(k==="partial"){id("one-change").hidden=false;set(id("partial-status"),"");}
 }
 function pick(k,trial=false,move=false){
  if(!keys.includes(k))k="loading";
  here=k;
  if(trial){
   log.clear();for(const key of keys)begin(key);
   if(k==="handover"){
    note("loading","Current counts confirmed.",true);
    note("lost",initial.lost);
    note("partial",initial.partial);
   }
  }
  if(k!=="handover"&&!log.has(k))note(k,initial[k]);
  refresh();
  if(move){
   const t=one("h2",body());t.focus({preventScroll:true});
   t.scrollIntoView({block:"nearest",behavior:"instant"});
  }
 }
 const button=k=>one('[data-step="'+k+'"]',body());
 function step(action){
  if(action==="retry"){begin(here);note(here,initial[here]);refresh();one("h2",body()).focus();return;}
  if(action==="calendar"){request("desk",{classTime:"17:00"});return;}
  const a=one("[data-after]",body());
  one("[data-before]",body()).hidden=true;
  a.hidden=false;
  if(action==="refresh")note(here,"16:45 · A13 has one place left.",true);
  if(["north","later"].includes(action)){
   const north=action==="north";
   set(id("near-title"),north?"One match · Time kept":"One match · Pool kept");
   const msg=north?"17:00 · Front crawl · North pool · 1 left":"13:00 · Front crawl · South pool · 3 open";
   set(id("near-list"),msg);note(here,"Check this option with the caller. "+msg+".");
  }
  if(["verify","absent","renew"].includes(action)){
   const accepted=action!=="absent";
   const msg=!accepted?"H-017 was never recorded. Confirm if the caller still wants the place.":action==="renew"?"H-017 confirmed once. One place held.":"H-017 is already confirmed. The desk has one hold. No second request was sent.";
   button("renew").hidden=accepted;set(id("verified-text"),msg);
   id("verified-text").toggleAttribute("data-done",accepted);
   set(id("verification"),accepted?"A13 · 17:00　 /　 1 held for this request":"A13 · 17:00　 /　 0 held for this request");
   note(here,msg,accepted);
  }
  if(action==="compare")note(here,"Check whether 17:30 in the South pool works. No place held.");
  if(action==="refer"){
   button("refer").hidden=true;
   set(id("race-note"),"In the handover. Ask before changing class or pool. No place held.");
   note(here,"Ask about 17:30 open practice in the South pool. No place held.");
  }
  if(["review","finish","undo"].includes(action)){
   const done=action==="finish";
   button("finish").hidden=done;button("undo").hidden=!done;
   id("one-change").hidden=done;
   const msg=done?"A13 checked. All three checked once.":action==="undo"?"A13 reopened. The other two checks are unchanged.":"";
   set(id("partial-status"),msg);id("partial-status").toggleAttribute("data-done",done);
   note(here,done?msg:initial.partial,done);
  }
  set(id("shift-announcement"),log.get(here).words);
  a.tabIndex=-1;a.focus({preventScroll:true});
  a.scrollIntoView({block:"nearest",behavior:"instant"});
 }
 for(const b of all("[data-scene]"))b.onclick=()=>pick(b.dataset.scene);
 for(const b of all("[data-step]",id("shift")))b.onclick=()=>step(b.dataset.step);
 id("next-exercise").onclick=()=>pick(keys[(keys.indexOf(here)+1)%keys.length],false,true);
 id("see-handover").onclick=()=>pick("handover",false,true);
 const reset=()=>{log.clear();for(const k of keys)begin(k);here=keys[0];refresh();write();};
 reset();
 return {reset,pick,refresh,enter(){if(!log.size&&here!=="handover")pick(here);}};
}
