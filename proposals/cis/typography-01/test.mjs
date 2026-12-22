// Run without a browser or third-party modules. Test real editorial settings.
import {tools as t} from "./catalog.mjs";
import assert from "node:assert/strict";
const defaults=t.makeChoices(t.evaluate).cfg;
const narrow=t.resolveType(defaults,false),wide=t.resolveType(defaults,true);
assert.equal(Object.keys(defaults).length,t.items.length);
assert.deepEqual([narrow.opening.size,narrow.h1.size,narrow.h2.size,narrow.h3.size],[42,34,26,21]);
assert.deepEqual([wide.opening.size,wide.h1.size,wide.h2.size,wide.h3.size],[64,48,34,25]);
assert.equal(narrow.body.line,1.62);
assert.equal(narrow.body.size,17);
assert.equal(narrow.kicker.track,.06);
assert.equal(narrow.labelTrack,.14);
assert.equal(defaults.wrap,"phrase");
assert.equal(t.makeChoices(t.evaluate,{kicker:"number"}).cfg.kickerTrack,"neutral");
assert.equal(t.makeChoices(t.evaluate,{lead:"large"}).cfg.leadLine,"tight");
assert.equal(t.makeChoices(t.evaluate,{lead:"large",leadLine:"open"}).cfg.leadLine,"open");
assert.equal(narrow.body.track,0);
assert.equal(Math.round(t.measureWidth(narrow)),631);
assert.equal(t.evaluate().percent,0);
assert.equal(t.evaluate(defaults).percent,100);
const minimum=t.evaluate({...defaults,display:"same",kicker:"none",quote:"inside",lead:"plain",caption:"small"});
assert.equal(minimum.visible.length,20);
assert.equal(minimum.removed.length,1);
assert.equal(minimum.percent,Math.round(100*(1-(Math.log1p(24*19/20)-Math.log1p(24*18/20))/Math.log1p(24))));
assert.ok(!minimum.answers.index.length);
assert.ok(!minimum.answers.displayTrack);
assert.deepEqual([...t.evaluate({display:"unknown",quote:"note",lead:"other",kicker:"unknown"}).skipped],[]);
let seed=14671,count=0;
function random(){seed=(seed*16807)%2147483647;return Math.floor((seed/2147483647)*3);}
for(let run=0;run<24;run++){
  const raw=Object.fromEntries(t.items.map(q=>[q.id,q.options[run<3?run:random()].id]));
  if(run===3)Object.assign(raw,defaults,{scale:"pronounced",display:"monument",headTrack:"airy",
    displayTrack:"zero",body:"large",bodyTrack:"open",caption:"large",index:"above",quote:"inscribed",lead:"large"});
  const cfg=t.makeChoices(t.evaluate,raw).cfg,state=t.evaluate(cfg);
  const trials=state.visible.map(id=>{
    const q=t.items.find(q=>q.id===id);
    return [q,q.options.filter(o=>state.options[id].includes(o.id)).map(o=>t.makeChoices(t.evaluate,cfg,{[id]:o.id}).cfg)];
  });
  for(const width of [220,232,245,260,268,286,290,310,330,343,357,372,399,432,445,920,1084]){
    const broad=width>=920;
    // The typesetter also throws on a clipped word or a missing glyph.
    const whole=t.combined(cfg,width,broad);
    assert.ok(whole.svg.includes('data-identity="B5-G3"'));
    count++;
    for(const [q,trialsForQuestion] of trials){
      if(q.wideOnly&&!broad)continue;
      const cards=trialsForQuestion.map(v=>t.example(q.id,v,width,broad).svg);
      assert.ok(cards.every(svg=>!svg.includes("NaN")&&!svg.includes("undefined")));
      assert.equal(new Set(cards).size,cards.length,"Identical options at "+q.id+" "+width);
      count+=cards.length;
    }
  }
}
console.log("Passed",count,"specimens and full proofs.");
