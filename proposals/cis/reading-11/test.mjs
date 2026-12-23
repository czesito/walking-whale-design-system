import {strict as assert} from "node:assert";
import {readFileSync} from "node:fs";
import {model as m,engine} from "./model.mjs";
import {read} from "../system-08/common.mjs";
import {classes,byTime,available} from "./sessions.mjs";
import {copy} from "./story.mjs";

if(process.argv[2])assert.equal(engine,readFileSync(process.argv[2],"utf8").replaceAll("\r","").trim());
const {items,picks,evaluate,groups,variants,combination,newDraft,recalculate,updateChoice,setMemo,clearChoice,reportText,canReply}=m;
assert.equal(items.length,17);assert.equal(groups.length,13);
assert.equal(Object.values(variants).flat().length,34);
assert.equal(new Set(items.map(q=>q.id)).size,items.length);
assert.equal(new Set(classes.map(r=>r.id)).size,18);
assert.equal(new Set(classes.map(r=>r.time)).size,18);
assert(classes.every(r=>available(r)>=0&&available(r)<=r.limit));
assert.equal(available(byTime["17:00"]),1);
assert.equal(available(byTime["18:00"]),0);
assert.equal(classes.filter(r=>available(r)===1).length,3);
assert(copy.essay.sections.length>=5&&copy.essay.sections.flatMap(s=>s.paragraphs).join(" ").split(" ").length>=600);
for(const q of items){
 assert.equal(q.rows.length,new Set(q.rows.map(r=>r[0])).size);
 if(groups.includes(q.id))assert(variants[q.id].some(row=>row[0]===picks[q.id]));
}
const power=values=>Array.from({length:1<<values.length},(_,i)=>values.filter((_,j)=>i>>j&1));
const scopes=[...power(["case","essay","desk"]),["all"],["unsure"],["adopt"]];
const family=k=>["cover","summary","join"].includes(k)?"case":["list","filters","inspect","select","batch"].includes(k)?"desk":"essay";
let min=Infinity,max=0,routes=0;
function check(s){
 const n=s.visible.length,f=i=>Math.log1p(24*i/n)/Math.log(25);
 const sum=s.visible.reduce((a,k,i)=>a+(s.answers[k].length?f(i+1)-f(i):0),0);
 assert.equal(s.percent,s.answered.length===n?100:Math.min(99,Math.round(sum*100)));
 assert.equal(s.answered.length,new Set(s.answered).size);
 assert.equal(s.skipped.length+s.visible.length,items.length);
 for(const id of s.skipped){
  assert.equal(s.answers[id],undefined);
  assert(!s.removed.some(v=>v.id===id));
 }
 min=Math.min(min,n);max=Math.max(max,n);routes++;
}
for(const scope of scopes)for(const join of ["j0","j2",null])for(const share of ["f3","f2",null])
 for(const select of ["m0","m1","m2","other","unsure",null])for(const whole of ["use","tune","hold",null])
 for(const nextStep of [null,"tune","index"]){
  const raw={...picks,scope,join,share,select,whole,revise:["many","tools","link","clip","reading"],nextStep};
  const s=evaluate(raw);
  const all=!scope.length||scope.includes("all")||scope.includes("unsure");
  const active=familyName=>all||scope.includes(familyName);
  const skipBatch=active("desk")&&select==="m0";
  for(const {id,key,origin} of combination(s)){
   const selected=active(family(id))&&!(id==="batch"&&skipBatch);
   assert.equal(s.visible.includes(id),selected,id);
   assert.equal(key,(selected&&raw[id]!=="other"&&raw[id]!=="unsure"&&raw[id])||picks[id]);
   if(id==="batch"&&skipBatch)assert.equal(origin,"inactive");
   if(!selected&&origin!=="inactive")assert.equal(origin,"proposed");
  }
  assert.equal(s.visible.includes("whole"),!scope.includes("adopt"));
  assert.equal(s.visible.includes("revise"),!scope.includes("adopt")&&whole!=="use");
  if(s.visible.includes("revise")){
   assert.equal(s.options.revise.includes("many"),!skipBatch);
   assert.equal(s.options.revise.includes("clip"),!active("essay")||share!=="f3");
   assert.equal(s.options.revise.includes("link"),!active("case")||join!=="j0");
   assert.equal(s.answers.revise.length,s.options.revise.filter(k=>raw.revise.includes(k)).length);
  }
  assert.equal(s.options.nextStep.includes("tune"),!scope.includes("adopt"));
  check(s);
}
assert.equal(min,2);assert.equal(max,17);
const answers={scope:"all",...picks,whole:"tune",revise:"home",nextStep:"tune"};
for(const set of power(items.map(q=>q.id)))check(evaluate(Object.fromEntries(set.map(id=>[id,answers[id]]))));
const d=newDraft();let s=recalculate(d);
const choose=(id,v,on=true)=>s=updateChoice(d,s,id,v,on);
assert.equal(s.percent,0);assert(!canReply(s));
for(const [i,q] of items.entries()){
 const prev=s.percent;
 choose(q.id,answers[q.id]);
 assert(s.percent>prev);
 assert.equal(s.percent,Math.round(100*Math.log1p(24*(i+1)/17)/Math.log(25)));
 setMemo(d,s,q.id,"NOTE-"+q.id);
}
s=recalculate(d);assert.equal(s.percent,100);
assert(reportText(s).includes("NOTE-batch"));
choose("select","m0");
assert(!reportText(s).includes("NOTE-batch"));
choose("select","m2");assert(s.held.includes("batch"));
choose("scope","adopt");
assert.equal(s.answered.length,1);
for(const id of [...s.skipped,"nextStep"])assert(!reportText(s).includes("NOTE-"+id));
assert(reportText(s).includes("沿用建議"));
choose("scope","case");
assert(s.held.includes("join"));assert(!reportText(s).includes("NOTE-join"));
s=clearChoice(d,"join");choose("whole","use");assert(reportText(s).includes("待定　從案例進入試用"));
choose("join","j2");setMemo(d,s,"join","reconfirmed");
s=recalculate(d);assert(reportText(s).includes("reconfirmed"));
choose("scope","desk");choose("scope","case",false);
assert(!reportText(s).includes("reconfirmed"));assert.equal(s.answers.select[0],"m2");
for(const doc of ["home","fieldbook","review"]){
 const text=read("../ww-cis-"+doc+"-11.html");
 assert(!/<(?:script|link|img|iframe)[^>]+(?:src|href)="https?:/i.test(text));
 assert(!/\b(?:localStorage|sessionStorage|indexedDB)\b/.test(text));
 assert(!/\sstyle="/.test(text));
 if(doc==="home"){
  assert.equal(text.match(/class="ww-print ww-copper"/g).length,11);
  assert(text.includes('data-style="s1"')&&text.includes('data-ww-rotate="9000"'));
 }
}
console.log(routes+" route and progress cases, "+min+"–"+max+" applicable questions, 18 illustrative classes.");
