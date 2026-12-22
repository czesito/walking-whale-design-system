import assert from "node:assert/strict";
import {model as m,read,engine} from "./model.mjs";
import {art} from "./display.mjs";
import {drawMark} from "../icons-01/insignia.mjs";
import {families} from "./catalog.mjs";
const {newDraft,recalculate,evaluate,updateChoice,setMemo,canReply,summary,changes,priority}=m;
const plain=x=>JSON.parse(JSON.stringify(x));
if(process.argv[2])assert.equal(engine,read(process.argv[2]));
assert.equal(m.items.length,8);
assert.equal(m.codes.length,25);
assert.equal(new Set(m.codes).size,25);
assert.deepEqual(Object.values(families).map(r=>r.length),[9,6,6,4]);
for(const k of m.codes){
  const shapes=[16,32,64].map(n=>art[k](n));
  assert(shapes.every(v=>v.includes("<path")&&!/NaN|undefined|<script|<image|<text/.test(v)));
  if(k==="k0"||k==="k4")assert.deepEqual(shapes,[16,32,64].map(n=>drawMark(k,n)));
  else assert.equal(new Set(shapes).size,3,k);
}
const distinct=new Set();
let count=0;
function audit(r){
  const s=evaluate(r),n=s.visible.length;
  assert.equal(n+s.skipped.length,8);
  assert.equal(n,new Set(s.visible).size);
  assert.deepEqual(plain(s),plain(evaluate(s.answers)));
  for(const id of s.skipped){
    assert(!Object.hasOwn(s.options,id)&&!Object.hasOwn(s.answers,id));
    assert(!s.removed.some(x=>x.id===id));
  }
  let removed=0,progress=0;
  const f=i=>Math.log1p(24*i/n)/Math.log(25);
  for(const [i,id] of s.visible.entries()){
    removed+=m.byId[id].rows.length-s.options[id].length;
    if(s.answers[id].length)progress+=f(i+1)-f(i);
    for(const v of s.answers[id])assert(s.options[id].includes(v));
  }
  assert.equal(removed,s.removed.length);
  assert.equal(s.percent,s.answered.length===n?100:Math.min(99,Math.round(progress*100)));
  const eligible=Object.keys(families).flatMap(id=>{
    const chosen=s.answers[id],group=[...m.groups[id]];
    return !chosen.length||chosen.includes("unsure")?group:group.filter(k=>chosen.includes(k));
  });
  assert.equal(s.visible.includes("avatar"),eligible.length>=2);
  if(eligible.length===1)assert.equal(priority(s),eligible[0]);
  if(eligible.length>1)assert.deepEqual(plain(s.options.avatar.filter(k=>m.codes.includes(k))),eligible);
  assert(m.codes.every(k=>s.options.tab.includes(k)));
  assert.equal(s.visible.includes("meaning"),!(s.answers.slash.includes("pass")&&s.answers.tab.some(k=>!k.startsWith("sl")&&k!=="unsure")));
  if(s.visible.includes("finish")&&priority(s)&&priority(s)===m.favicon(s))assert(!s.options.finish.includes("together"));
  if(s.answers.tab.includes("new"))assert(!s.options.finish?.includes("fine"));
  distinct.add(s.visible.join("-"));count++;
  return s;
}
const rows=id=>[[],"pass","unsure",m.groups[id][0],m.groups[id].slice(1,3)];
for(const slash of rows("slash"))for(const roman of rows("roman"))for(const sea of rows("sea"))for(const curl of rows("curl")){
  for(const tab of ["sl1","ww3","k4","new","unsure",[]]){
    audit({slash,roman,sea,curl,tab,avatar:"sl1",meaning:["other","letter"],finish:"together"});
    audit({slash,roman,sea,curl,tab,avatar:"later",meaning:["shape"],finish:"fine"});
  }
}
assert.equal(audit({}).percent,0);
const empty={slash:"pass",roman:"pass",sea:"pass",curl:"pass",tab:"new"};
const s0=audit(empty);
assert.deepEqual(plain(s0.visible),["slash","roman","sea","curl","tab"]);
assert.equal(s0.percent,100);assert.equal(s0.removed.length,0);
assert(audit({slash:"pass"}).percent>audit({finish:"other"}).percent);
assert.equal(audit({...empty,tab:"sl7"}).visible.length,7);
const single=audit({...empty,roman:"ww3",tab:"ww3"});
assert.equal(priority(single),"ww3");assert.equal(single.visible.length,6);
assert(!single.options.finish.includes("combine"));
assert(!single.options.finish.includes("together"));
assert(!audit({...empty,roman:"ww3",sea:"k4",avatar:"tied"}).visible.includes("finish"));
const d=newDraft();
let s=recalculate(d);
const vote=(id,k,on=true)=>s=updateChoice(d,s,id,k,on);
const note=(id,text)=>{setMemo(d,s,id,text);s=recalculate(d);};
const out=()=>summary(s);
assert(!canReply(s));note("slash"," 留白 ");assert(canReply(s));
assert.equal(s.percent,0);
assert(out().includes("只留備註\n備註　留白"));
note("slash","");
vote("slash","sl7");vote("slash","sl1");vote("roman","ww3");vote("sea","k4a");vote("curl","k0b");
assert.throws(()=>vote("avatar","sl5"),/Inactive/);
vote("avatar","sl7");note("avatar","FOCUS");
vote("tab","k4");
vote("meaning","with");vote("meaning","letter");vote("meaning","shape");
assert.deepEqual(plain(s.answers.meaning),["shape"]);
note("meaning","READING");
assert(s.percent<100&&s.percent>7/8*100);
vote("finish","together");note("finish","PAIR");
assert.equal(s.percent,100);assert.equal(s.visible.length,8);
assert(out().includes("PAIR")&&out().includes("FOCUS")&&out().includes("READING"));
const before=s;
vote("tab","sl7");
assert(!s.options.finish.includes("together"));assert(!out().includes("PAIR"));
assert(changes(before,s).includes("重選下一步"));
vote("finish","fine");note("finish","ALTERNATE");
vote("tab","k4");assert(out().includes("PAIR")&&!out().includes("ALTERNATE"));
vote("slash","sl7",false);
assert(s.held.includes("avatar"));assert(!out().includes("PAIR")&&!out().includes("FOCUS"));
vote("slash","sl7");assert(out().includes("PAIR"));assert(!out().includes("FOCUS"));
note("avatar","RECONFIRM");
assert(out().includes("RECONFIRM"));
vote("slash","pass");
assert(!out().includes("READING")&&!out().includes("RECONFIRM")&&!out().includes("PAIR"));
assert.throws(()=>vote("meaning","shape"),/Inactive/);
const noMeaning=s;
vote("tab","sl1");
assert(out().includes("READING"));assert(changes(noMeaning,s).includes("恢復 1 題"));
vote("roman","pass");vote("sea","pass");
assert(!s.visible.includes("avatar"));assert(out().includes("頭像僅圈一款　K0B"));
vote("curl","pass");vote("tab","new");
assert.equal(s.visible.length,5);
assert(!out().includes("頭像僅圈一款")&&!out().includes("READING"));
assert.equal(s.percent,100);
assert(!canReply(recalculate(newDraft())));
console.log(count,"question states,",distinct.size,"routes, 75 drawings, pair changes and recovery passed.");
