import {currents} from "./voices.mjs";
import {dress} from "./control.mjs";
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
${read("reading.js")}
})();
</script>`;
// Preserve the existing dialogue and behaviour, changing only its index.
function meetingIndex(page){
 let found=0;
 const p=page.replace(/<div class="ww-stories__tabs"([^>]+)>([^]*?)<\/div>/,(_,attrs,tabs)=>{
  const titled=tabs.replace(/<\/span><span>([^<]+)<\/span>/g,(_,t)=>{
   found++;
   return `</span><span class="ww-voices__name">${t}</span>`;
  });
  return `<div class="ww-voices" data-style="s2"><div class="ww-stories__tabs"${attrs}><div aria-hidden="true" class="ww-voices__stream">${currents}</div>${titled}</div></div>`;
 });
 if(found!==3)throw Error("Check the first meeting tabs");
 return p;
}
const completed=meetingIndex(dress(applyInk(body)));
assemble("Walking Whale · Bespoke AI systems and software",completed,"ww-fieldwork ww-home ww-atlas ww-edition ww-issue09 ww-controls","ww-cis-home-10.html");
