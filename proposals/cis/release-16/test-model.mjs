import assert from "node:assert/strict";
import {sections,title,short} from "./chapters.mjs";
import {model as m,read,engine} from "./model.mjs";
const {items,newDraft,recalculate,updateChoice,setMemo,reportText,changes,clearChoice}=m;
assert.equal(sections.length,3);
assert.equal(new Set(items.map(q=>q.id)).size,2);
const html=read("../ww-cis-review-16.html");
assert(html.includes(title)&&html.includes(engine));
const faces=Array.from(html.matchAll(/href="data:text\/css;base64,([^"]+)"/g),m=>Buffer.from(m[1],"base64").toString("utf8")).join("\n");
assert(faces.includes("GenRyuMin2 TW")&&!faces.includes("WW Wan")&&!faces.includes("GenWan"));
const raw=html.replace(/<script[^]*?<\/script>/g,"");
assert(!/(?:src|href)="(?:https?:|\/\/)/i.test(raw));
assert(!/\b(?:localStorage|sessionStorage|indexedDB)\b/.test(html));
let count=0;
for(const decision of [null,"yes","edit","hold","unsure"]){
 for(let mask=0;mask<2**items[1].rows.length;mask++){
  const d=newDraft();
  let s=recalculate(d);
  assert.equal(s.percent,0);
  assert(!m.canReply(s));
  for(const [i,[k]] of items[1].rows.entries())if(mask&(1<<i))s=updateChoice(d,s,"areas",k,true);
  setMemo(d,s,"areas","example-note");s=recalculate(d);
  if(decision)s=updateChoice(d,s,"decision",decision,true);
  const reply=reportText(s);
  const full=decision==="edit"||decision===null;
  assert.equal(s.visible.length,full?2:1);
  assert.equal(reply.includes("example-note"),full);
  assert.equal(reply.includes("未授權合併"),decision!=="yes");
  assert.equal(reply.includes("同意，"),decision==="yes");
  assert(reply.includes(short));
  assert.equal(s.percent===100,Boolean(decision&&(!full||mask)));
  if(s.answers.areas?.includes("unsure"))assert.equal(s.answers.areas.length,1);
  if(!full){
   const r=updateChoice(d,s,"decision","edit");
   assert(changes(s,r).includes("恢復 1 題"));
   assert(r.held.includes("areas"));
   assert(!reportText(r).includes("example-note"));
  }
  count++;
 }
}
const d=newDraft();let s=recalculate(d);
s=updateChoice(d,s,"decision","yes");setMemo(d,s,"decision","a personal note");
s=updateChoice(d,recalculate(d),"decision","hold");
assert(s.held.includes("decision"));
assert(!reportText(s).includes("a personal note"));
s=clearChoice(d,"decision");
assert.equal(s.percent,0);
assert(!m.canReply(s));
console.log(count,"adaptive decision states checked for",short);
