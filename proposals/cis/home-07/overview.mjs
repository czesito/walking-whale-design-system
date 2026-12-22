import {readFileSync,writeFileSync} from "node:fs";
import {data} from "../../../tools/graphics/offline.mjs";
import {sheet,checked} from "../../../tools/graphics/atlas.mjs";
import {brand,each,pad,rule} from "./lib.mjs";
import {modes} from "./index.mjs";
const board=process.argv.includes("--menus");
const legend=[
 "The edge of the sea turns into the edge of the page.",
 "A point of light tracks your place on a depth scale.",
 "The page slips aside to make room for a line about each section.",
 "Six small illustrations help you find a chapter by sight.",
 "The menu rises from below, keeping each link within reach."
];
const examples=[
 ["desk-b","Soundings","A single scale from the surface to the seabed."],
 ["desk-c","Marginalia","A short description below each section title."],
 ["desk-services","What we build","Websites and commerce, internal systems, local AI and search."],
 ["desk-conversation","First meeting","Choose an archive, a music school, or a restaurant."],
 ["end-studio","A shared question","Following a change in the timetable all the way to payroll."],
 ["row1","Selected projects","A swimming class and a student design competition."],
 ["row3","Interactive details","Change a booking, the number of parts, or an arrival time."],
 ["row6","Project labels","The field and the work appear alongside each project."]
];
const plate=(k,h)=>`<img class="ww-engraving" alt="${h}" src="${data("image/webp",readFileSync(new URL("print/"+k+".webp",import.meta.url)))}">`;
const menus=`<div class="ww-ixr__spread">
 ${each(modes,([k,title],i)=>`<figure class="ww-fw__stack ww-fw__stack--tight">
  <figcaption><span class="ww-fw__cap"><span>${k.toUpperCase()}</span></span> <strong>${title}</strong></figcaption>
  ${plate("cell-"+k,title)}
  <p>${legend[i]}</p>
 </figure>`)}
</div>`;
const desktop=each([0,2,4,6],i=>`<div class="ww-fw__spread">
 ${each(examples.slice(i,i+2),([k,h,s],j)=>`<figure class="ww-fw__stack ww-fw__stack--tight">
  <figcaption class="ww-fw__cap"><span>${pad(i+j)}</span>${h}</figcaption>
  ${plate(k,h)}
  <p class="ww-fw__aside">${s}</p>
 </figure>`)}
 </div>`);
const body=`<main class="ww-ixr__board ww-fw__stack">
 <div class="ww-fw__axis">
  <span class="ww-logo-slot">${brand()}</span>
  <div class="ww-fw__stack ww-fw__stack--tight">
    <p class="ww-fw__cap">Walking Whale　/　07</p>
    <h1 class="ww-fw__title">${board?"Five ways to find a chapter":"From capabilities to a first meeting"}</h1>
  </div>
 </div>
 ${rule}
 ${board?menus:desktop}
 ${rule}
 <div class="ww-fw__axis">
  <p class="ww-fw__aside">${board?"Navigation studies · Mobile":"English homepage · Desktop"}</p>
  <p class="ww-fw__aside">${board?"Open Menu to try A–E. Select the same letter again to replay.":"Illustrative interfaces and fictional dialogue"}</p>
 </div>
</main>`;
writeFileSync(process.argv[2],checked(sheet("Walking Whale · Navigation and homepage",body,"ww-fieldwork","en"),"overview.html"));
