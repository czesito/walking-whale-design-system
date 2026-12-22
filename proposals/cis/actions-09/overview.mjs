// Print the live examples as a one-page index for a quick phone review.
import {writeFileSync} from "node:fs";
import {sheet} from "../../../tools/graphics/atlas.mjs";
import {brand,each} from "../home-06/lib.mjs";
import {sampleMark} from "./examples.mjs";
import {model} from "./model.mjs";
import {recorder,trace} from "./recorder.mjs";

const names={next:"Read another passage",save:"Confirm a change",link:"Follow a reference",field:"Edit a title",send:"Send a message"};
const rows=each(Object.entries(names),([kind,caption],i)=>`<section class="spec">
  <h2><b>0${i+1}</b>${caption}</h2>
  <div class="set">${each(model.variants[kind],([val])=>`<div class="piece">
    <div class="number"><span>${val.toUpperCase()}</span>${val===model.picks[kind]?"<em>Proposed</em>":""}</div>
    ${sampleMark(kind,val)}
   </div>`)}</div>
</section>`);
const art=`<header>
 <div>
  <p class="record">09　 /　 Walking Whale　 ·　 Interface studies</p>
  <h1>Buttons, links <em>and inputs</em></h1>
 </div>
 <div class="ww-logo-slot">${brand()}</div>
</header>
<article>
 <div class="device">${recorder}${trace().replace('data-gate=""','data-gate="" transform="translate(124 0)"')}</div>
 <div class="intro">
  <p class="record">07　 /　 The tape index　 ·　 01:27</p>
  <h2>East Pier, 1972</h2>
  <p class="quote">I asked the driver for East Pier. He laughed. “You mean the blue shed?”</p>
  <p>The depot kept a <a class="ww-reference">station card</a> for this stop.</p>
  ${sampleMark("next","n1")}
 </div>
</article>
${rows}
<footer><span class="record">Walking Whale　/　09</span><span>Fictional transcript　 ·　 Interaction samples</span></footer>`;
const style=`<style>
 body.ww-fieldwork {min-width:1600px; padding:47px 76px 45px}
 header,footer,.number{display:flex;align-items:center;justify-content:space-between}
 header{border-bottom:1px solid var(--hair);padding-bottom:25px}
 header .ww-logo-slot{margin-right:-24px}
 header h1{font:400 68px/1.1 var(--display);letter-spacing:-.01em;margin-top:.7rem}
 header h1 em{font:inherit;color:var(--sea)}
 .record{font:400 16px/1.4 var(--serial);color:var(--sea);text-transform:uppercase;letter-spacing:.12em}
 article{display:grid;grid-template-columns:.98fr 1fr;gap:95px;padding:48px 0 56px;align-items:center}
 .device svg+svg{margin-top:26px}
 .intro h2{font:400 52px/1.18 var(--display);margin:20px 0 23px}
 .intro p:not(.record){font:400 21px/1.6 var(--book);max-width:33em}
 .intro p.quote{font:400 31px/1.36 var(--book);max-width:22em;margin-bottom:1em}
 .intro .ww-demo09{margin-top:28px}
 .intro .ww-action{font-size:20px}
 section.spec{border-top:1px solid var(--hair);padding:30px 0;display:grid;grid-template-columns:246px auto;gap:32px}
 .spec h2{font:400 28px/1.18 var(--display);text-wrap:balance}
 .spec h2 b{display:block;font:400 16px/1.42 var(--serial);color:var(--sea);margin-bottom:.6rem}
 .set{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:24px}
 .number{font:400 17px/1.38 var(--serial);color:var(--sea);margin-bottom:14px;justify-content:start;gap:20px}
 .number em{display:flex;align-items:center;font:400 15px/1.3 var(--ui);gap:8px;color:var(--navy)}
 .number em:before{content:"";width:19px;height:1px;background:var(--sea)}
 .piece .ww-demo09{margin:0;min-height:52px}
 .piece .ww-action,.piece .ww-confirm{font-size:18px}
 .piece .ww-confirm{min-width:168px}
 .piece .ww-reference{font-size:19px}
 .piece .ww-tape__entry{width:100%;max-width:20rem}
 .piece .ww-writing{font-size:18px}
 .piece .ww-post__box{width:100%;max-width:20rem}
 footer{padding-top:24px;color:var(--sea);border-top:1px solid var(--hair);font:400 17px/1.5 var(--ui)}
</style>`;
writeFileSync(process.argv[2],sheet("Buttons, links and inputs",art,"ww-fieldwork","en").replace("</head>",style+"</head>"));
