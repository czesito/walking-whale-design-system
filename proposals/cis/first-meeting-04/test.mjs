import {contracts} from "../../../scripts/contracts.mjs";
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {model as m,engine} from "./model.mjs";
import {records} from "./register.mjs";
import {words} from "../key-visual-03/model.mjs";
import {read} from "./ui.mjs";
const {items,evaluate,newDraft,recalculate,annotate,updateChoice,summary,setMemo,clearChoice}=m;
const json=s=>JSON.parse(JSON.stringify(s));
assert.equal(items.length,22);
assert.equal(new Set(records.map(r=>r.key)).size,38);
assert.equal(records.filter(r=>["type","hero","waterline"].includes(r.key)).length,0);
if(process.argv[2])assert.equal(engine,readFileSync(process.argv[2],"utf8").trim().replaceAll("\r",""));
const brand=read("../../../content/brand.md");
for(const line of [words.descriptor,words.opening.know,words.duration.intent,words.claim,...Object.values(words.origin)])
 assert(brand.includes(line),line);
const spec=JSON.parse(read("../../../assets/manifest.json")).spec.stacked;
for(const size of [160,220])assert.equal(Math.ceil(size*.5*spec.skeleton_height/spec.ink_width),size===160?18:24);
const values=id=>["",...m.byId[id].rows.map(r=>r[0])];
const sets=a=>Array.from({length:1<<a.length},(_,i)=>a.filter((k,j)=>(i>>j)&1));
const one=k=>k?[k]:[];
let tests=0,least=100,most=0;
for(const team of values("team"))for(const service of values("service"))
 for(const assist of values("assist"))for(const day of [...sets(["desk","article"]),["later"],["unsure"]])
 for(const tested of [...sets(["mouse","keys","grip","tap"]),["watch"],["unsure"]]){
  const s=evaluate({team:one(team),service:one(service),assist:one(assist),day,tested,
   touch:["grip"],choose:["set"],limit:["loop"],scope:["same"],feel:["miss","mouse","key"]});
  least=Math.min(s.visible.length,least);most=Math.max(s.visible.length,most);tests++;
  assert.equal(s.skipped.length+s.visible.length,22);
  for(const k of s.skipped)assert(!s.answers[k]&&!s.options[k]);
  assert.equal(s.skipped.includes("choose"),team==="none");
  assert.equal(s.skipped.includes("limit"),assist==="person");
  assert.equal(s.skipped.includes("feel"),tested.includes("watch"));
  assert.equal(s.options.scope.includes("same"),!["objects","question"].includes(service));
  const unknown=!tested.length||tested.includes("unsure");
  assert.equal(s.skipped.includes("touch"),!unknown&&!tested.includes("grip")&&!tested.includes("tap"));
  if(!s.skipped.includes("touch")){
   assert.equal(s.options.touch.includes("tap"),unknown||tested.includes("tap"));
   assert.equal(s.options.touch.includes("grip"),unknown||tested.includes("grip"));
  }
  for(const code of ["article","desk"])assert.equal(s.skipped.includes(code),!!day.length&&!day.includes("unsure")&&!day.includes(code));
  const c=i=>Math.log1p(24*i/s.visible.length)/Math.log(25);
  const pct=s.visible.reduce((v,k,i)=>v+(s.answers[k].length?c(i+1)-c(i):0),0);
  assert.equal(s.percent,Math.min(99,Math.round(pct*100)));
 }
assert.equal(least,16);assert.equal(most,22);
const markup=(owner,asset,extra="")=>'<span class="ww-logo-slot '+owner+'"><img class="ww-logo ww-logo--stacked" src="'+asset+'" alt="Walking Whale">'+extra+'</span>';
const misuse=s=>contracts(s).filter(x=>x.rule==="logo-slot").length;
const full="assets/wordmark/walking-whale-wordmark-stacked-abyss.svg";
assert.equal(misuse(markup("",full)),0);
assert.equal(misuse(markup("",full,"<span>Menu</span>")),1);
assert.equal(misuse(markup("ww-logo-slot--sm",full)),1);
assert.equal(misuse(markup("","assets/icon/walking-whale-icon-abyss.svg")),1);
assert.equal(misuse(markup("","assets/mark/walking-whale-mark-abyss.svg")),1);
const d=newDraft();
let s=recalculate(d);
const pick=(id,k,on=true)=>s=updateChoice(d,s,id,k,on);
const memo=(id,n)=>{setMemo(d,s,id,n);s=recalculate(d);};
assert.equal(s.percent,0);
pick("service","slice");pick("scope","same");memo("scope","DEEP");
pick("service","question");assert(!summary(s).includes("DEEP")&&s.held.includes("scope"));
pick("service","slice");assert(!summary(s).includes("DEEP"));memo("scope","DEEP");assert(summary(s).includes("DEEP"));
pick("tested","grip");pick("touch","grip");memo("touch","CONTROL");
pick("tested","watch");assert(!summary(s).includes("CONTROL"));
pick("tested","tap");assert(!summary(s).includes("CONTROL")&&s.held.includes("touch"));
assert.throws(()=>pick("touch","grip"));
pick("stock","button");s=annotate(d,s,"button","ACTION");assert(summary(s).includes("ACTION"));
pick("stock","none");assert(!summary(s).includes("ACTION"));assert.throws(()=>annotate(d,s,"button","HIDDEN"));
pick("stock","button");assert(!summary(s).includes("ACTION")&&s.parked.includes("button"));
s=annotate(d,s,"button","ACTION");assert(summary(s).includes("ACTION"));
s=clearChoice(d,"stock");assert(!summary(s).includes("ACTION"));
pick("day","desk");pick("day","article");pick("day","later");assert.deepEqual(json(s.answers.day),["later"]);
pick("day","desk");assert.deepEqual(json(s.answers.day),["desk"]);
const b=newDraft();s=recalculate(b);
for(const q of items){
 const k=({tested:"grip",day:"article",stock:"none"})[q.id]||q.rows[0][0];
 if(q.id==="day")s=updateChoice(b,s,q.id,"desk");
 s=updateChoice(b,s,q.id,k);
 if(q!==items.at(-1))assert(s.percent<100);
}
assert.equal(s.answered.length,22);assert.equal(s.percent,100);
assert(!/example.com|telephone|@/.test(summary(s)));
console.log(tests+" branching cases,",least+"–"+most+" questions, artwork, language, note restoration and progress passed.");
