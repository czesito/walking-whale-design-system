import {strict as assert} from "node:assert";
import {readFileSync} from "node:fs";
import {model as m,engine} from "./model.mjs";
import {read} from "../system-08/common.mjs";
import {services,conversation} from "../system-08/story.mjs";
import {work} from "../home-07/work.mjs";
import {people} from "../home-06/people.mjs";
import {applyInk} from "./pigment.mjs";
import {recorder} from "./recorder.mjs";

if(process.argv[2])assert.equal(engine,readFileSync(process.argv[2],"utf8").replaceAll("\r","").trim());
const {items,newDraft,recalculate,updateChoice,setMemo,clearChoice,combination,reportText,canReply,evaluate,picks,groups,variants}=m;
assert.equal(items.length,12);
assert.equal(new Set(items.map(q=>q.id)).size,items.length);
const power=values=>Array.from({length:1<<values.length},(_,i)=>values.filter((_,j)=>i>>j&1));
const scopes=[...power(["next","save","link","field","send","pace"]),["all"],["unsure"],["adopt"]];
const prior=[...power(["nav","stories","meta"]),["keep"],["later"],["unsure"]];
let fewest=Infinity,most=0,total=0;
for(const scope of scopes)for(const shared of prior)for(const mode of ["use","public","hold",null])
 for(const next of ["tune","previous","plate",null]){
 const input={scope,shared,reason:["gestures","gestures"],whole:mode,nextStep:next};
 for(const k of groups)input[k]=variants[k].at(-1)[0];
 const s=evaluate(input),all=scope.length===0||scope.includes("all")||scope.includes("unsure");
 const merged=combination(s);
 const show=(key,yes)=>assert.equal(s.visible.includes(key),yes,key+" route "+scope);
 for(const {id,key,origin} of merged){
  const active=all||scope.includes(id==="error"?"field":id);
  show(id,active);
  assert.equal(key,active?input[id]:picks[id]);
  assert.equal(origin,active?"chosen":"proposed");
 }
 show("whole",!scope.includes("adopt"));
 const reasons=!shared.includes("keep")&&!shared.includes("later");
 show("reason",reasons);
 if(reasons){
  const gesture=shared.join(",")!=="meta";
  assert.equal(s.options.reason.includes("gestures"),gesture);
  assert.equal(s.answers.reason.length,gesture?1:0);
 }
 assert.equal(s.options.nextStep.includes("tune"),!scope.includes("adopt"));
 assert.equal(s.options.nextStep.includes("previous"),!shared.includes("keep"));
 assert.equal(s.skipped.length+s.visible.length,items.length);
 for(const id of s.skipped){
  assert.equal(s.answers[id],undefined);
  assert(!s.removed.some(v=>v.id===id));
 }
 const n=s.visible.length,f=i=>Math.log1p(24*i/n)/Math.log(25);
 const sum=s.visible.reduce((a,k,i)=>a+(s.answers[k].length?f(i+1)-f(i):0),0);
 assert.equal(s.percent,s.answered.length===n?100:Math.min(99,Math.round(sum*100)));
 assert.equal(s.answered.length,new Set(s.answered).size);
 fewest=Math.min(fewest,n);most=Math.max(most,n);total++;
}
assert.equal(fewest,3);assert.equal(most,12);
const draft=newDraft();
let s=recalculate(draft);
assert.equal(s.percent,0);assert(!canReply(s));
function choose(id,v){s=updateChoice(draft,s,id,v);}
let i=0;
for(const [key,val] of Object.entries({scope:"all",...picks,whole:"use",shared:"nav",reason:"gestures",nextStep:"tune"})){
 const before=s.percent;
 choose(key,val);i++;
 assert(s.percent>before);
 assert.equal(s.percent,Math.round(100*Math.log1p(24*i/12)/Math.log(25)));
 if(i===6)assert(s.percent>50);
 setMemo(draft,s,key,"memo-"+key);
}
s=recalculate(draft);
assert.equal(s.percent,100);assert(reportText(s).includes("memo-link"));
choose("scope","adopt");
assert.equal(s.percent<100,true);
assert(!reportText(s).includes("memo-link")&&!reportText(s).includes("memo-nextStep"));
choose("shared","keep");
assert(!reportText(s).includes("memo-reason"));
choose("scope","field");
assert(s.held.includes("field")&&s.held.includes("error"));
setMemo(draft,s,"field","reviewed");
s=clearChoice(draft,"error");
assert(reportText(s).includes("reviewed")&&reportText(s).includes("待定　修正提示"));
assert(!reportText(s).includes("V1"));
choose("scope","next");choose("scope","pace");choose("scope","unsure");
assert.equal(s.answers.scope.join(","),"unsure");
assert(!reportText(s).includes("memo-pace"));

const trim=s=>s.replace(/ data-cut="[^"]*"/g,"").replaceAll('class="ww-print ww-copper"','class="ww-print"').replace(/ data-ground="[^"]+"/g,"");
const painted=applyInk(services+conversation+work);
assert.equal(trim(painted),services+conversation+work);
assert.equal((painted.match(/class="ww-print ww-copper"/g)||[]).length,14);
const site=read("../ww-cis-home-09.html").split("<body")[1].split("<script")[0];
assert(site.includes(people));
assert.equal((site.match(/class="ww-print ww-copper"/g)||[]).length,14);
assert.equal((site.match(/data-ground="scene"/g)||[]).length,6);
assert(!site.match(/data-ink="p[134]"/));
assert(!recorder.includes("NaN")&&!recorder.includes("undefined"));
assert.equal((recorder.match(/data-spool=/g)||[]).length,2);
for(const page of ["home","tape","review"]){
 const html=read("../ww-cis-"+page+"-09.html");
 assert(!/(?:src|href)="https?:\/\//.test(html));
 assert(!html.includes("file:///"));
 assert(!html.includes("localStorage")&&!html.includes("sessionStorage"));
}
console.log(total,"routes across",fewest,"to",most,"questions. Reversals, progress, artwork and plates passed.");
