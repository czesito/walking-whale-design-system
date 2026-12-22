import assert from "node:assert/strict";
import {engine} from "../language-01/catalog.mjs";
import {strokes} from "../../../tools/graphics/reference/marks.mjs";
import {draw,catalog,dimensions} from "../../../tools/graphics/drawing.mjs";
import {model,read} from "./model.mjs";
import {drawMark,smallSizes} from "./insignia.mjs";
const {items,byId,codes,evaluate,newDraft,recalculate,updateChoice,setMemo,canReply,summary,changes,priority}=model;
const clone=object=>JSON.parse(JSON.stringify(object));
if(process.argv[2])assert.equal(engine,read(process.argv[2]));
const original={camera:"camera",pen:"pen",pear:"pear",search:"find",grid:"switch",confirm:"check",filter:"filter"};
assert.deepEqual(catalog.filter(e=>e.origin==="reference").map(e=>e.id).sort(),Object.keys(original).sort());
for(const [id,study] of Object.entries(original)){
  for(const n of dimensions)assert.equal(draw(id,n),strokes(study,n,"b"));
}
assert.equal(codes.length,6);
for(const key of codes.slice(1)){
  const variants=smallSizes.map(n=>drawMark(key,n));
  assert.notEqual(variants[0],variants[1]);
  for(const svg of variants)assert(!/NaN|undefined|<image|<script/.test(svg));
}
assert.equal(items.length,7);
const subset=(list,bits)=>list.filter((_,i)=>bits&(1<<i));
const results=new Set();
let runs=0;
function audit(raw){
  const s=evaluate(raw),n=s.visible.length;
  assert.equal(n+s.skipped.length,items.length);
  assert.equal(new Set(s.visible).size,n);
  assert.deepEqual(clone(s),clone(evaluate(s.answers)));
  let lost=0,weight=0;
  const f=i=>Math.log1p(24*i/n)/Math.log(25);
  for(const [i,key] of s.visible.entries()){
    lost+=byId[key].rows.length-s.options[key].length;
    for(const v of s.answers[key])assert(s.options[key].includes(v));
    if(s.answers[key].length)weight+=f(i+1)-f(i);
  }
  for(const key of s.skipped){
    assert(!Object.hasOwn(s.options,key)&&!Object.hasOwn(s.answers,key));
    assert(!s.removed.some(r=>r.id===key));
  }
  assert.equal(s.removed.length,lost);
  assert.equal(s.percent,s.answered.length===n?100:Math.min(99,Math.round(weight*100)));
  results.add(s.visible.join("/"));runs++;
  return s;
}
const previous={first:"k3",tab:"new",change:"fine",confusion:"set0",contexts:"turn"};
for(let mask=0;mask<64;mask++){
  const seeds=subset(codes,mask);
  for(const review of [undefined,"ok","skip","symbols","framing",["framing","symbols"],"unsure"]){
    for(const first of [undefined,...codes,"none","tied","unsure"]){
      const s=audit({...previous,first,seeds,review});
      assert.equal(s.visible.includes("first"),seeds.length!==1);
      if(seeds.length===1)assert.equal(priority(s),seeds[0]);
      else assert.deepEqual(codes.filter(k=>s.options.first.includes(k)),seeds.length?seeds:codes);
      assert.deepEqual(codes.filter(k=>s.options.tab.includes(k)),codes);
      assert(!s.options.change.includes("fine"));
      for(const [key,name] of [["confusion","symbols"],["contexts","framing"]]){
        assert.equal(s.visible.includes(key),!review||review==="unsure"||review.includes(name));
      }
    }
  }
}
for(const seeds of ["tabonly","new","later","unsure"]){
  for(const review of ["ok","symbols","framing","unsure"])audit({...previous,seeds,review});
}
const short=audit({...previous,seeds:"later",review:"ok"});
assert.deepEqual(clone(short.visible),["seeds","review"]);assert.equal(short.percent,100);
assert.deepEqual(clone(audit({seeds:"tabonly",review:"ok"}).visible),["seeds","tab","change","review"]);
assert.deepEqual(clone(audit({seeds:"new",review:"skip"}).visible),["seeds","change","review"]);
assert(!audit({seeds:"new"}).options.change.includes("fine"));
assert(!audit({first:"none"}).options.change.includes("fine"));
assert(audit({seeds:"k2",first:"none"}).options.change.includes("fine"));
assert.equal(audit({}).percent,0);
assert(audit({seeds:"unsure"}).percent>audit({contexts:"unsure"}).percent);
const draft=newDraft();
let s=recalculate(draft);
const choose=(id,key,on=true)=>s=updateChoice(draft,s,id,key,on);
const memo=(id,text)=>{setMemo(draft,s,id,text);s=recalculate(draft);};
assert(!canReply(s));
memo("seeds","  只想看比較  ");
assert.equal(s.percent,0);assert(canReply(s));assert(summary(s).includes("只留備註\n備註　只想看比較"));
memo("seeds","");
choose("seeds","k2");choose("seeds","k3");
assert.throws(()=>choose("first","k0"),/Inactive/);
choose("first","k3");memo("first","old focus");
choose("tab","k2");choose("change","fine");memo("change","old detail");
choose("review","symbols");choose("review","framing");
choose("confusion","set0");memo("confusion","old pair");
const mid=s.percent;
choose("contexts","turn");memo("contexts","old scene");
assert.equal(s.answered.length,7);assert.equal(s.percent,100);
assert(mid<100&&mid>6/7*100);
assert(summary(s).includes("排序／清單檢視"));
choose("seeds","k3",false);
assert(!summary(s).includes("old focus"));assert.equal(priority(s),"k2");
choose("seeds","k1");assert(s.held.includes("first"));assert(!summary(s).includes("old focus"));
const before=s;
choose("seeds","k3");assert.equal(priority(s),"k3");assert(s.held.includes("first"));
assert(changes(before,s).includes("恢復 1 個選項"));
memo("first","new focus");assert(summary(s).includes("new focus"));
choose("tab","new");assert(s.held.includes("change"));assert(!summary(s).includes("old detail"));
choose("tab","k2");assert.equal(s.answers.change[0],"fine");assert(s.held.includes("change"));
memo("change","");assert(!s.held.length);
choose("review","ok");assert(!/old pair|old scene|排序/.test(summary(s)));
choose("seeds","later");assert(!/new focus|K3/.test(summary(s)));assert.equal(s.visible.length,2);
assert.throws(()=>choose("contexts","avoid"),/Inactive/);
const compact=s;
choose("review","unsure");assert(changes(compact,s).includes("恢復 2 題"));
assert(summary(s).includes("old pair")&&summary(s).includes("old scene"));
choose("confusion","clear");assert(!summary(s).includes("old pair"));assert(s.held.includes("confusion"));
choose("contexts","free");assert.deepEqual(clone(s.answers.contexts),["free"]);
choose("seeds","unsure");
assert.deepEqual(clone(s.answers.seeds),["unsure"]);
assert(summary(s).includes("new focus"));
assert(!canReply(recalculate(newDraft())));
console.log(runs,"branch checks,",results.size,"question sequences, note recovery and 21 reference paths verified.");
