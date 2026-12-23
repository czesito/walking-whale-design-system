import assert from "node:assert/strict";
import {chapters,title} from "./chapters.mjs";
import {model as m,read,engine} from "./model.mjs";
const {items,catalog,evaluate,newDraft,recalculate,updateChoice,setMemo,annotate,reportText,changes,clearChoice}=m;
assert.equal(chapters.length,8);
assert.equal(catalog.length,10);
assert.equal(new Set(catalog.map(r=>r[0])).size,catalog.length);
const html=read("../ww-cis-review-15.html");
assert(html.includes(title)&&html.includes(engine));
const faces=Array.from(html.matchAll(/href="data:text\/css;base64,([^"]+)"/g),m=>Buffer.from(m[1],"base64").toString("utf8")).join("\n");
assert(faces.includes("GenRyuMin2 TW")&&!faces.includes("WW Wan")&&!faces.includes("GenWan"));
const raw=html.replace(/<script[^]*?<\/script>/g,"");
assert(!/(?:src|href)="(?:https?:|\/\/)/i.test(raw));
assert(!/\b(?:localStorage|sessionStorage|indexedDB)\b/.test(html));
let count=0;
for(const decision of [null,"yes","edit","focus","unsure"]){
 for(const first of [null,...items[1].rows.map(r=>r[0])]){
  for(let mask=0;mask<2**catalog.length;mask++){
   const stock=catalog.filter((_,i)=>mask&(1<<i)).map(r=>r[0]);
   const state=evaluate({decision,first,stock});
   const show=decision===null||decision==="focus";
   const edits=show||decision==="edit";
   assert.equal(state.visible.includes("first"),show);
   assert.equal(state.visible.includes("stock"),edits);
   if(edits)assert.equal(state.options.stock.includes("order"),show);
   assert.equal(state.visible.length+state.skipped.length,3);
   assert.equal(state.answered.length,Number(!!decision)+Number(show&&!!first)+Number(edits&&!!mask));
   assert.equal(state.percent===100,state.answered.length===state.visible.length);
   if(decision==="edit")assert.equal(state.removed.length,1);
   if(!edits)assert.equal(state.removed.length,0);
   count++;
  }
 }
}
let d=newDraft(),s=recalculate(d);
const put=(q,v,on=true)=>s=updateChoice(d,s,q,v,on);
assert.equal(s.percent,0);
put("decision","focus");
assert.equal(s.percent,Math.round(Math.log1p(24/3)/Math.log1p(24)*100));
put("first","people");setMemo(d,s,"first","memo-first");
put("stock","name");s=annotate(d,s,"name","memo-name");
put("stock","method");s=annotate(d,s,"method","memo-method");
assert.equal(s.percent,100);
assert(reportText(s).includes("memo-name"));
put("stock","name",false);assert(!reportText(s).includes("memo-name"));
put("stock","name");assert(s.parked.includes("name")&&!reportText(s).includes("memo-name"));
s=annotate(d,s,"name","memo-new");
put("decision","yes");assert.equal(s.percent,100);
assert(!reportText(s).includes("memo-"));
const old=s;
put("decision","focus");assert(changes(old,s).includes("恢復 2 題"));
assert.equal(s.parked.length,2);
assert(s.held.includes("first"));
assert(!reportText(s).includes("memo-"));
put("stock","unsure");assert.equal(s.answers.stock.join(),"unsure");
put("stock","order");assert.equal(s.answers.stock.join(),"order");
setMemo(d,s,"stock","only-first");
put("decision","edit");
assert(!s.answers.stock.length&&s.held.includes("stock"));
assert(!reportText(s).includes("only-first"));
s=clearChoice(d,"decision");assert.equal(s.visible.length,3);
assert.equal(s.answered.length,2);
assert(s.percent>0&&s.percent<100);
assert(!reportText(s).includes("only-first"));
console.log(count,"combinations, progress, branch changes, annotation recovery and local-only handoff verified");
