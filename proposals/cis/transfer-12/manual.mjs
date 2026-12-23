import {mark} from "../system-08/common.mjs";
import {each,pad,icon,escape,eyebrow,quiet,search,pocket,brand} from "./common.mjs";
import {catalogue} from "./inventory.mjs";
export {catalogue};
const states={Use:"Adopted rule",Base:"Base example",Move:"Migration",Study:"Under review"};
const groups=Array.from(new Set(catalogue.map(d=>d.task)));
const options=items=>each(items,([value,title])=>`<option value="${value}">${title}</option>`);
export const manual=`<section id="manual" class="ww-manual12">
 <div class="ww-preamble12"><div>
  ${eyebrow("03","Component guide")}<h1 tabindex="-1">A working <em>index</em></h1>
  <p>Start with a task or look up a familiar name. Read the rule before borrowing the example.</p>
 </div><aside class="ww-sidenote12">33 components　 /　 11 patterns<br>41 earlier specimens and 3 additions<br>English interface edition</aside></div>
 <div class="ww-manual12__tools">
  ${search("manual-term","Find a part","Button, receipt, DR-031…")}
  <div class="ww-entry"><label for="manual-group">Task</label><div class="ww-writing"><select id="manual-group"><option value="">All tasks</option>${options(groups.map(g=>[g,g]))}</select></div></div>
  <div class="ww-entry"><label for="manual-state">Use today</label><div class="ww-writing"><select id="manual-state"><option value="">Any status</option>${options(Object.entries(states))}</select></div></div>
 </div>
 <div class="ww-manual12__counter"><span id="found-parts" role="status">44 entries</span>${quiet("Clear filters",'id="show-parts" hidden')}</div>
 <div class="ww-manual12__pages">
  <nav class="ww-manual12__rail" aria-label="Components and patterns">
   ${each(catalogue,(row,i)=>`<button type="button" data-part="${row.name}"><small>${pad(i)}</small><span data-by-task>${escape(row.verb)}</span><span data-by-name>${escape(row.title)}</span>${icon()}</button>`)}
  </nav>
  <article class="ww-recipe12" id="manual-detail">
   <div class="ww-legend12"><span id="manual-sector"></span><span id="manual-badge"></span></div>
   <h2 id="manual-title" tabindex="-1"></h2>
   <div class="ww-recipe12__main">
    <div class="ww-recipe12__demo">
     <div><span class="ww-legend12">Current specimen　 /　 Static</span>
       <div class="ww-recipe12__window" inert id="manual-preview"></div>
     </div>
     <details id="before-card">
      <summary id="before-label">Earlier specimen</summary><img id="previous" alt="">
     </details>
    </div>
    <div class="ww-recipe12__notes"><h3>Use it for</h3><p id="manual-rule"></p><h3>Check before using</h3><p id="manual-avoid"></p></div>
   </div>
   <div class="ww-recipe12__take"><h3>From the earlier set</h3><p id="manual-change"></p>
    <p class="ww-manual12__new" hidden id="manual-new">Added after the original inventory.</p>
    <p id="manual-dr"></p>
   </div>
   <div class="ww-recipe12__source"><h3>Source in this branch</h3>
    <code id="manual-path"></code>${pocket("Copy path","path")}
    <details id="code-fold"><summary>Markup for this specimen</summary>
     <pre tabindex="0"><code id="manual-code"></code></pre>${pocket("Copy HTML","code")}
     <p class="ww-sidenote12">In the system root, load css/reading-fonts.css and dist/ww.css, then dist/ww.js after the markup. Rename local IDs and links when reusing a sample. Wire actions to the host application.</p>
    </details>
   </div>
   <div class="ww-recipe12__next"><span>See also</span>${quiet("Related part",'id="related"')}${quiet(icon("back")+" Index",'id="part-top"')}</div>
  </article>
 </div>
 <div id="manual-miss" class="ww-blank12" hidden><h2>No matching component</h2>${quiet("Show all 44",'id="manual-all"')}</div>
 <div id="brand-library" hidden>${brand()}<img src="${mark("abyss")}" alt="Walking Whale"></div>
 <noscript>${each(catalogue,r=>`<article><h2>${escape(r.title)}</h2><p>${escape(r.rule)}</p><p>${escape(r.avoid)}</p><code>${r.path}</code></article>`)}</noscript>
</section>`;
