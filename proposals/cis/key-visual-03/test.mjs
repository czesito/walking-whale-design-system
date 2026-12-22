import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {model as m,engine} from "./model.mjs";
const {items,newDraft,recalculate,updateChoice,clearChoice,setMemo,evaluate,summary,changes}=m;
const plain=x=>JSON.parse(JSON.stringify(x));
if(process.argv[2])assert.equal(engine,readFileSync(process.argv[2],"utf8").replaceAll("\r","").trim());
const options=id=>[null,...m.byId[id].rows.map(r=>r[0])];
const one=v=>v?[v]:[];
import {catalog,groups} from "./index.mjs";
import {revisions} from "./revisions.mjs";
assert.equal(catalog.length,41);
assert.equal(groups.length,8);
assert.equal(items.length,25);
assert.equal(new Set(items.map(q=>q.id)).size,items.length);
assert.deepEqual(Object.keys(revisions).sort(),catalog.map(r=>r[0]).sort());
assert.deepEqual(plain(evaluate().visible),items.map(q=>q.id).join().split(","));
let n=0,min=25;
function inspect(raw){
 const s=evaluate(raw);n++;
 const visible=plain(s.visible);
 assert.equal(s.skipped.length+visible.length,25);
 for(const k of s.skipped)assert(!s.answers[k]&&!s.options[k]);
 for(const key of visible)for(const k of s.answers[key])assert(s.options[key].includes(k));
 const v=visible.reduce((z,id,i)=>{
  const f=x=>Math.log1p(24*x/visible.length)/Math.log1p(24);
  return z+(s.answered.includes(id)?f(i+1)-f(i):0);
 },0);
 assert.equal(s.percent,s.answered.length===visible.length?100:Math.min(99,Math.round(v*100)));
 min=Math.min(min,visible.length);
 return s;
}
for(const first of options("first"))for(const returning of [[],["partner"],["team"],["member"],["partner","member"],["reader"],["later"],["unsure"],["other"]])
 for(const reach of options("reach"))for(const origin of ["name","private"])for(const areas of ["delegate","act","all"]){
  const s=inspect({first:one(first),returning,reach:one(reach),origin:one(origin),tested:["watch"],areas:one(areas),stock:["none"],next:["project"]});
  assert.equal(s.skipped.includes("pod"),origin==="private");
  assert.equal(s.skipped.includes("inquiry"),["example","try","later"].includes(first));
  assert.equal(s.skipped.includes("stock"),areas==="delegate");
  assert.equal(s.skipped.includes("reasons"),areas!=="delegate");
  assert.equal(s.skipped.includes("collab"),!!returning.length&&!returning.some(k=>["partner","team","other","unsure"].includes(k)));
  assert.equal(s.skipped.includes("outcome"),!s.options.next.includes("tool"));
  assert.equal(s.options.next.includes("project"),reach!=="public"&&!s.skipped.includes("collab"));
 }
for(let mask=0;mask<256;mask++){
 const selected=groups.filter((g,i)=>mask&(1<<i)),areas=selected.map(g=>g.id);
 const s=inspect({areas,stock:catalog.map(r=>r[0])});
 const count=(mask?selected:groups).reduce((sum,g)=>sum+g.parts.length,0);
 assert.equal(s.answers.stock.length,count);
 assert.equal(s.removed.length,41-count);
}
for(const tested of [[],["watch"],["keys"],["unsure"],["mouse"],["touch"],["mouse","touch"],["keys","touch"]]){
 const s=inspect({tested,feel:["grip","delay","vertical"]});
 if(tested.includes("watch")){assert(!s.options.feel);continue;}
 const open=!tested.length||tested.includes("unsure");
 assert.equal(s.options.feel.includes("scroll"),open||tested.includes("touch"));
 assert.equal(s.options.feel.includes("chase"),open||tested.includes("mouse"));
 assert.equal(s.options.feel.includes("vertical"),open||tested.includes("touch")||tested.includes("mouse"));
}
const draft=newDraft();
let state=recalculate(draft);
const choose=(id,k,on=true)=>state=updateChoice(draft,state,id,k,on);
const memo=(id,v)=>{setMemo(draft,state,id,v);state=recalculate(draft);};
assert.equal(state.percent,0);
choose("tested","touch");choose("feel","grip");memo("feel","GRIP");
choose("tested","mouse");choose("tested","touch",false);
assert(!summary(state).includes("GRIP")&&state.held.includes("feel"));
choose("tested","touch");assert(!summary(state).includes("GRIP"));
assert(state.answers.feel.includes("grip"));memo("feel","GRIP");
assert(summary(state).includes("GRIP"));
choose("tested","watch");assert(state.skipped.includes("feel")&&!summary(state).includes("GRIP"));
choose("tested","touch");assert(state.held.includes("feel")&&!summary(state).includes("GRIP"));
choose("areas","all");choose("stock","form");choose("stock","logo");
state=m.annotate(draft,state,"form","PAPER");
state=m.annotate(draft,state,"logo","MARK");
memo("stock","BOTH");
choose("areas","act");
assert(summary(state).includes("PAPER")&&!/BOTH|MARK/.test(summary(state)));
assert.throws(()=>m.annotate(draft,state,"logo","HIDDEN"));
assert.throws(()=>choose("stock","logo"));
const before=state;choose("areas","all");
assert.equal(changes(before,state),"恢復 37 個選項　有舊備註待確認");
assert(state.parked.includes("logo")&&!/MARK/.test(summary(state)));
choose("areas","delegate");assert(!/PAPER|MARK|BOTH/.test(summary(state)));
choose("areas","all");assert(state.parked.includes("form"));
state=m.annotate(draft,state,"form","CLEARED");assert(summary(state).includes("CLEARED"));
choose("stock","none");assert.deepEqual(plain(state.answers.stock),["none"]);
choose("stock","form");assert.deepEqual(plain(state.answers.stock),["form"]);
choose("stock","unsure");assert.deepEqual(plain(state.answers.stock),["unsure"]);
choose("origin","private");assert(!state.visible.includes("pod"));
const old=state;
state=clearChoice(draft,"origin");assert(changes(old,state).includes("恢復 1 題"));
choose("cover","split");
assert.equal(m.chosen(state,{},true).cover,"note");assert.equal(m.chosen(state,{},false).cover,"display");
choose("next","read");assert(m.direction(state)[0].includes("同事"));
assert(!summary(state).includes("依您指定的情境"));
assert(!m.canReply(recalculate(newDraft())));
assert.equal(min,19);
const all=newDraft();let complete=recalculate(all);
for(const q of items){
 const option=({first:"fit",returning:"partner",areas:"all",stock:"button"})[q.id]||q.rows[0][0];
 if(q.id==="returning")complete=updateChoice(all,complete,q.id,"member");
 complete=updateChoice(all,complete,q.id,option);
 if(q.id!==items.at(-1).id)assert(complete.percent<100);
}
assert.equal(complete.answered.length,25);assert.equal(complete.percent,100);
console.log(n,"branch cases passed,",min,"to 25 questions, 41 revision notes, copy and progress verified.");
