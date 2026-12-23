import {assemble,system} from "../system-08/common.mjs";
import {copy} from "../reading-11/story.mjs";
import {classes} from "../reading-11/sessions.mjs";
import {mast,leaf} from "../reading-11/reading.mjs";
import {desk} from "../reading-11/desk.mjs";
import {summary,index,shortNote,forward} from "./shelf.mjs";
import {manual,catalogue} from "./manual.mjs";
import {shift} from "./shift.mjs";
import {papers} from "./papers.mjs";
import {local,legacy,each,pad,icon,quiet,direction,changeOnce} from "./common.mjs";

const nav=[["index","Index"],["desk","Desk"],["manual","Guide"],["papers","Papers"]];
const header=mast().replace('11</span> Reading room','12</span> Working edition').replace('Interface studies','Design studies').replace(/<nav [^]*?<\/nav>/,
 `<nav class="ww-book__nav" aria-label="Explore this edition">${each(nav,([id,name],i)=>`<a href="#${id}" data-page="${id}"><span>${pad(i)}</span>${name}</a>`)}</nav>`);
const primary=d=>changeOnce(leaf(d),'<p data-clip-state role="status"></p>',`<p data-clip-state role="status"></p>${direction("Preview for a colleague",`data-pass12="${d.id}"`)}`);
export const calendar=desk.replace('data-list="b1" data-filters="z1" data-inspect="o1" data-select="m1"','data-list="b2" data-filters="z2" data-inspect="o2" data-select="m2"')
 .replace('<div class="ww-register__guide">',`<div class="ww-split12"><p>Each mark is a place. Solid means booked, striped means held, and an outline means open.</p>${direction("Try a shift change",'data-page="shift"')}</div><div class="ww-register__guide">`);
const scenes=`${index}${primary(copy.case)}${primary(copy.essay)}${calendar}${shortNote}${forward}${shift}${manual}${papers}`;
export const edition=`<div id="fieldbook" class="ww-book ww-edition12" lang="en" data-cover="c1" data-summary="k1" data-join="j1" data-toc="t1" data-meter="h1" data-quote="v1" data-notes="e1" data-share="f1">
${header}
<noscript><p class="ww-sidenote12">The plates and print sheets follow below. Open this local file in a browser with JavaScript for the index, exercises and controls.</p></noscript>
${scenes}
<footer class="ww-book__foot"><span>Walking Whale　/　Illustrative edition　12</span>${quiet("Back to top",'id="read-top"')}</footer>
</div>`;

// Keep the accepted article and class behaviour, including the return anchor.
// The four-part edition owns scrolling and history. Archived studies stay frozen.
function existingReader(){
 let reader=legacy("reader.js");
 for(const [from,to] of [
  ["const inline=()=>review&&!host();","const inline=()=>false;"],
  ["if(!showing||showing===\"desk\"||!root.offsetWidth)return;","if(!showing||showing===\"desk\"||panels[showing].hidden||!root.offsetWidth)return;"],
  ['q("#read-top").onclick=()=>{travel(0);q("[aria-current=page]",views).focus({preventScroll:true});};',''],
  ['if(review)syncRoom(id);','if(review){request(id,{restore:lastOffset(id)});return;}'],
  ['if(review)e.stopPropagation();','if(review&&a.closest(".ww-leaf"))e.stopPropagation();'],
 ])reader=changeOnce(reader,from,to);
 return reader;
}
const passages=Object.fromEntries(Object.entries(copy).map(([key,d])=>[key,{title:d.title,excerpt:d.excerpt,quote:d.quote,label:d.label}]));
export const runtime=`function makeEdition(embedded,choices,expand){
 const root=document.getElementById("fieldbook"),records=${JSON.stringify(summary)},guidebook=${JSON.stringify(catalogue).replaceAll("<","\\u003c")};
 const copyCase=${JSON.stringify(copy.case.excerpt)},copyEssay=${JSON.stringify(copy.essay.excerpt)};
 const id=k=>root.querySelector("#"+k),one=(sel,n=root)=>n.querySelector(sel),all=(sel,n=root)=>Array.from(n.querySelectorAll(sel));
 const pressed=(n,on)=>n.setAttribute("aria-pressed",String(!!on)),set=(n,s)=>{if(n.textContent!==String(s))n.textContent=s;};
 const journal=(()=>{
  const review=true,classes=${JSON.stringify(classes)},passages=${JSON.stringify(passages)};
  const q=one,chosen=pressed;
  ${legacy("desk.js")}
  ${existingReader()}
  return openBook();
 })();
 ${local("directory.js")}
 ${local("work.js")}
 ${local("handbook.js")}
 ${local("printing.js")}
 ${local("route.js")}
}`;
export function render(picks,initial="index"){
 const content=`<a class="ww-skip-link" href="#main">Skip to main content</a>
 <main id="main" tabindex="-1">${edition}</main>
 <script>${system}</script>
 <script>(()=>{"use strict";
 ${runtime}
 const pages=makeEdition(false,${JSON.stringify(picks)});
 pages.start("${initial}");
 document.fonts.ready.then(()=>{document.body.dataset.ready="true";pages.refresh();});
 })();</script>`;
 assemble("Questions we keep · Walking Whale",content,"ww-fieldwork ww-controls ww-book-page ww-sample12","ww-cis-edition-12.html");
}
