import assert from "node:assert/strict";
import {model,engine,read} from "./catalog.mjs";
import {glyph,actions} from "../../../tools/graphics/reference/marks.mjs";
import {ids,styles} from "../../../tools/graphics/reference/drawing.mjs";
const {items,byId,evaluate,newDraft,recalculate,updateChoice,setMemo,summary,changes}=model;
const copy=v=>JSON.parse(JSON.stringify(v));
assert.equal(items.length,9);
if(process.argv[2])assert.equal(engine,read(process.argv[2]));
let paths=0;
const distinct=new Set();
const contributes=(i,n)=>Math.log1p(24*i/n)/Math.log(25);
function audit(raw){
 const s=evaluate(raw),n=s.visible.length;
 assert.equal(new Set(s.visible).size,n);
 assert.equal(n+s.skipped.length,items.length);
 for(const id of s.skipped){
  assert(!Object.hasOwn(s.options,id)&&!Object.hasOwn(s.answers,id));
  assert(!s.removed.some(o=>o.id===id));
 }
 let missing=0,p=0;
 for(const [i,id] of s.visible.entries()){
   missing+=byId[id].rows.length-s.options[id].length;
   if(s.answers[id].length)p+=contributes(i+1,n)-contributes(i,n);
   for(const a of s.answers[id])assert(s.options[id].includes(a));
 }
 assert.equal(missing,s.removed.length);
 assert.equal(s.percent,s.answered.length===n?100:Math.min(99,Math.round(p*100)));
 for(const id of s.visible){
   const note="USER-"+id+"-END";
   assert(!summary({...s,notes:{}}).includes(note));
 }
 const again=evaluate(s.answers);
 assert.deepEqual(copy(s),copy(again));
 distinct.add(s.visible.join("|"));paths++;
 return s;
}
const options=items.map(q=>[undefined,...q.rows.map(([k])=>k)]);
const rand=(()=>{let s=42;return ()=>((s=(s*1664525+1013904223)>>>0)/4294967296);})();
for(let i=0;i<1600;i++){
 const raw={};
 items.forEach((q,j)=>{
   if(q.many&&rand()<.46)raw[q.id]=q.rows.map(r=>r[0]).filter(k=>!q.exclusive.includes(k)&&rand()<.46);
   else raw[q.id]=options[j][Math.floor(rand()*options[j].length)];
 });
 audit(raw);
}
for(let mask=0;mask<16;mask++){
 const route=model.layers.filter((k,i)=>mask&(1<<i));
 for(const prior of [null,"good","record",["space","type"],"other","unseen","undecided"]){
   const st=audit({route,prior});
   for(const id of model.layers)assert.equal(st.visible.includes(id),!route.length||route.includes(id));
 }
}
const short=audit({route:"accept",prior:"good"});
assert.deepEqual(copy(short.visible),["route","prior"]);assert.equal(short.percent,100);
assert.deepEqual(copy(audit({route:"new",prior:"unseen"}).visible),["route","direction","prior"]);
assert.equal(audit({}).percent,0);
assert(audit({route:"all"}).percent>11);
assert(audit({route:"all"}).percent>audit({issues:"other"}).percent);
assert(!audit({route:"tool",tool:"text"}).visible.includes("clarity"));
const full={route:"all",plate:"other",frame:"a",category:"b",tool:"a",clarity:["filter","find"],direction:"plate.heavy",prior:["record","type"],issues:["record.symbol","type.level"]};
let before=0;
for(let i=1;i<=9;i++){
 const st=audit(Object.fromEntries(Object.entries(full).slice(0,i)));
 assert.equal(st.visible.length,9);
 assert.equal(st.answered.length,i);
 assert(st.percent>before);
 if(i<9)assert(st.percent<100);
 before=st.percent;
}
assert.equal(before,100);
const draft=newDraft();let s=recalculate(draft);
const choose=(id,k,on=true)=>s=updateChoice(draft,s,id,k,on);
const memo=(id,t)=>{setMemo(draft,s,id,t);s=recalculate(draft);};
for(const [id,value] of Object.entries(full)){
 for(const key of [value].flat())choose(id,key);
 memo(id,"USER-"+id+"-END");
}
assert.equal(s.percent,100);
choose("route","accept");
for(const id of s.skipped)assert(!summary(s).includes("USER-"+id+"-END"));
assert(!summary(s).includes("P1　細刻"));
assert.deepEqual(copy(s.visible),["route","prior","issues"]);
choose("prior","record",false);
assert.deepEqual(copy(s.answers.issues),["type.level"]);
assert(!summary(s).includes("舊的分類符號")&&!summary(s).includes("USER-issues-END"));
assert(s.held.includes("issues"));const reduced=s;
choose("prior","record");
assert(changes(reduced,s).includes("選項"));
assert(s.held.includes("issues")&&!summary(s).includes("USER-issues-END"));
memo("issues","confirmed");assert(summary(s).includes("confirmed"));
choose("prior","undecided");
assert.deepEqual(copy(s.answers.prior),["undecided"]);
assert(!summary(s).includes("confirmed"));
choose("prior","space");assert.deepEqual(copy(s.answers.prior),["space"]);
assert(!s.answered.includes("issues"));assert(!summary(s).includes("confirmed"));
const skip=s;choose("route","all");
assert(changes(skip,s).includes("恢復"));
assert(summary(s).includes("USER-plate-END"));
choose("plate","b");assert(!summary(s).includes("USER-direction-END"));
choose("tool","text");assert(!summary(s).includes("USER-clarity-END"));
choose("route","tool");choose("route","plate");assert.deepEqual(copy(s.answers.route),["plate","tool"]);
choose("route","undecided");assert.deepEqual(copy(s.answers.route),["undecided"]);
for(const n of [16,24,32])for(const key of ids.concat(actions)){
 const series=styles.map(v=>glyph(key,n,v));
 assert.equal(new Set(series).size,3);
 for(const svg of series)assert(!/NaN|Infinity|undefined/.test(svg));
}
console.log("PASS",paths,"branch states",distinct.size,"visible routes, note quarantine, restoration, partial replies, progress and 63 native drawings");
