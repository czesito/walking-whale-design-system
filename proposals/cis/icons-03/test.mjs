import assert from "node:assert/strict";
import {model as m,read,engine} from "./model.mjs";
import {art,definitions} from "./display.mjs";
import {art as earlier} from "../icons-02/display.mjs";
import {origin,lab,compose,assemblies} from "./parts.mjs";
import {families,mixes,menu} from "./catalog.mjs";
const {newDraft,recalculate,evaluate,updateChoice,setMemo,canReply,summary,changes,priority}=m;
const plain=x=>JSON.parse(JSON.stringify(x));
if(process.argv[2])assert.equal(engine,read(process.argv[2]));
assert.equal(m.items.length,8);
assert.equal(m.codes.length,30);
assert.equal(new Set(m.codes).size,30);
assert.deepEqual(Object.values(families).map(r=>r.length),[6,6,6,6]);
assert.equal(mixes.length,72);assert.equal(new Set(mixes.map(compose)).size,72);
assert.equal(origin,earlier.k0b(64));
for(const id of menu.prior)assert.equal(art[id],earlier[id](64));
for(const [k,code] of Object.entries(assemblies))assert.equal(lab[k],compose(code));
const defs=definitions();
assert(!/NaN|undefined|<script|<image|<text/.test(defs));
assert.equal((defs.match(/id="drawing-/g)||[]).length,102);
const ids=[...defs.matchAll(/id="([^"]+)"/g)].map(a=>a[1]);
assert.equal(ids.length,new Set(ids).size);
for(const match of defs.matchAll(/href="#([^"]+)"/g))assert(ids.includes(match[1]));
const scenarios=new Set();
let count=0;
function audit(raw){
 const s=evaluate(raw),n=s.visible.length;
 assert.equal(n+s.skipped.length,8);
 assert.equal(n,new Set(s.visible).size);
 assert.deepEqual(plain(s),plain(evaluate(s.answers)));
 for(const id of s.skipped){
   assert(!Object.hasOwn(s.options,id)&&!Object.hasOwn(s.answers,id));
   assert(!s.removed.some(x=>x.id===id));
 }
 const f=i=>Math.log1p(24*i/n)/Math.log(25);
 const weight=s.visible.reduce((sum,id,i)=>sum+(s.answered.includes(id)?f(i+1)-f(i):0),0);
 assert.equal(s.percent,s.answered.length===n?100:Math.min(99,Math.round(weight*100)));
 const q=s.answers;
 assert.equal(s.visible.includes("role"),!(q.letter.includes("pass")&&q.trace.includes("pass")));
 assert.equal(s.visible.includes("finish"),!["none","unsure","tied"].includes(q.choice[0]));
 const fixed=["k0b",...menu.prior];
 const short=Object.keys(families).flatMap(id=>{
   if(["letter","trace"].includes(id)&&["borrow","stop"].includes(q.role?.[0]))return [];
   return !q[id].length||q[id].includes("unsure")?[...m.groups[id]]:q[id].filter(k=>k!=="pass");
 });
 const added=q.mix.filter(k=>m.mixKeys.includes(k)).map(m.instance);
 const eligible=new Set([...fixed,...short,...added]);
 assert.deepEqual(s.options.choice.filter(k=>m.codes.includes(k)||m.mixKeys.includes(k)).sort().join(),[...eligible].sort().join());
 assert.equal(s.removed.length,m.codes.filter(k=>!eligible.has(k)).length);
 assert.equal(new Set(s.removed.map(r=>r.id+"="+r.value)).size,s.removed.length);
 assert.equal(priority(s),eligible.has(q.choice[0])?q.choice[0]:undefined);
 for(const id of s.visible)for(const v of q[id])assert(s.options[id].includes(v));
 scenarios.add(s.visible.join());count++;
}
for(const n of [[],["pass"],["unsure"],["b01","b04"]])
 for(const letter of [[],["pass"],["unsure"],["p05"]])
  for(const trace of [[],["pass"],["unsure"],["p10","p11"]])
   for(const role of [[],["borrow"],["stop"],["own"],["unsure"]])
    for(const choice of [[],["none"],["tied"],["b04"],["m1111"],["p11"],["sl4"],["k0b"]])
     audit({stance:n,weight:["b08"],mix:n.length?["m0110","m1111"]:[],letter,trace,role,choice,finish:["keep"]});
for(const key of m.mixKeys){
 audit({stance:["pass"],mix:[key],choice:[m.instance(key)]});
 assert.equal(m.recipe(key).split(" × ").length,4);
}
assert.equal(scenarios.size,4);
let d=newDraft(),s=recalculate(d);
const vote=(id,k,on=true)=>s=updateChoice(d,s,id,k,on);
const note=(id,text)=>{setMemo(d,s,id,text);s=recalculate(d);};
const out=()=>summary(s);
assert(!canReply(s));note("stance"," 留白 ");assert(canReply(s));
assert.equal(s.percent,0);assert(out().includes("只留備註\n備註　留白"));note("stance","");
vote("stance","b04");vote("weight","b08");
assert.throws(()=>vote("choice","m1111"),/Inactive/);
vote("mix","m0110");vote("mix","m1111");vote("mix","m0111");
assert.equal(s.options.choice.filter(k=>k==="b04").length,1);
assert(!s.options.choice.includes("m0110"));
assert(out().includes("M0110（同 B04）")&&out().includes("M1111　仰首 × 跨步 × 長尾 × 疏骨"));
vote("letter","p05");assert(s.percent>50&&s.percent<100);
vote("trace","p11");vote("role","own");note("role","FEET");
vote("choice","m1111");note("choice","TRIAL");assert(s.percent>87.5&&s.percent<100);
vote("finish","merge");note("finish","SIZE");assert.equal(s.percent,100);
const before=s;
vote("mix","m1111",false);
assert(!out().includes("TRIAL")&&!out().includes("SIZE")&&!out().includes("M1111"));
assert(changes(before,s).includes("舊備註")&&s.held.includes("choice"));
vote("mix","m1111");assert(out().includes("SIZE")&&!out().includes("TRIAL"));
note("choice","RECONFIRM");assert(out().includes("RECONFIRM"));
vote("choice","p11");vote("finish","space");note("finish","HEEL");
assert(out().includes("HEEL")&&!out().includes("SIZE"));
vote("role","borrow");assert(!priority(s)&&!out().includes("HEEL")&&!out().includes("FEET"));
assert.throws(()=>vote("choice","p11"),/Inactive/);
vote("role","own");assert.equal(priority(s),"p11");assert(out().includes("HEEL"));
note("role","FEET");vote("letter","pass");vote("trace","pass");
assert(s.skipped.includes("role")&&!out().includes("FEET")&&!out().includes("HEEL"));
const skipped=s;vote("trace","unsure");
assert(changes(skipped,s).includes("恢復 1 題"));assert(out().includes("FEET"));
vote("mix","pass");assert(!out().includes("M1111")&&!s.options.choice.includes("m1111"));
vote("choice","none");assert(!s.visible.includes("finish"));assert.equal(s.percent,100);
assert(!out().includes("HEEL")&&!out().includes("SIZE"));
assert(!canReply(recalculate(newDraft())));
console.log(count,"question states,",scenarios.size,"routes, 30 study and reference drawings, 72 combinations and note recovery passed.");
