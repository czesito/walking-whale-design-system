import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {engine,model as m} from "./model.mjs";
import {read} from "./common.mjs";
import {creatures,animals,operations,colors,signs} from "./plates.mjs";
const {items,newDraft,recalculate,updateChoice,setMemo,clearChoice,summary,canReply,evaluate,applied}=m;
if(process.argv[2])assert.equal(engine,readFileSync(process.argv[2],"utf8").replaceAll("\r","").trim());
assert.equal(items.length,10);
assert.equal(new Set(items.map(q=>q.id)).size,items.length);
const areas=["sea","fauna","scene","work"];
const mix={sea:"p2",fauna:"p3",scene:"p2",work:"p1"};
const versions=colors.map(c=>c[0]);
const starts=["","none","unsure","mix",...versions];
const sets=Array.from({length:16},(_,i)=>areas.filter((v,j)=>i>>j&1));
let runs=0,low=Infinity,high=0;
for(const base of starts)for(const places of [...sets,["same"],["unsure"],["all"]])
for(const work of ["","other","unsure",...versions])for(const extra of [false,true]){
 const input={base,places,work,meaning:"focus",sea:"p4",fauna:"p0",scene:"p3"};
 if(extra)Object.assign(input,{whole:"adopt",shared:["ok","ok"],next:"plate"});
 const s=evaluate(input);
 const asked=k=>s.visible.includes(k);
 const hasBase=base==="mix"||versions.includes(base);
 const none=base==="none";
 const all=!places.length||places.includes("all")||places.includes("unsure")||(!hasBase&&places.includes("same"));
 assert.equal(asked("whole"),!none);
 assert.equal(asked("places"),!none);
 if(!none)assert.equal(s.options.places.includes("same"),hasBase);
 for(const area of areas){
  const own=!none&&(all||places.includes(area));
  assert.equal(asked(area),own);
  const desired=none?"p0":own?input[area]:base==="mix"?mix[area]:base;
  assert.equal(applied(s,area),versions.includes(desired)?desired:undefined);
 }
 assert.equal(asked("meaning"),!none&&!["p0","p1"].includes(applied(s,"work")));
 const f=i=>Math.log1p(24*i/s.visible.length)/Math.log(25);
 const sum=s.visible.reduce((t,k,i)=>t+(s.answers[k].length?f(i+1)-f(i):0),0);
 assert.equal(s.percent,s.answered.length===s.visible.length?100:Math.min(99,Math.round(sum*100)));
 assert.equal(new Set(s.answered).size,s.answered.length);
 assert.equal(s.skipped.length+s.visible.length,10);
 for(const id of s.skipped)assert(!s.answers[id]);
 low=Math.min(low,s.visible.length);high=Math.max(high,s.visible.length);
 runs++;
}
assert.equal(low,3);assert.equal(high,10);
const d=newDraft();
let s=recalculate(d);
assert.equal(s.percent,0);assert(!canReply(s));
const choose=(key,value)=>{s=updateChoice(d,s,key,value);};
const full={base:"p3",places:"all",sea:"p2",fauna:"p3",scene:"p2",work:"p3",meaning:"focus",whole:"adopt",shared:"ok",next:"plate"};
let i=0;
for(const [k,v] of Object.entries(full)){
 const before=s.percent;
 choose(k,v);
 i++;
 assert(s.percent>before);
 assert.equal(s.percent,Math.round(100*Math.log1p(24*i/10)/Math.log(25)));
 if(i===5)assert(s.percent>50);
 setMemo(d,s,k,"demo-"+k);
}
s=recalculate(d);
assert.equal(s.percent,100);
assert(summary(s).includes("demo-scene"));
choose("work","p1");
assert(!s.visible.includes("meaning")&&!summary(s).includes("demo-meaning"));
choose("base","none");
assert.equal(s.visible.join(","),"base,shared,next");
for(const id of s.skipped)assert(!summary(s).includes("demo-"+id));
assert(!summary(s).includes("demo-base"));
choose("base","mix");
assert(s.held.includes("scene"));
setMemo(d,s,"scene","confirmed");
s=recalculate(d);
assert(summary(s).includes("confirmed"));
choose("places","same");
assert.equal(s.visible.length,5);
for(const k of areas)assert.equal(applied(s,k),mix[k]);
choose("base","unsure");
assert.equal(s.removed.length,1);
assert.equal(s.answers.places.length,0);
assert(s.visible.includes("work"));
s=clearChoice(d,"work");
assert(s.visible.includes("meaning"));
choose("places","work");choose("places","fauna");choose("places","all");
assert.equal(s.answers.places.join(","),"all");
choose("shared","story");choose("shared","nav");
assert.equal(s.answers.shared.join(","),"nav,story");
choose("shared","ok");
assert.equal(s.answers.shared.join(","),"ok");
assert.equal(animals.length,5);
assert.equal(creatures.length,5);
assert.equal(operations.length,7);
assert.equal(signs.length,3);
assert.equal(versions.join(),"p0,p1,p2,p3,p4");
const html=read("../ww-cis-home-08.html");
assert.equal((html.match(/class="ww-project-meta"/g)||[]).length,7);
assert(!html.includes("data-design-key")&&!html.includes('id="low-toggle"'));
assert(!/data-ink="p[1-4]"/.test(html.split("<body")[1].split("<script")[0]));
for(const k of ["chapter-nav","story-switch"]){
 const source=read("../../../components/"+k+"/"+k+".js");
 for(const out of ["../../../dist/ww.js","../../../dist/ww-deck.js","../ww-cis-home-08.html","../ww-cis-components-08.html"]){
  const target=read(out);
  assert.equal(target.split(source).length,2,out+" should include "+k+" once");
 }
}
console.log(runs,"colour routes checked. Questions:",low,"to",high,". Shared scripts verified.");
