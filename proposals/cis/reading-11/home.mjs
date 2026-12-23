import {pointer,notes} from "./sheets.mjs";
import {dress} from "../plates-10/control.mjs";
import {applyInk} from "../actions-09/pigment.mjs";
import {read,sample,mark,assemble,system} from "../system-08/common.mjs";
import {brand,each,art,read as base,btn} from "../home-06/lib.mjs";
import {cover,helper,close} from "../home-06/cover.mjs";
import {people} from "../home-06/people.mjs";
import {services,conversation} from "../system-08/story.mjs";
import {work as gallery} from "../home-07/work.mjs";
const chapters=["approach","services","conversation","work","people","contact"];
const motion=`<svg width="28" height="22" aria-hidden="true" viewBox="0 0 28 22" fill="none" stroke="currentColor" stroke-width="1.4">
 ${each([4,8,12,16,20,24],(x,i)=>`<path d="M${x} ${[9,6,2,5,7,9][i]}V${[13,16,20,17,15,13][i]}"/>`)}
 </svg><span id="motion-word">Pause</span>`;
const toggle=btn(motion,'id="motion" aria-label="Pause motion" aria-pressed="false"');
const nav=sample("chapter-nav")
 .replace("data-ww-chapters","data-ww-chapters id=\"mast\"")
 .replaceAll("../../assets/mark/walking-whale-navigation-abyss.svg",mark("abyss"))
 .replaceAll("route-en-home","top").replaceAll("route-en-drawer","menu")
 .replace(/route-en-([1-6])/g,(_,k)=>chapters[k-1])
 .replace(' aria-current="location"','')
 .replace('<nav class="ww-chapters__links"','<nav id="desktop" class="ww-chapters__links"')
 .replace('class="ww-chapters__trigger"','class="ww-chapters__trigger" id="open-menu"')
 .replace('class="ww-chapters__close"','class="ww-chapters__close" id="shut"')
 .replace('class="ww-chapters__brand"','class="ww-chapters__brand" id="brand" hidden aria-label="Walking Whale, back to the surface"')
 .replace('</a>',`<img class="ww-chapters__mark" data-reverse src="${mark("pearl")}" alt="" width="136" height="36"></a><div id="rest">${toggle}</div>`)
 .replace('<div class="ww-chapters__end"></div>','<div class="ww-chapters__end"><button type="button" id="menu-motion">Pause motion</button></div>');
const work=gallery.replace(/<p class="ww-log__tags"><span>(\d+)<\/span>([^<]+) <span>([^<]+)<\/span><\/p>/g,
 (_,no,field,job)=>`<ul class="ww-project-meta" aria-label="Project details"><li class="ww-project-meta__no">${no}</li><li>${field}</li><li>${job}</li></ul>`);
if((work.match(/class="ww-project-meta"/g)||[]).length!==7||!nav.includes('href="#contact"'))throw Error("Check the source of the chapter and project lists");
// The note now sits directly below the sea. A tap on the plate should
// keep it in view. Only a tap on a text row may shift the text into view.
const content=read("reading.js")
 .replace("function chooseDepth(index){","function chooseDepth(index,onPlate=false){")
 .replace("if(innerWidth<=930){","if(!onPlate&&innerWidth<=930){")
 .replace("chooseDepth(Number(n.dataset.layer??n.dataset.stationKey))","chooseDepth(Number(n.dataset.layer??n.dataset.stationKey),n.hasAttribute('data-station-key'))")
 .replace("chooseDepth(+g.dataset.slice)","chooseDepth(+g.dataset.slice,true)");
if(!content.includes("!onPlate&&")||!content.includes("n.hasAttribute('data-station-key')"))throw Error("Check the service depth events");
const body=`<div id="top"></div>
<a class="ww-skip-link" href="#main">Skip to main content</a>
${nav}
<main id="main" tabindex="-1">
 ${cover}
 ${services}
 ${conversation}
 ${work}
 ${people}
</main>
${close}
${helper}
<script>
document.body.setAttribute("data-interactive","");
${system}
</script>
<script>
(()=>{
"use strict";
${art}
${read("base.js")}
${base("sea.js")}
${base("dialogue.js")}
${content}
})();
</script>`;

function index(page){
 let count=0;
 const next=page.replace('id="meeting" class="ww-hm__meeting-body ww-stories"',
  'id="meeting" data-ww-index data-ww-rotate="9000" data-style="s1" class="ww-hm__meeting-body ww-stories ww-voices"')
 .replace("<span>Three fictional examples</span>",`<span>Three fictional examples</span>
  <button type="button" class="ww-quiet" data-ww-cycle data-ww-start="Play stories" data-ww-pause="Pause stories" hidden>Pause stories</button>`)
 .replace('<div class="ww-stories__tabs"','<div class="ww-voices__layout"><div class="ww-stories__tabs"')
 .replace(/<span class="ww-stories__drawing" aria-hidden="true">[^]*?<\/span><span>([^<]+)<\/span>/g,(_,s)=>
  `<span class="ww-voices__num" aria-hidden="true">0${++count}</span><span class="ww-voices__name">${s}</span><span class="ww-voices__line" aria-hidden="true"></span>`)
 .replace('<div id="scenes" aria-live="polite" aria-atomic="true">','<div class="ww-voices__pages"><div id="scenes" data-ww-pages aria-live="off" aria-atomic="true">')
 .replace('</article></div>\n  </div>\n </div>\n</section>', '</article></div></div></div>\n  </div>\n </div>\n</section>');
 if(count!==3||!next.includes('</article></div></div></div>'))throw Error("Verify S1 home tabs");
 return next;
}
function ocean(page){
 const original=page.match(/<figure class="ww-hm__column"[^]*?<\/figure>/)?.[0];
 if(!original)throw Error("Missing services");
 const anchors=[[618,176,789,130,150],[607,429,789,407,0],[610,653,789,683,-150]];
 let count=0;
 const art=original.replace('<figure class="ww-hm__column"','<figure data-ww-plates class="ww-hm__column ww-sheets"')
  .replace('<svg','<div class="ww-sheets__art"><svg')
  .replace(/<g data-slice="(\d)">([^]*?)<g data-station="\d">[^]*?<\/g><\/g>/g,(_,n,ink)=>{
   count++;
   return `<g data-ww-plane="${anchors[+n][4]}"><g data-slice="${n}">${ink}</g></g>`;
  })
  .replace('</svg>',anchors.map(pointer).join("")+'</svg>')
  .replaceAll('data-station-key=', 'data-ww-pick data-station-key=')
  .replace('</figure>',`</div>${notes("Fig. 01　/　Capabilities",[
   "At the surface, people ask a question, place an order or book a time.",
   "Inside the team, the same request reaches the people who can act on it.",
   "At depth, search and local AI help people find the records behind an answer."
  ],"Service")}</figure>`);
 if(count!==3)throw Error("Check the ocean drawing");
 return page.replace(original,()=>art).replace("Choose a layer to see an example.","Choose a layer, or drag sideways to move all three.");
}
export const completed=ocean(index(dress(applyInk(body))));
export const renderHome11=()=>assemble("Walking Whale · Bespoke AI systems and software",completed,"ww-fieldwork ww-home ww-atlas ww-edition ww-issue09 ww-controls ww-issue11","ww-cis-home-11.html");
