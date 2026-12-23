import assert from "node:assert/strict";
import {model as m} from "./model.mjs";
import {guide,rows,stages,facts as f} from "./inventory.mjs";
const {items,evaluate,newDraft,recalculate,updateChoice,setMemo,reportText,clearChoice,changes}=m;
assert.equal(items.length,11);
assert.equal(rows.length,44);
assert.equal(new Set(rows.map(d=>d.original)).size,44);
assert.equal(guide.length,44);
assert.equal(f.inventory.filter(x=>x.kind==="layout").length,16);
assert.equal(f.links.hits,144);
assert.equal(f.diff.removed,0);
assert.equal(f.tokenDiff.added.length,28);
for(const [i,k] of Object.keys(stages).entries())assert.equal(rows.filter(d=>d.stage===k).length,[13,15,10,6][i]);
let count=0;
for(const route of ["prepare","split","pause","refine","unsure",null])
 for(const clients of [null,"none","unsure","marks","code","deck",["marks","deck"]])
 for(const channels of [null,"site","skill","only","unsure",["skill","packs"]])
 for(const slides of [null,"retire","align","unsure"])
 for(const zh of [null,"before","after","later","unsure"]){
  count++;
  const x={route,clients,channels,slides,zh};
  const state=evaluate(x);
  const visible=id=>state.visible.includes(id);
  assert.equal(visible("areas"),!["prepare","split","pause"].includes(route));
  assert.equal(visible("paths"),route!=="pause"&&clients!=="none");
  assert.equal(visible("skill"),route!=="pause"&&(!channels||channels.includes("skill")||channels==="unsure"));
  assert.equal(visible("zhscope"),route!=="pause"&&zh!=="later");
  if(visible("slides")){
   const retirementAllowed=!clients||!clients.includes("deck");
   assert.equal(state.options.slides.includes("retire"),retirementAllowed);
   if(visible("zhscope"))assert.equal(state.options.zhscope.includes("slides"),!retirementAllowed||slides!=="retire");
  }
  assert.equal(state.visible.length+state.skipped.length,items.length);
  if(route==="pause")assert.equal(state.visible.length,1);
  const answered=state.answered.length;
  assert.ok(answered===state.visible.length?state.percent===100:state.percent<100);
  if(!answered)assert.equal(state.percent,0);
  if(state.visible.length>1&&state.answers.route.length)assert(state.percent>100/state.visible.length);
  const done={...x};
  for(const q of items){
   const st=evaluate(done);
   if(!st.visible.includes(q.id)||st.answers[q.id].length)continue;
   done[q.id]=st.options[q.id][0];
  }
  assert.equal(evaluate(done).percent,100);
 }
const draft=newDraft();
let s=recalculate(draft);
const set=(id,key,on=true)=>s=updateChoice(draft,s,id,key,on);
set("route","refine");set("areas","identity");set("areas","docs");setMemo(draft,s,"areas","MEMO‐FIRST");
set("clients","code");set("slides","retire");setMemo(draft,s,"slides","MEMO‐SECOND");
set("clients","deck");assert(!s.answers.slides.length);assert(s.held.includes("slides"));
assert(!reportText(s).includes("MEMO‐SECOND"));
set("clients","none");assert.equal(s.answers.clients.length,1);assert(s.answers.slides.includes("retire"));assert(s.held.includes("slides"));
set("zhscope","document");set("zhscope","designer");assert.equal(s.answers.zhscope.length,1);
set("route","pause");assert.equal(s.percent,100);assert(!reportText(s).includes("MEMO"));
const prev=s;set("route","refine");assert(changes(prev,s).includes("恢復"));assert(s.held.includes("areas"));
setMemo(draft,s,"areas","MEMO‐FIRST");s=recalculate(draft);assert(reportText(s).includes("MEMO‐FIRST"));
s=clearChoice(draft,"areas");assert(!reportText(s).includes("MEMO‐FIRST"));
console.log(count,"paths, activity, mutually exclusive choices, hidden notes, recovery, inventory and metrics passed");
