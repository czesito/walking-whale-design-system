import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {model as m,engine} from "./model.mjs";
const {items,newDraft,recalculate,updateChoice,clearChoice,setMemo,evaluate,summary,changes}=m;
const plain=x=>JSON.parse(JSON.stringify(x));
if(process.argv[2])assert.equal(engine,readFileSync(process.argv[2],"utf8").replaceAll("\r","").trim());
const options=id=>[null,...m.byId[id].rows.map(r=>r[0])];
const one=v=>v?[v]:[];
const flags=[[],["start","dive","glare","read","other"],["glare"],["dive"],["clear"],["unsure"]];
let n=0;
for(const route of options("route"))for(const under of options("under"))
 for(const hint of options("hint"))for(const life of options("life"))
  for(const friction of flags)for(const presence of options("presence")){
   const s=evaluate({route:one(route),under:one(under),hint:one(hint),life:one(life),friction,presence:one(presence)});
   assert.equal(s.skipped.includes("under"),route==="A");
   assert.equal(s.options.friction.includes("dive"),route!=="A");
   const muted=route==="A"||under==="vault"||under==="shoal";
   assert.equal(s.options.friction.includes("glare"),!muted);
   assert.equal(s.removed.length,route==="A"?2:muted?1:0);
   assert.equal(s.answers.friction.includes("glare"),friction.includes("glare")&&!muted);
   assert.equal(s.answers.friction.includes("dive"),friction.includes("dive")&&route!=="A");
   const length=s.visible.length;
   for(const id of s.skipped)assert(!s.answered.includes(id)&&!s.answers[id]);
   const cost=k=>Math.log1p(24*k/length)/Math.log(25);
   const score=s.visible.reduce((a,id,i)=>a+(s.answered.includes(id)?cost(i+1)-cost(i):0),0);
   assert.equal(s.percent,s.answered.length===length?100:Math.min(99,Math.round(100*score)));
   n++;
  }
const draft=newDraft();
let s=recalculate(draft);
const pick=(id,k)=>s=updateChoice(draft,s,id,k);
function write(id,text){setMemo(draft,s,id,text);s=recalculate(draft);}
assert(!s.percent&&!m.canReply(s));
write("route","Only this note");
assert(!s.percent&&m.canReply(s)&&summary(s).includes("Only this note"));
pick("route","AD");assert(s.percent>17);
pick("under","veil");write("under","underwater");
pick("hint","hand");pick("life","tide");pick("friction","dive");pick("friction","glare");
write("friction","light");pick("presence","later");
assert.equal(s.percent,100);
pick("route","A");
assert.equal(s.percent<100,true);
assert.deepEqual(plain(s.held),["route","friction"]);
assert.deepEqual(plain(s.answers.friction),[]);
assert(!summary(s).includes("underwater")&&!summary(s).includes("light"));
const past=s;
pick("route","AD");
assert.equal(s.percent,100);assert(changes(past,s).includes("恢復 1 題"));
assert(summary(s).includes("underwater")&&!summary(s).includes("light"));
write("friction","light");assert(summary(s).includes("light"));
pick("friction","clear");assert.deepEqual(plain(s.answers.friction),["clear"]);
assert(s.held.includes("friction"));
pick("friction","finger");assert.deepEqual(plain(s.answers.friction),["finger"]);
pick("friction","unsure");assert.deepEqual(plain(s.answers.friction),["unsure"]);
s=clearChoice(draft,"friction");assert(s.percent<100&&s.answers.friction.length===0);
assert.equal(items.length,6);
console.log(n,"paths and log weights passed. Restored, filtered and exclusive choices passed.");
