// A portable, working example for the owner. It is intentionally built from
// the study sources, never imported by a production component.
import {edition,runtime} from "../transfer-12/edition.mjs";
import {catalogue} from "../transfer-12/inventory.mjs";
import {changeOnce,pick,escape} from "../transfer-12/common.mjs";
import {assemble,system} from "../system-08/common.mjs";
import {guide} from "./inventory.mjs";
const modes={
 shelf:"i1",find:"f2",trail:"r2",jacket:"c1",intro:"d1",
 loading:"l1",race:"x1",partial:"p1",handover:"j1",
 lookup:"g1",recipe:"u1",snippet:"s2",
 meeting:"a1",plan:"w1",estimate:"q1",header:"b1",sign:"y1"
};
const labels=str=>str.replaceAll("Adopted rule","Ready").replaceAll("Base example","Needs a complete example")
  .replaceAll("Migration","By context").replaceAll("Under review","Website stage");
const fallback="<noscript>"+guide.map(d=>`<article><h2>${escape(d.title)}</h2><p>${escape(d.rule)}</p><p>${escape(d.avoid)}</p><code>${escape(d.path)}</code></article>`).join("")+"</noscript>";
const clean=source=>source.replaceAll("Button, receipt, DR-031…","Button, receipt, filter…")
  .replace("Read the rule before borrowing the example.","See a specimen, check the use and copy the source path.")
  .replace("41 earlier specimens and 3 additions","Task index · 44 entries")
  .replace(/<details id="before-card">[^]*?<\/details>/,"")
  .replace(/<div class="ww-recipe12__take">[^]*?<\/div>/,"")
  .replace(/<noscript>[^]*?<\/noscript>/g,s=>s.includes("Use Chapter navigation")?fallback:s)
  .replace("Source in this branch","Source path")
  .replace("12</span> Working edition","13</span> Working edition").replace("Illustrative edition　12","Illustrative edition　13");
const toggle=(key,opts)=>pick(opts,"context-"+key,opts[0][0],{
 empty:"What can be changed",lost:"Who is checking",cover:"Choose a proposal cover"}[key]);
function inject(source,k,title,choices){
 const loc=source.indexOf('data-situation="'+k+'"');
 const head=source.indexOf('<div class="ww-receipt12">',loc);
 if(loc<0||head<0)throw Error(k);
 return source.slice(0,head)+'<div class="ww-brief12"><p class="ww-sidenote12">'+title+'</p>'+toggle(k,choices)+'</div>'+source.slice(head);
}
let html=labels(clean(edition));
html=inject(html,"empty","Keep the time if it matters most. Otherwise, let the caller choose which condition to relax.",[["e1","Keep the time"],["e2","Ask the caller"]]);
html=inject(html,"lost","Both views refer to the same request. Check the original before acting.",[["z1","At the desk"],["z2","At handover"]]);
html=changeOnce(html,'<div class="ww-papers12__strip">','<div class="ww-split12" id="cover-choice" hidden><p>Proposal cover</p>'+
 toggle("cover",[["v1","One object"],["v2","Four figures"]])+'</div><div class="ww-papers12__strip">');
html=changeOnce(html,'<section class="ww-papers12" id="papers"','<section class="ww-papers12" id="papers" data-cover="v1"');
const encode=d=>JSON.stringify(d).replaceAll("<","\\u003c");
let script=labels(changeOnce(runtime,encode(catalogue),encode(guide)))
 .replace(',earlier=id("previous")','')
 .replace(/^.*set\(id\("manual-change"\).*$/m,"")
 .replace(/  id\("before-card"\)\.hidden[^]*?else earlier\.removeAttribute\("src"\);/,"")
 .replace("d.task,d.dr,d.change,d.avoid","d.task,d.avoid")
 .replace("book.dataset.selected=page;","book.dataset.selected=page;id('cover-choice').hidden=page!=='cover';");
if(/before-card|earlier\.src|previous example|DR-031|earlier specimens|manual-change/.test(script+html)||catalogue.some(d=>d.old&&script.includes(d.old)))throw Error("Check guide boundaries");
const init=`const pages=makeEdition(false,${JSON.stringify({...modes,empty:"e1",lost:"z1"})});
 const papers=document.getElementById("papers");
 papers.dataset.cover="v1";
 for(const key of ["empty","lost","cover"]){
  const group=Array.from(document.querySelectorAll("[data-context-"+key+"]"));
  for(const b of group)b.onclick=()=>{
   const value=b.getAttribute("data-context-"+key);
   if(key==="cover")papers.dataset.cover=value;
   else pages.apply({[key]:value});
   for(const other of group)other.setAttribute("aria-pressed",String(b===other));
  };
 }
 pages.start("index");
 document.fonts.ready.then(()=>{document.body.dataset.ready="true";pages.refresh();});`;
assemble("Walking Whale · Working edition",`<a class="ww-skip-link" href="#main">Skip to main content</a>
 <main id="main" tabindex="-1">${html}</main>
 <script>${system}</script>
 <script>(()=>{"use strict";${script}
 ${init}
 })();</script>`,"ww-fieldwork ww-controls ww-book-page ww-sample12","ww-cis-edition-13.html");
