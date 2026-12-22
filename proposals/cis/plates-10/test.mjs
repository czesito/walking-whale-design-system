import {strict as assert} from "node:assert";
import {readFileSync} from "node:fs";
import {model as m,engine} from "./model.mjs";
import {read} from "../system-08/common.mjs";
import {matrix,pins} from "./print.mjs";
import {icon} from "../home-06/lib.mjs";
import {pen,sendArrow} from "./control.mjs";

if(process.argv[2])assert.equal(engine,readFileSync(process.argv[2],"utf8").replaceAll("\r","").trim());
const {items,picks,evaluate,groups,variants,combination,newDraft,recalculate,updateChoice,setMemo,clearChoice,reportText,canReply}=m;
assert.equal(items.length,13);
assert.equal(new Set(items.map(q=>q.id)).size,items.length);
assert.equal(pen,sendArrow);assert(pen.includes(icon()));
assert(!pen.includes("__join")&&!pen.includes("Send"));
for(let spread=0;spread<=100;spread++){
 for(let i=0;i<3;i++){
  const [a,b,c,d,e,f]=matrix(i,spread,0);
  assert(a*d-b*c>.3);
  for(const x of [0,960])for(const y of [0,410]){
   assert(a*x+c*y+e>0&&a*x+c*y+e<1200);
   assert(b*x+d*y+f>0&&b*x+d*y+f<760);
  }
 }
}
for(const [layer,x,y] of pins){
 const [a,b,c,d,e,f]=matrix(layer,0,0);
 assert.equal(a*x+c*y+e,x+120);assert.equal(b*x+d*y+f,y+180);
}
for(const q of items){
 assert.equal(q.rows.length,new Set(q.rows.map(r=>r[0])).size);
 if(groups.includes(q.id))assert(variants[q.id].some(row=>row[0]===picks[q.id]));
}
const power=values=>Array.from({length:1<<values.length},(_,i)=>values.filter((_,j)=>i>>j&1));
const scopes=[...power(["plate","voices","tools"]),["all"],["unsure"],["adopt"]];
const usage=[...power(["services","cases","essay","tool"]),["fewer"],["unsure"]];
let min=Infinity,max=0,routes=0;
function check(s){
 const n=s.visible.length,f=i=>Math.log1p(24*i/n)/Math.log(25);
 const sum=s.visible.reduce((a,k,i)=>a+(s.answers[k].length?f(i+1)-f(i):0),0);
 assert.equal(s.percent,s.answered.length===n?100:Math.min(99,Math.round(sum*100)));
 assert.equal(s.answered.length,new Set(s.answered).size);
 assert.equal(s.skipped.length+s.visible.length,items.length);
 for(const id of s.skipped){
  assert.equal(s.answers[id],undefined);
  assert(!s.removed.some(v=>v.id===id));
 }
 min=Math.min(min,n);max=Math.max(max,n);routes++;
}
for(const scope of scopes)for(const use of usage)for(const whole of [null,"detail","public","use","hold"])
 for(const nextStep of [null,"revise","teach","reading"]){
 const raw={scope,use,whole,nextStep};
 for(const k of groups)raw[k]=variants[k].at(-1)[0];
 const s=evaluate(raw);
 const all=!scope.length||scope.includes("all")||scope.includes("unsure");
 const expected=area=>all||scope.includes(area);
 for(const {id,key,origin} of combination(s)){
  const show=expected(["first","craft"].includes(id)?"voices":["technique","leaders","caption"].includes(id)?"plate":"tools");
  assert.equal(s.visible.includes(id),show);
  assert.equal(key,show?raw[id]:picks[id]);
  assert.equal(origin,show?"chosen":"proposed");
 }
 assert.equal(s.visible.includes("use"),expected("plate"));
 assert.equal(s.visible.includes("whole"),!scope.includes("adopt"));
 assert.equal(s.options.nextStep.includes("revise"),!scope.includes("adopt"));
 assert.equal(s.options.nextStep.includes("teach"),!(expected("plate")&&use.includes("fewer")));
 check(s);
}
assert.equal(min,2);assert.equal(max,13);
const answers={scope:"all",...picks,use:"services",whole:"use",nextStep:"revise"};
for(const set of power(items.map(q=>q.id))){
 const s=evaluate(Object.fromEntries(set.map(id=>[id,answers[id]])));
 check(s);
}
let d=newDraft(),s=recalculate(d);
const choose=(id,v,on=true)=>s=updateChoice(d,s,id,v,on);
assert(!canReply(s));assert.equal(s.percent,0);
for(const [i,q] of items.entries()){
 const prev=s.percent;
 choose(q.id,answers[q.id]);
 assert(s.percent>prev);
 assert.equal(s.percent,Math.round(100*Math.log1p(24*(i+1)/13)/Math.log(25)));
 setMemo(d,s,q.id,"NOTE-"+q.id);
}
s=recalculate(d);assert.equal(s.percent,100);
assert(reportText(s).includes("NOTE-leaders"));
choose("scope","adopt");
assert.equal(s.answered.length,1);
for(const id of [...s.skipped,"nextStep"])assert(!reportText(s).includes("NOTE-"+id));
assert(reportText(s).includes("沿用建議"));
choose("scope","plate");
assert(s.held.includes("technique"));assert(!reportText(s).includes("NOTE-technique"));
choose("use","fewer");assert.equal(s.answers.use.join(),"fewer");
assert(!s.options.nextStep.includes("teach"));
choose("use","essay");assert.equal(s.answers.use.join(),"essay");
assert(s.options.nextStep.includes("teach"));
s=clearChoice(d,"technique");assert(reportText(s).includes("待定　圖版第一步"));
choose("technique","d2");setMemo(d,s,"technique","reconfirmed");
s=recalculate(d);assert(reportText(s).includes("reconfirmed"));
choose("scope","voices");choose("scope","plate",false);
assert(!reportText(s).includes("reconfirmed"));
assert.equal(s.answers.craft[0],"s1");
for(const doc of ["home","room","review"]){
 const text=read("../ww-cis-"+doc+"-10.html");
 assert(!/<(?:script|link|img|iframe)[^>]+(?:src|href)="https?:/i.test(text));
 assert(!/\b(?:localStorage|sessionStorage|indexedDB)\b/.test(text));
 assert(!/\sstyle="/.test(text));
 if(doc==="home"){
  assert.equal(text.split(pen).length-1,15);
  assert.equal(text.match(/class="ww-print ww-copper"/g).length,14);
  assert(text.includes('data-style="s2"'));
 }
}
console.log(routes+" route and progress cases, "+min+"–"+max+" applicable questions, three portable documents.");
