import assert from "node:assert/strict";
import {model as m,engine,read} from "./model.mjs";
import {definitions} from "./display.mjs";
import {codes,details,poses,partsFor,pieces,placed,drawing} from "./drawings.mjs";
import {counts,aliases} from "./catalog.mjs";
import {compose} from "../icons-03/parts.mjs";
import {fit} from "../icons-03/catalog.mjs";
import {relief} from "../icons-03/relief.mjs";
const {newDraft,recalculate,updateChoice,clearChoice,setMemo,evaluate,summary,proofOf,canReply,changes}=m;
const plain=x=>JSON.parse(JSON.stringify(x));
if(process.argv[2])assert.equal(engine,read(process.argv[2]));
const xml=definitions();
const ids=[...xml.matchAll(/id="([^"]+)"/g)].map(a=>a[1]);
assert.equal(ids.length,new Set(ids).size);
assert.equal(ids.filter(k=>k.startsWith("drawing-")).length,24);
for(const ref of xml.matchAll(/href="#([^"]+)"/g))assert(ids.includes(ref[1]));
assert(!/NaN|undefined|<text|<image|<script/.test(xml));
assert.equal(codes.length,24);assert.equal(new Set(codes.map(k=>placed(k))).size,24);
for(const [k,c] of Object.entries({"k0b-d13":"0000","b02-d13":"2100","b04-d09":"0111","b04-d13":"0110"})){
 const [x,y,z]=fit(c);
 assert.equal(drawing(k),compose(c));
 assert.equal(placed(k),'<'+'g transform="translate(50 50) scale('+z+') translate(-'+x+' -'+y+')">'+compose(c)+'</g>');
 assert(aliases[k]);
}
for(const k of codes){
 const [p,d]=k.split("-");
 const layers=partsFor(k),[type,i]=layers[1],body=pieces[type][i];
 const [j,r]=counts[d];
 assert.equal((body.match(/<path /g)||[]).length,j+r,k);
 assert.equal((body.match(/translate\(-497 -42\)/g)||[]).length,d==="d09"?0:j,k);
 const outside=layers.filter(([a])=>a!=="body");
 assert.deepEqual(outside,partsFor(p+"-d13").filter(([a])=>a!=="body"));
 assert.deepEqual(layers[1],partsFor("k0b-"+d)[1]);
 assert(!drawing(k).includes(relief.b07));
}
assert.deepEqual(partsFor("b14-d10").slice(0,3),partsFor("b13-d10").slice(0,3));
assert.deepEqual(partsFor("b15-d13").slice(0,3),partsFor("b02-d13").slice(0,3));
assert.equal(partsFor("b04-d09")[2][1],partsFor("b02-d13")[2][1]);
const routes=new Set();
let n=0;
for(const p of [null,...poses,"intact","unsure","other"])
 for(const d of [null,...details,"unsure"])
  for(const proof of [null,"approve","refine","pair","unsure"])
   for(const focus of [[],["jaw"],["step","bones","scale","tail"],["together"],["other"],["unsure"]]){
    const s=evaluate({pose:p,detail:d,proof,focus});
    const target=p==="intact"?"k0b-d13":poses.includes(p)&&details.includes(d)?p+"-"+d:"";
    assert.equal(proofOf(s),target);
    assert.equal(s.visible.includes("detail"),!["intact","other"].includes(p));
    assert.equal(s.visible.includes("proof"),!["unsure","other"].includes(p)&&(d!=="unsure"||p==="intact"));
    assert.equal(s.visible.includes("focus"),!(target&&proof==="approve"));
    assert.equal(s.removed.length,p==="other"?3:0);
    assert.equal(s.visible.length+s.skipped.length,4);
    assert.deepEqual(plain(evaluate(s.answers)),plain(s));
    let progress=0;
    const f=i=>Math.log1p(24*i/s.visible.length)/Math.log(25);
    for(const [i,k] of s.visible.entries()){
      assert(s.answers[k].every(v=>s.options[k].includes(v)));
      if(s.answers[k].length)progress+=f(i+1)-f(i);
    }
    for(const k of s.skipped){
      assert(!Object.hasOwn(s.answers,k)&&!Object.hasOwn(s.options,k));
      assert(!s.removed.some(r=>r.id===k));
    }
    assert.equal(s.percent,s.visible.length===s.answered.length?100:Math.min(99,Math.round(progress*100)));
    if(!target)assert(!s.answers.proof?.includes("approve"));
    routes.add(s.visible.join(","));n++;
   }
let draft=newDraft(),s=recalculate(draft);
const vote=(q,k,on=true)=>s=updateChoice(draft,s,q,k,on);
const note=(q,v)=>{setMemo(draft,s,q,v);s=recalculate(draft);};
const out=()=>summary(s);
assert(!canReply(s));assert.throws(()=>vote("proof","approve"),/Inactive/);
note("pose"," 自由意見 ");assert(canReply(s)&&s.percent===0&&out().includes("只留備註"));
note("pose","");vote("pose","b04");vote("detail","d09");
assert(s.percent>50&&s.percent<100);
note("detail","ORIGINAL-DETAIL");
vote("proof","refine");note("proof","ORIGINAL-PROOF");
vote("focus","jaw");vote("focus","tail");note("focus","PARTS");
assert.equal(s.percent,100);
assert(out().includes("M0111 原稿")&&out().includes("PARTS"));
vote("pose","intact");
assert.equal(proofOf(s),"k0b-d13");
assert(!out().includes("M0111")&&!out().includes("ORIGINAL")&&!out().includes("PARTS"));
assert.throws(()=>vote("detail","d08"),/Inactive/);
vote("proof","approve");note("proof","APPROVED");
assert.equal(s.percent,100);assert.equal(s.visible.length,2);
const two=s;
vote("pose","b04");assert.equal(proofOf(s),"b04-d09");
assert(changes(two,s).includes("已取消先前"));
assert(!out().includes("APPROVED")&&out().includes("ORIGINAL-PROOF")&&out().includes("PARTS"));
vote("pose","intact");assert(!s.answers.proof.includes("approve")&&!out().includes("APPROVED"));
assert(s.held.includes("proof"));
vote("pose","b04");vote("detail","d10");
assert(!out().includes("ORIGINAL")&&!out().includes("PARTS"));assert(s.held.includes("detail"));
vote("detail","d09");assert(s.held.includes("detail"));note("detail","RECONFIRMED");
assert(out().includes("RECONFIRMED"));
vote("proof","approve");assert(!out().includes("PARTS"));assert(!out().includes("ORIGINAL-PROOF"));
assert.throws(()=>vote("focus","tail"),/Inactive/);
vote("proof","refine");assert(out().includes("PARTS"));
vote("focus","unsure");assert.deepEqual(plain(s.answers.focus),["unsure"]);
assert(!out().includes("PARTS"));
vote("pose","other");
assert.equal(s.options.focus.length,5);
assert.throws(()=>vote("focus","scale"),/Inactive/);
assert(!out().includes("RECONFIRMED"));
s=clearChoice(draft,"pose");assert.equal(proofOf(s),"");assert(!out().includes("可以，就用"));
console.log(n,"states,",routes.size,"routes,",codes.length,"unique combinations. References, reversible edits and approval checks passed.");
