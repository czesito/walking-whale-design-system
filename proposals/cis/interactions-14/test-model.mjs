import assert from "node:assert/strict";
import {model} from "./model.mjs";
import {rows} from "../close-13/inventory.mjs";
import {read,local} from "./art.mjs";
import {webStyle,validate,definedClasses} from "../../../scripts/validate-output.mjs";
const {items,evaluate,newDraft,recalculate,updateChoice,setMemo,reportText,clearChoice,changes}=model;
assert.equal(items.length,5);
assert.equal(rows.length,44);
assert.equal(new Set(rows.map(x=>x.original)).size,44);
const choices=items[1].rows.map(([v])=>v).filter(x=>x!=="unsure");
let count=0;
for(const decision of ["a","b","c","unsure","refine",null]){
 for(let mask=-1;mask<2**choices.length;mask++){
  const parts=mask<0?["unsure"]:choices.filter((_,i)=>mask&(1<<i));
  const has=(...values)=>values.some(k=>parts.includes(k));
  const u={decision,parts};
  const s=evaluate(u);
  const expected=["decision"];
  if(!decision||decision==="refine"){
   expected.push("parts");
   if(!has("unsure"))expected.push("base");
   if(!parts.length||has("action"))expected.push("press");
   if(!parts.length||has("art","motion","travel"))expected.push("pace");
  }
  assert.equal(s.visible.join("\n"),expected.join("\n"));
  if(s.visible.includes("pace")){
   assert.equal(s.options.pace.includes("move"),!parts.length||has("motion","travel"));
   assert.equal(s.options.pace.includes("pen"),!parts.length||has("motion","action"));
   assert.equal(s.options.pace.includes("more"),!parts.length||has("motion","art"));
  }
  if(s.visible.includes("base"))assert.equal(s.options.base.includes("fresh"),!parts.length||has("title","other"));
  assert.equal(s.visible.length+s.skipped.length,items.length);
  assert.equal(s.percent===100,s.answered.length===s.visible.length);
  for(const {id} of items){
   const t=evaluate(u);
   if(t.visible.includes(id)&&!t.answers[id].length)u[id]=id==="decision"?"refine":t.options[id][0];
  }
  assert.equal(evaluate(u).percent,100);
  count++;
 }
}
const d=newDraft();
let current=recalculate(d);
const select=(k,v,on=true)=>current=updateChoice(d,current,k,v,on);
select("decision","refine");
for(const x of ["action","motion","travel"])select("parts",x);
select("base","a");select("press","sign");select("pace","more");
setMemo(d,current,"press","hold-this");
setMemo(d,current,"pace","hidden-option");
current=recalculate(d);
assert.equal(current.percent,100);
select("parts","motion",false);
assert.ok(current.held.includes("pace")&&!reportText(current).includes("hidden-option"));
select("parts","action",false);
assert.ok(!reportText(current).includes("hold-this"));
select("parts","unsure");
assert.equal(current.answers.parts.length,1);
assert.equal(current.visible.join(),"decision,parts");
const prev=current;
select("parts","action");
assert.ok(changes(prev,current).includes("恢復"));
assert.ok(current.held.includes("press")&&!reportText(current).includes("hold-this"));
setMemo(d,current,"press","confirmed");
current=recalculate(d);
assert.ok(reportText(current).includes("confirmed"));
select("press","unsure");assert.equal(current.answers.press.length,1);
current=clearChoice(d,"press");assert.ok(!reportText(current).includes("confirmed"));
for(const k of ["a","b","c","unsure"]){
 select("decision",k);
 assert.equal(current.percent,100);
 assert.match(reportText(current),/已答 1 題，共 1 題/);
 assert.ok(!reportText(current).includes("hold-this"));
}
const core=local("dist/ww.css"),classes=definedClasses(core);
const validateSheet=(variant,css,c)=>validate(`<style data-ww-system="${variant}">${css}</style><div class="${c}"></div>`,classes,core).map(i=>i.rule);
assert(!classes.has("ww-web")&&!classes.has("ww-guide"));
assert.equal(validateSheet("web",webStyle(core,"web"),"ww-web").length,0);
assert.ok(validateSheet("web",webStyle(core,"web"),"ww-guide").includes("class"));
assert.ok(validateSheet("web",webStyle(core,"web")+" p{opacity:0}","ww-web").includes("style"));
assert.ok(validateSheet("web-guide",core,"ww-guide").includes("style"));
assert.ok(validateSheet("../web",webStyle(core,"web"),"ww-web").includes("style"));
assert.ok(!classes.has("ww-web")&&!classes.has("ww-guide"));
assert.throws(()=>webStyle(core,"../web"));
for(const version of ["hant","review"]){
 const s=read("../ww-cis-"+version+"-14.html");
 const copy=s.split("<body ").at(-1).split("<script>")[0];
 assert.equal(copy.match(/走路鯨魚/g)?.length,1);
 assert.ok(copy.indexOf("走路鯨魚")>copy.indexOf("<footer"));
 assert.equal(copy.includes('id="questions"'),version==="review");
 assert.ok(!/https?:\/\//.test(s.replace(/http:\/\/www\.w3\.org\/(?:2000\/svg|1999\/xlink)/g,"").replace(/<script[^]*?<\/script>/g,"")));
}
console.log("Verified",count,"answer combinations, adaptive progress, note recovery, 44 entries and registered web styles.");
