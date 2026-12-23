import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {model as m,engine} from "./model.mjs";
import {catalogue} from "./inventory.mjs";
import {summary as articles} from "./shelf.mjs";
import {classes} from "../reading-11/sessions.mjs";
import {names} from "./papers.mjs";
import {read} from "../system-08/common.mjs";

const {evaluate,items,variants,picks,topics,families,groups,byId,newDraft,setMemo,clearChoice,updateChoice,reportText,combination,recalculate}=m;
if(process.argv[2])assert.equal(engine,readFileSync(process.argv[2],"utf8").replaceAll("\r","").trim());
assert.equal(groups.length,25);
assert.equal(Object.values(variants).flat().length,59);
assert.equal(items.length,30);
assert.equal(articles.length,9);
assert.equal(classes.length,18);
assert.equal(names.length,8);
assert.equal(articles.filter(x=>x.j!==null).length,7);
const keys=catalogue.map(d=>d.name);
assert.equal(new Set(keys).size,44);
assert.equal(catalogue.filter(d=>d.oldPath).length,41);
for(const d of catalogue){
 assert(keys.includes(d.related));
 for(const p of [d.path,d.original,d.oldPath].filter(Boolean))assert(existsSync(new URL("../../../"+p,import.meta.url)),p);
 assert(d.snippet.includes("ww-"));
}
assert.equal(new Set(items.map(d=>d.id)).size,30);
for(const item of items){
 assert.equal(item.rows.length,new Set(item.rows.map(r=>r[0])).size);
 if(groups.includes(item.id))assert(variants[item.id].some(([v])=>v===picks[item.id]));
 assert(item.title.length<=20);
}
let n=0,min=Infinity,max=0;
const check=s=>{
 const count=s.visible.length;
 const step=i=>Math.log1p(24*i/count)/Math.log1p(24);
 const due=s.visible.reduce((total,key,i)=>total+(s.answers[key].length?step(i+1)-step(i):0),0);
 assert.equal(s.percent,s.answered.length===count?100:Math.min(99,Math.round(100*due)));
 assert.equal(s.skipped.length+count,items.length);
 assert(!s.skipped.some(k=>s.removed.some(r=>r.id===k)||k in s.answers||s.answered.includes(k)));
 assert(s.visible.every(k=>s.answers[k].every(a=>s.options[k].includes(a))));
 n++;min=Math.min(min,count);max=Math.max(max,count);
};
const powers=a=>Array.from({length:2**a.length},(_,i)=>a.filter((_,j)=>i>>j&1));
for(const scope of [...powers(topics.slice(1)),["all"],["adopt"],["unsure"]])
for(const menu of [...variants.menu.map(([k])=>k),"other","unsure",null])
for(const tempo of ["t1","t4",null])
for(const emblem of ["k1","k2",null])
for(const whole of ["use","trust","tune","hold","unsure",null]){
 const a={scope,...picks,menu,tempo,emblem,whole,habit:["numbers","moving","bone","chapter"],revise:topics.slice(1),nextStep:"revise"};
 const s=evaluate(a);check(s);
 const has=f=>!scope.length||scope.some(k=>["unsure","all",f].includes(k));
 for(const k of groups){
  const inactive=menu==="n0"&&["tempo","locator","emblem"].includes(k);
  assert.equal(s.visible.includes(k),has(families[k])&&!inactive);
 }
 if(s.visible.includes("habit")){
  assert.equal(s.answers.habit.includes("moving"),menu==="n0"||tempo!=="t4");
  assert.equal(s.answers.habit.includes("numbers"),menu!=="n2");
  assert.equal(s.answers.habit.includes("bone"),menu==="n0"||emblem!=="k2");
 }
 if(s.visible.includes("revise"))for(const topic of topics.slice(1))assert.equal(s.options.revise.includes(topic),has(topic));
 assert.equal(s.options.nextStep.includes("revise"),!scope.includes("adopt"));
}
const verified={...picks,scope:"all",habit:"ok",whole:"tune",revise:"nav",nextStep:"revise"};
// Exhaust all combinations of the branching controls and sample sparse paths
// independently from them. A fixed seed makes every run repeatable.
let seed=1000003;
const random=()=>{seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296;};
for(let t=0;t<30000;t++){
 const a={};
 for(const q of items)if(random()<.62)a[q.id]=q.rows[Math.floor(random()*q.rows.length)][0];
 check(evaluate(a));
}
const d=newDraft();let s=recalculate(d);assert.equal(s.percent,0);
const pick=(id,k,on=true)=>s=updateChoice(d,s,id,k,on);
for(const [i,q] of items.entries()){
 pick(q.id,verified[q.id]);setMemo(d,s,q.id,"memo("+q.id+")");
 assert.equal(s.percent,Math.round(100*Math.log1p(24*(i+1)/items.length)/Math.log(25)));
}
s=recalculate(d);assert.equal(s.percent,100);
pick("menu","n0");
assert(!reportText(s).includes("memo(tempo)"));
assert(combination(s).filter(i=>i.origin==="inactive").length===3);
pick("menu","n2");
assert(s.held.includes("tempo"));
pick("habit","bone");setMemo(d,s,"habit","sensitive");pick("emblem","k2");
assert(!reportText(s).includes("sensitive"));
pick("scope","nav");pick("whole","use");
assert(!reportText(s).includes("memo(jacket)"));assert(!reportText(s).includes("採用建議"));
pick("whole","trust");assert(reportText(s).includes("採用建議"));
pick("scope","adopt");assert.equal(s.answered.length,1);assert.equal(s.visible.length,2);
assert(!reportText(s).includes("sensitive")&&!reportText(s).includes("memo("));
pick("scope","index");assert(s.held.includes("jacket"));
s=clearChoice(d,"intro");pick("whole","trust");assert(reportText(s).includes("待定　轉傳一段話"));
for(const label of ["home","menu","edition","review"]){
 const page=read("../ww-cis-"+label+"-12.html");
 assert(!/<(?:script|link|img|iframe)[^>]+(?:src|href)="https?:/i.test(page));
 assert(!/\b(?:localStorage|sessionStorage|indexedDB)\b/.test(page));
 assert(!/\sstyle="/.test(page));
 if(["review","edition"].includes(label))assert(page.includes('data-list="b2" data-filters="z2" data-inspect="o2" data-select="m2" data-batch="a2"'));
}
console.log(n+" verified route and progress states. "+min+"–"+max+" questions. 25 comparisons, 59 options, 44 entries and 8 sheets.");
