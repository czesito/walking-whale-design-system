import {writeFileSync,mkdirSync} from "node:fs";
import {join} from "node:path";
import {sheet,checked} from "../../../tools/graphics/atlas.mjs";
import {logos} from "../../../tools/graphics/offline.mjs";
import {mast} from "../../../tools/graphics/display.mjs";
import {drawings,read} from "./graphics.mjs";
const dest=process.argv[2];
if(!dest)throw Error("Supply a review output folder");
mkdirSync(dest,{recursive:true});
const captions={
 surface:["01　/　Cover","Move the crest across the page."],
 approach:["02　/　Approach","The light follows your hand."],
 services:["03　/　Services","Move straight to the work."],
 partners:["04　/　Partners","See who built what together."],
 f1:["F1","Keep the water in the foreground."],
 f2:["F2","Give the work a larger voice."],
 l1:["L1　/　78","Enter at the near edge."],
 l2:["L2　/　48","Follow the shoulder instead."],
 r1:["R1","Read below the surface."],
 r2:["R2","Keep the warmth of the paper."],
 solid:["A1","One clear invitation"],
 rule:["A2","An editorial link"],
 bound:["B1","An entry on its own"],
 list:["B2","An entry in a sequence"],
 frame:["C1","A defined field"],
 line:["C2","A writing line"]
};
function cell(id){
 return `<figure class="ww-illustration">
   <canvas id="${id}" width="1150" height="690" class="ww-engraving" role="img" aria-label="${captions[id][1]}"></canvas>
   <figcaption class="ww-plates__controls"><span class="ww-plates__index">${captions[id][0]}</span><span class="ww-plates__caption">${captions[id][1]}</span></figcaption>
  </figure>`;
}
const pair=([a,b])=>`<div class="ww-columns ww-columns--pair">
   <div class="ww-columns__first">${cell(a)}</div>
   <div class="ww-columns__second">${cell(b)}</div>
 </div>`;
const spreads=[
 ["proof","From play to reading",["surface","approach","services","partners"]],
 ["choices","Surface and light",["f1","f2","l1","l2","r1","r2"]],
 ["components","Interface studies",["solid","rule","bound","list","frame","line"]]
];
for(const [name,label,ids] of spreads){
 const grid=[];
 for(let i=0;i<ids.length;i+=2)grid.push(pair(ids.slice(i,i+2)));
 const content=`<main class="ww-container ww-composition" id="sheet">
  ${mast(logos.abyss,"Study 03",label)}
  <div class="ww-plates__sheet">${grid.join("")}</div>
 </main>
 <script>
 "use strict";
 ${drawings}
 ${read("film.js")}
 const painted=loadPlates(${JSON.stringify(ids)});
 </script>`;
 writeFileSync(join(dest,name+".html"),checked(sheet("Walking Whale · "+label,content,"ww-plates","en"),name+".html"));
}
