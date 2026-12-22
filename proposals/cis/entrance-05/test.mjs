import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {model as m,read} from "./model.mjs";
const plain=o=>JSON.parse(JSON.stringify(o));
const {items,byId,sets,evaluate,recalculate,summary,combination,newDraft,updateChoice,clearChoice,setMemo,changes}=m;
if(process.argv[2])assert.equal(read("../digital-01/review/engine.js"),
 readFileSync(process.argv[2],"utf8").replaceAll("\r","").trim());
assert.equal(items.length,13);
assert.equal(new Set(items.map(q=>q.id)).size,items.length);
assert.equal(evaluate().percent,0);
assert.equal(evaluate().removed.length,0);
assert.equal(evaluate().visible.length,items.length);
const dims=Object.keys(sets.a);
for(const id of dims){
 const valid=byId[id].rows.filter(row=>row[3]).map(row=>row[0]);
 for(const parts of Object.values(sets))assert(valid.includes(parts[id]));
}
const allComb=a=>Array.from({length:1<<a.length},(_,i)=>a.filter((k,j)=>i>>j&1));
const families={home:["place","edge","hint"],form:["body","at"],talk:["flight","room","resume"],small:["mobile"],team:["invite"]};
let count=0,min=100,max=0;
for(const base of ["",...byId.base.rows.map(r=>r[0])]){
 for(const filter of [...allComb(Object.keys(families)),["all"],["write"],["keep"],["unsure"]]){
  const raw={base:[base],parts:filter};
  const ok=!base||Object.hasOwn(sets,base);
  const active=filter[0]==="keep"&&!ok?[]:filter;
  const keys=new Set(["base","parts"]);
  if(!active.includes("write")){
   keys.add("fit");
   for(const [k,fields] of Object.entries(families))
    if(!active.length||active.includes("all")||active.includes("unsure")||active.includes(k))
     for(const f of fields)keys.add(f);
  }
  for(const id of dims)raw[id]=[sets.c[id]];
  const s=evaluate(raw);
  assert.deepEqual(plain(s.visible),plain(items.map(q=>q.id).filter(id=>keys.has(id))));
  assert.equal(s.skipped.length+keys.size,items.length);
  assert.equal(s.removed.length,ok?0:1);
  const activeMix=combination(s);
  for(const k of s.skipped){
   assert(!Object.hasOwn(s.answers,k)&&!Object.hasOwn(s.options,k));
   if(dims.includes(k))assert.equal(activeMix[k],(sets[base]||sets.a)[k]);
  }
  const v=s.visible,f=i=>Math.log1p(24*i/v.length)/Math.log(25);
  const full={...raw,base:base?[base]:["a"],parts:active.length?active:["all"],fit:["yes"]};
  const t=evaluate(full);
  assert.equal(t.percent,100);
  assert.equal(s.percent,s.answered.length===v.length?100:Math.min(99,Math.round(v.reduce((p,id,i)=>p+(s.answers[id].length?f(i+1)-f(i):0),0)*100)));
  min=Math.min(min,v.length);max=Math.max(max,v.length);count++;
 }
}
assert.equal(min,2);assert.equal(max,13);
const d=newDraft();let s=recalculate(d);
const check=(id,value,on=true)=>s=updateChoice(d,s,id,value,on);
const memo=(id,t)=>{setMemo(d,s,id,t);s=recalculate(d);};
const clear=id=>s=clearChoice(d,id);
check("base","b");check("parts","all");check("place","center");
check("body","orb");memo("body","shape note");
assert(summary(s).includes("shape note"));
check("parts","talk");assert(!summary(s).includes("shape note"));
assert.deepEqual(plain(combination(s)),plain(sets.b));
assert.equal(s.answered.length,2);
const prior=s;check("parts","form");
assert(changes(prior,s).includes("恢復 2 題"));
assert(s.held.includes("body"));assert(!summary(s).includes("shape note"));
memo("body","shape note");assert(summary(s).includes("shape note"));
check("body","fin");assert(s.held.includes("body"));
check("parts","keep");memo("parts","bound to set");
check("base","none");assert(!summary(s).includes("bound to set"));
assert(!s.answers.parts.length&&s.removed.length===1);
assert(!s.held.includes("base"));assert(s.held.includes("parts"));
check("base","a");assert(s.answers.parts.includes("keep"));
assert(!summary(s).includes("bound to set"));
check("parts","talk");check("parts","small");
assert.deepEqual(plain(s.answers.parts),["talk","small"]);
check("parts","unsure");assert.deepEqual(plain(s.answers.parts),["unsure"]);
clear("parts");memo("invite","note alone");assert(summary(s).includes("只留備註"));
check("parts","write");assert.equal(s.percent,100);assert(!summary(s).includes("note alone"));
clear("base");assert.notEqual(s.percent,100);
const p=items.map((q,i)=>evaluate(Object.fromEntries(items.slice(0,i+1).map(q=>[q.id,[q.id==="parts"?"all":q.rows[0][0]]]))).percent);
assert(p.every((v,i)=>!i||v>p[i-1]));
assert(p[5]>60&&p.at(-1)===100);
console.log(count,"paths,",min,"to",max,"questions. Progress",p.join(" / "));
console.log("Omissions, exclusivity, recommendations, note recovery and copy projection passed.");
