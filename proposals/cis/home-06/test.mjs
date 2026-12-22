import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {model as m,engine} from "./model.mjs";
import {read} from "./lib.mjs";
import {projects} from "./work.mjs";
const {items,newDraft,recalculate,updateChoice,setMemo,clearChoice,evaluate,changes,summary,canReply}=m;
if(process.argv[2])assert.equal(engine,readFileSync(process.argv[2],"utf8").replaceAll("\r","").trim());
assert.equal(items.length,19);
assert.equal(new Set(items.map(q=>q.id)).size,items.length);
assert.equal(projects.flatMap(g=>g.list).length,7);
const sets=a=>Array.from({length:1<<a.length},(_,i)=>a.filter((k,j)=>i>>j&1));
const parts=[...sets(["surface","layers","cases","people","chat"]),["keep"],["all"],["unsure"]];
const tried=[...sets(["pointer","finger","dive"]),["read"],["unsure"]];
const chatted=[...sets(["send","ball","human"]),["view"],["unsure"]];
let count=0,lo=100,hi=0;
for(const focus of parts)for(const device of tried)for(const trial of chatted)for(const pair of ["now","practice","unsure",""]){
 const s=evaluate({focus,device,trial,pair,feel:["scroll","hover","long"],flow:["mail","copy","block"]});
 const has=k=>s.visible.includes(k);
 const selected=k=>focus.length===0||focus.includes("unsure")||focus.includes("all")||focus.includes(k);
 const d=k=>!device.length||device.includes(k)||device.includes("unsure");
 const c=k=>!trial.length||trial.includes(k)||trial.includes("unsure");
 for(const k of ["device","opening"])assert.equal(has(k),selected("surface"));
 for(const k of ["plate","scope","pair"])assert.equal(has(k),selected("layers"));
 for(const k of ["cases","evidence"])assert.equal(has(k),selected("cases"));
 for(const k of ["story","crew"])assert.equal(has(k),selected("people"));
 assert.equal(has("trial"),selected("chat"));
 assert.equal(has("threshold"),selected("surface")&&d("dive"));
 assert.equal(has("feel"),selected("surface")&&(d("finger")||d("pointer")));
 assert.equal(has("presence"),selected("chat")&&(c("ball")||c("send")));
 assert.equal(has("flow"),selected("chat")&&!trial.includes("view"));
 assert.equal(has("outcome"),selected("layers")&&pair!=="now");
 if(has("feel")){
  assert.equal(s.answers.feel.includes("scroll"),d("finger"));
  assert.equal(s.answers.feel.includes("hover"),d("pointer"));
 }
 if(has("flow")){
  assert.equal(s.answers.flow.includes("mail"),c("human"));
  assert.equal(s.answers.flow.includes("copy"),c("send"));
 }
 for(const key of s.skipped){assert(!s.answers[key]&&!s.options[key]);}
 const n=s.visible.length,f=i=>Math.log1p(24*i/n)/Math.log(25);
 const p=s.visible.reduce((v,k,i)=>v+(s.answers[k].length?f(i+1)-f(i):0),0);
 assert.equal(s.percent,Math.min(99,Math.round(p*100)));
 assert.equal(n+s.skipped.length,items.length);
 hi=Math.max(hi,n);lo=Math.min(lo,n);count++;
}
assert(lo===4&&hi===19);
const d=newDraft();let s=recalculate(d);
const pick=(id,k,on=true)=>s=updateChoice(d,s,id,k,on);
const memo=(id,str)=>{setMemo(d,s,id,str);s=recalculate(d);};
assert(!canReply(s)&&s.percent===0);
memo("recall","Only a note");assert(canReply(s)&&s.percent===0);
pick("focus","all");pick("device","finger");pick("feel","scroll");
memo("feel","touch feedback");
pick("device","pointer");pick("device","finger",false);
assert(!summary(s).includes("touch feedback")&&s.held.includes("feel"));
const previous=s;
pick("device","finger");
assert(changes(previous,s).includes("恢復"));
assert(!summary(s).includes("touch feedback"));
memo("feel","confirmed touch");assert(summary(s).includes("confirmed touch"));
pick("focus","keep");assert(s.visible.length===4&&!summary(s).includes("confirmed touch"));
pick("focus","all");assert(s.held.includes("feel")&&s.answers.feel.includes("scroll"));
pick("trial","human");pick("flow","mail");memo("flow","personal note");
pick("trial","view");assert(!summary(s).includes("personal note"));
pick("trial","send");assert(!s.answers.flow.includes("mail")&&!summary(s).includes("personal note"));
pick("focus","cases");pick("focus","people");assert.equal(s.answers.focus.length,2);
pick("focus","unsure");assert.equal(s.answers.focus.length,1);
s=clearChoice(d,"focus");assert.equal(s.answers.focus.length,0);
let raw={},percent=[];
for(const q of items){
 raw[q.id]=({focus:["all"],device:["pointer","finger","dive"],pair:["practice"],trial:["send","ball","human"]})[q.id]||q.rows[0][0];
 percent.push(evaluate(raw).percent);
}
assert(percent.at(-1)===100&&percent.every((p,i)=>i===0||p>percent[i-1])&&percent[8]>60);
for(const key of Object.keys(raw)){
 const next={...raw};delete next[key];assert(evaluate(next).percent<100);
}
assert(read("guide.js").includes("pen*120/(css*s*breathScale)"));
const site=read("../ww-cis-home-06.html");
for(const group of projects)for(const [name] of group.list)assert(site.includes(name));
assert(!site.includes("<form")&&!site.includes("fetch(")&&!site.includes("localStorage"));
console.log(count,"response combinations,",lo,"to",hi,"questions. Disclosure, filtering, notes, and progress OK.");
console.log("All 19",percent.join(" / "));
