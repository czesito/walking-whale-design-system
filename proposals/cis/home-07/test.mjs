import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {engine,model as m} from "./model.mjs";
import {modes,pages} from "./index.mjs";
import {files} from "./form.mjs";
import {projects} from "../home-06/work.mjs";
import {read} from "./lib.mjs";
const {items,newDraft,recalculate,updateChoice,setMemo,clearChoice,summary,changes,canReply,evaluate}=m;
if(process.argv[2])assert.equal(engine,readFileSync(process.argv[2],"utf8").replaceAll("\r","").trim());
assert.equal(items.length,16);
assert.equal(new Set(items.map(q=>q.id)).size,items.length);
const sets=a=>Array.from({length:1<<a.length},(_,i)=>a.filter((k,j)=>i>>j&1));
const keys=modes.map(row=>row[0]);
const keepers=[...sets(keys),["none"],["later"],["unsure"]];
const choices=[...sets(["scope","talk","projects","color"]),["keep"],["all"],["unsure"]];
let count=0,lo=100,hi=0;
for(const keep of keepers)for(const phone of ["","a","untested","e"])for(const wide of ["","b","untested","bar"])
for(const focus of choices)for(const gap of ["","clear","local"]){
 const s=evaluate({keep,phone,wide,focus,gap});
 const has=k=>s.visible.includes(k);
 const noMenu=keep.includes("later")||keep.includes("none");
 const chosen=k=>!focus.length||focus.includes("all")||focus.includes("unsure")||focus.includes(k);
 for(const id of ["phone","wide"]){
  assert.equal(has(id),!noMenu);
  if(noMenu)continue;
  for(const k of keys)assert.equal(s.options[id].includes(k),!keep.length||keep.includes("unsure")||keep.includes(k));
 }
 assert.equal(has("move"),!keep.includes("later"));
 assert.equal(has("reason"),!keep.length||keep.includes("none")||keep.includes("unsure"));
 assert.equal(has("entry"),!noMenu&&phone!=="untested");
 assert.equal(has("borrow"),!noMenu&&!(phone==="untested"&&["untested","bar"].includes(wide)));
 for(const key of ["copy","gap"])assert.equal(has(key),chosen("scope"));
 assert.equal(has("detail"),chosen("scope")&&gap!=="clear");
 for(const key of ["switch","opening"])assert.equal(has(key),chosen("talk"));
 assert.equal(has("list"),chosen("projects"));assert.equal(has("tone"),chosen("color"));
 for(const id of s.skipped)assert(!s.answers[id]&&!s.options[id]);
 const n=s.visible.length,f=i=>Math.log1p(24*i/n)/Math.log(25);
 const p=s.visible.reduce((v,k,i)=>v+(s.answers[k].length?f(i+1)-f(i):0),0);
 assert.equal(s.percent,Math.min(99,Math.round(p*100)));
 assert.equal(s.skipped.length+n,items.length);
 hi=Math.max(hi,n);lo=Math.min(lo,n);count++;
}
assert.equal(lo,3);assert.equal(hi,16);
const draft=newDraft();let s=recalculate(draft);
const pick=(id,k,value=true)=>s=updateChoice(draft,s,id,k,value);
const memo=(id,t)=>{setMemo(draft,s,id,t);s=recalculate(draft);};
assert.equal(s.percent,0);assert(!canReply(s));
pick("keep","a");pick("keep","b");pick("phone","b");memo("phone","note-b");
assert(summary(s).includes("note-b"));pick("keep","b",false);
assert(s.held.includes("phone")&&!summary(s).includes("note-b"));
assert.equal(s.removed.length,8);
assert(!s.answers.phone.length);
const old=s;pick("keep","b");assert(changes(old,s).includes("恢復"));
assert(!summary(s).includes("note-b"));memo("phone","confirmed");
assert(summary(s).includes("confirmed"));
pick("keep","later");
assert.equal(s.answers.keep.length,1);assert(!summary(s).includes("confirmed"));
pick("keep","a");pick("keep","unsure");assert.equal(s.answers.keep.length,1);
pick("focus","talk");pick("focus","scope");pick("gap","search");pick("gap","web");pick("detail","sample");
memo("detail","case-excerpt");pick("gap","clear");
assert(!summary(s).includes("case-excerpt"));assert.equal(s.answers.gap.length,1);
s=clearChoice(draft,"gap");assert(s.held.includes("detail"));
let raw={},percent=[];
for(const q of items){
 raw[q.id]=({keep:"unsure",focus:"all",gap:"local"})[q.id]||q.rows[0][0];
 percent.push(evaluate(raw).percent);
}
assert(percent.at(-1)===100&&percent.every((p,i)=>!i||p>percent[i-1])&&percent[7]>50);
for(const key of Object.keys(raw)){
 const partial={...raw};delete partial[key];assert(evaluate(partial).percent<100);
}
const site=read("../ww-cis-home-07.html"),survey=read("../ww-cis-home-review-07.html");
for(const [id] of pages)assert(site.includes('data-jump-to="'+id+'"')&&site.includes('id="'+id+'"'));
for(const [id] of modes)for(const html of [site,survey])assert(html.includes('data-design-key="'+id+'"'));
for(const group of projects)for(const [name] of group.list)assert(site.includes(name));
for(const html of [site,survey]){
 for(const bit of ["<form","fetch(","localStorage","sessionStorage",'src="https:'])assert(!html.includes(bit));
 assert(html.includes("connect-src 'none'"));
}
for(const key of files)assert(survey.includes('data-file="'+key+'"'));
assert.equal((site.match(/data-tale="/g)||[]).length,3);
assert(!site.includes('data-group="')&&!site.includes('data-pair="'));
console.log(count,"answer paths,",lo,"to",hi,"questions.",files.length,"inline plates. Both documents are local.");
console.log(percent.join(" → "));
