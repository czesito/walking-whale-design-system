// node test.mjs [absolute/path/to/questionnaire.js]
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {model as m,engine} from "./model.mjs";
const {families,items,newDraft,recalculate,updateChoice,clearChoice,setMemo,evaluate,summary,onPaper,inMotion,changes}=m;
const plain=x=>JSON.parse(JSON.stringify(x));
if(process.argv[2])assert.equal(engine,readFileSync(process.argv[2],"utf8").replaceAll("\r","").trim());
const lists=Array.from({length:16},(_,i)=>families.filter((_,j)=>i&(1<<j)));
lists.push(["none"],["unsure"]);
const opts=id=>[null,...m.byId[id].rows.map(r=>r[0])];
const one=x=>x?[x]:[];
const routes=new Set();
let tested=0;
for(const play of lists)for(const lead of opts("lead"))for(const print of opts("print"))
 for(const crop of opts("crop"))for(const trace of opts("trace")){
 const s=evaluate({play,lead:one(lead),print:one(print),crop:one(crop),trace:one(trace),reading:["clear"]});
 const count=play.filter(k=>families.includes(k)).length;
 assert.equal(s.skipped.includes("lead"),play.includes("none")||count===1);
 assert.equal(s.skipped.includes("trace"),play.includes("none"));
 assert.equal(s.skipped.includes("crop"),print==="none");
 if(!s.skipped.includes("trace")){
   assert.equal(s.options.trace.includes("plate"),print!=="none");
   assert.equal(s.answers.trace.includes("plate"),print!=="none"&&trace==="plate");
 }
 if(!s.skipped.includes("lead")){
   const possible=s.options.lead.filter(k=>families.includes(k));
   assert.deepEqual(plain(possible),plain(count?play:families));
   assert.equal(s.removed.filter(o=>o.id==="lead").length,count?4-count:0);
 }
 const selected=count===1?play[0]:s.answers.lead?.[0];
 assert.equal(inMotion(s),families.includes(selected)?selected:undefined);
 assert.equal(onPaper(s),families.includes(print)?print:undefined);
 for(const id of s.skipped)assert(!s.visible.includes(id)&&!s.answered.includes(id)&&!s.answers[id]);
 const n=s.visible.length;
 const weight=i=>Math.log1p(24*i/n)/Math.log(25);
 const value=s.visible.reduce((sum,id,i)=>sum+(s.answered.includes(id)?weight(i+1)-weight(i):0),0);
 assert.equal(s.percent,s.answered.length===n?100:Math.min(99,Math.round(value*100)));
 routes.add(s.visible.join("/"));tested++;
}
const draft=newDraft();
let s=recalculate(draft);
function choose(id,k,on=true){s=updateChoice(draft,s,id,k,on);}
function memo(id,v){setMemo(draft,s,id,v);s=recalculate(draft);}
assert.equal(s.percent,0);assert.equal(m.canReply(s),false);
memo("play","Only a note");
assert(m.canReply(s));assert.equal(s.percent,0);assert(summary(s).includes("Only a note"));
choose("play","A");assert(s.percent>20);
choose("play","D");choose("play","C");choose("lead","C");memo("lead","Angle");
choose("print","B");choose("crop","close");memo("crop","Fin");
choose("trace","plate");memo("trace","Paper");choose("reading","clear");
assert.equal(s.percent,100);
const saved=summary(s);
choose("print","D");
assert(!summary(s).includes("Fin")&&!summary(s).includes("Paper")&&!s.answers.crop.length&&!s.answers.trace.length);
choose("print","B");assert.equal(summary(s),saved);
choose("play","C",false);
assert(!summary(s).includes("Angle")&&s.held.includes("lead")&&!s.answers.lead.length);
const other=s;
choose("play","C");assert(changes(other,s).includes("恢復 1 個選項"));
assert(s.held.includes("lead"));memo("lead","Angle");
choose("print","none");assert(!s.visible.includes("crop")&&!s.options.trace.includes("plate"));
choose("play","none");
assert.deepEqual(plain(s.visible),["play","print","reading"]);
assert.equal(s.percent,100);
for(const w of ["Angle","Paper","Fin","Only a note"])assert(!summary(s).includes(w));
choose("play","unsure");assert.deepEqual(plain(s.answers.play),["unsure"]);
choose("play","B");assert.deepEqual(plain(s.answers.play),["B"]);
choose("reading","play");choose("reading","sea");
assert.deepEqual(plain(s.answers.reading),["sea","play"]);
choose("reading","unsure");assert.deepEqual(plain(s.answers.reading),["unsure"]);
s=clearChoice(draft,"reading");assert(!s.answers.reading.length);
assert(s.percent<100);assert.equal(items.length,6);
console.log(tested,"route and progress checks,",routes.size,"visible question sets. Notes, exclusions and context changes passed.");
