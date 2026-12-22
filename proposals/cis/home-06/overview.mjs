import {readFileSync,writeFileSync} from "node:fs";
import {data} from "../../../tools/graphics/offline.mjs";
import {sheet,checked} from "../../../tools/graphics/atlas.mjs";
import {brand,each,pad,rule} from "./lib.mjs";
const groups=[
 ["surface","At the surface","Move anywhere on the water. Start a conversation in one line."],
 ["dive","Below the surface","The crest becomes the ceiling. Light follows the last gesture."],
 ["column","Three depths","A booking, the people who manage it, and the record they rely on."],
 ["pair","A first conversation","A table can be empty and still have a reason to stay that way."],
 ["cases","Across industries","A swimming class and a restaurant take different kinds of bookings."],
 ["crew","Our people","Five illustrated studies for five people working across disciplines."]
];
const plate=(k,head)=>`<img class="ww-engraving" alt="${head}" src="${data("image/webp",readFileSync(new URL("print/"+k+".webp",import.meta.url)))}">`;
const body=`<main class="ww-fw__frame ww-fw__intro ww-fw__stack">
 <div class="ww-fw__axis">
  <span class="ww-logo-slot">${brand()}</span>
  <div class="ww-fw__stack ww-fw__stack--tight">
    <p class="ww-fw__cap">Walking Whale　/　06</p>
    <h1 class="ww-fw__title">From the first ripple</h1>
  </div>
 </div>
 ${each([0,2,4],i=>`${rule}
 <div class="ww-fw__spread">
 ${each(groups.slice(i,i+2),([k,h,s],j)=>`<figure class="ww-fw__stack ww-fw__stack--tight">
  <figcaption class="ww-fw__cap"><span>${pad(i+j)}</span>${h}</figcaption>
  ${plate(k,h)}
  <p class="ww-fw__aside">${s}</p>
 </figure>`)}
 </div>`)}
 ${rule}
 <div class="ww-fw__axis"><p class="ww-fw__aside">Homepage proposal · Desktop views</p><p class="ww-fw__aside">Illustrative interface details and sample dialogue</p></div>
</main>`;
writeFileSync(process.argv[2],checked(sheet("Walking Whale · From the first ripple",body,"ww-fieldwork","en"),"overview.html"));
