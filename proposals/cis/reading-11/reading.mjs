import {icon,brand,each,pad} from "../home-06/lib.mjs";
import {direction} from "../plates-10/control.mjs";
import {poolArt,timepiece} from "./art.mjs";
import {copy} from "./story.mjs";
import {classes,available} from "./sessions.mjs";
const engravings={case:poolArt(),essay:timepiece()};
const titles={case:"One place <em>left</em>",essay:"Before we <em>say yes</em>"};
export const eyebrow=(n,label)=>`<p class="ww-ink-label"><span>${n}</span> ${label}</p>`;
const thumb=id=>engravings[id].replace('role="img"','aria-hidden="true"');
const table=`<div class="ww-comparison">
 <span class="ww-folio-no">Example　 /　 Front crawl　 ·　 North pool</span>
 <table><caption class="ww-fw__visually">Opening counts at five and six</caption>
  <thead><tr><th>Start</th><th>Booked</th><th>Held</th><th>Places left</th></tr></thead>
  <tbody>${each(classes.filter(d=>["17:00","18:00"].includes(d.time)),r=>`<tr>
   <th scope="row">${r.time}</th><td>${r.booked}</td><td>${r.held}</td><td>${available(r)}</td></tr>`)}</tbody>
 </table></div>`;
function hero(d){
 return `<header class="ww-leaf__opener">
  <div class="ww-leaf__start">
   ${eyebrow(d.serial,d.chapter)}
   <h1 tabindex="-1" id="${d.id}-title"><span>${titles[d.id]}</span>${d.id==="case"?"<span>Otter Swim Club</span>":""}</h1>
   <div class="ww-leaf__by"><b>${d.project}</b> <span>${d.length} read</span></div>
   <p class="ww-leaf__lead">${d.intro}</p>
   <p class="ww-leaf__context">${d.credit}</p>
  </div>
  <figure>${engravings[d.id]}<figcaption><span class="ww-folio-no">Fig. ${d.serial}　 /　 ${d.id==="case"?"Illustrative class plan":"Field notes"}</span>${d.caption}</figcaption></figure>
 </header>`;
}
function digest(d){
 return `<aside class="ww-digest" aria-label="At a glance">
  <dl>${each(d.summary,([name,words],i)=>`<div><dt><span>${pad(i)}</span> ${name}</dt><dd>${words}</dd></div>`)}</dl>
  <div class="ww-digest__short">${eyebrow("01","In brief")}<p>${d.excerpt}</p></div>
 </aside>`;
}
const anchor=(d,i)=>d.id+"-part-"+i;
const chapters=d=>`<div class="ww-pages__rail">
 <nav aria-label="${d.chapter} contents" class="ww-pages__index">
  <p class="ww-folio-no">Contents</p>
  ${each(d.sections,(s,i)=>`<a data-jump-to="${i}" href="#${anchor(d,i)}"><span>${pad(i)}</span>${s.short}</a>`)}
 </nav>
</div>`;
function compareAction(kind){
 return `<div data-approach="${kind}" class="ww-text__try">
 ${direction("Open the 17:00 class",'href="#desk" data-example="17:00"',"a")}
 ${kind==="j2"?'':`<p>Try a temporary hold in the sample class desk. You can return to this paragraph.</p>`}
 </div>`;
}
function attachment(d,i){
 return `<div class="ww-text__source">
  <button type="button" class="ww-cite" data-cite="${d.id}" aria-controls="${d.id}-note" aria-expanded="false">${icon("add")} Read the note</button>
  <p id="${d.id}-note" class="ww-text__note">${d.sections[i].aside}</p>
  <a class="ww-reference" data-endref href="#${d.id}-endnote">See note 01</a>
 </div>`;
}
function section(d,s,i){
 const paras=each(s.paragraphs,(p,k)=>`<p>${p}</p>${k===0&&s.quote?`<blockquote>${s.quote}</blockquote>`:""}`);
 return `<section id="${anchor(d,i)}" aria-labelledby="${anchor(d,i)}-title" data-ordinal="${i}">
  <h2 id="${anchor(d,i)}-title" tabindex="-1">${s.title}</h2>
  ${paras}
  ${s.compare?table+compareAction("j1"):""}
  ${s.aside?attachment(d,i):""}
  ${s.hands?compareAction("j2"):""}
 </section>`;
}
const share=d=>`<section class="ww-clipping" data-clip="${d.id}">
 <div class="ww-clipping__top">${eyebrow("02","For a colleague")}
  <button class="ww-quiet" type="button" data-prepare>${icon("copy")} Copy passage</button>
 </div>
 <p data-clip-text></p>
 <div hidden data-manual>
  <label class="ww-entry"><span>Copy this text</span><span class="ww-writing"><textarea rows="5" readonly></textarea></span></label>
  <button type="button" class="ww-quiet" data-all-text>Select all</button>
 </div>
 <p data-clip-state role="status"></p>
</section>`;
function afterword(d){
 const alt=d.id==="case"?copy.essay:copy.case;
 const note=d.sections.find(s=>s.aside);
 return `<div class="ww-tailpiece">
  <div class="ww-endnote" id="${d.id}-endnote" tabindex="-1">
   <span class="ww-folio-no">Note 01</span><p>${note.aside}</p>
   <a href="#${anchor(d,d.sections.indexOf(note))}" class="ww-reference" data-backref>Return to the passage</a>
  </div>
  <div class="ww-fold">
   ${each(d.sources,([label,words],i)=>`<details name="${d.id}-refs"><summary><b>${pad(i)}</b><span>${label}</span></summary><div><p>${words}</p></div></details>`)}
  </div>
  ${d.id==="case"?compareAction("j3"):""}
  ${share(d)}
 </div>
 <div class="ww-library">
  ${eyebrow("03","Read next")}
  <a class="ww-library__item" data-go="${alt.id}" href="#${alt.id}">
   <span class="ww-library__thumb">${thumb(alt.id)}</span>
   <span><small>${alt.chapter}　 /　 ${alt.length} read</small><strong>${alt.title}</strong>
   <span data-memory="${alt.id}">${alt.excerpt}</span></span>${icon()}
  </a>
 </div>`;
}
export function leaf(d){
 return `<article class="ww-leaf" id="${d.id}" aria-labelledby="${d.id}-title" data-leaf-key="${d.id}">
  ${hero(d)}
  ${d.id==="case"?digest(d):""}
  <div class="ww-pages">${chapters(d)}
   <div class="ww-text">
    ${each(d.sections,(s,i)=>section(d,s,i))}
    ${afterword(d)}
   </div>
  </div>
 </article>`;
}
export function mast(){
 return `<div class="ww-book__imprint">
   <div class="ww-logo-slot ww-logo-slot--sm">${brand().replace("ww-logo--stacked","ww-logo--stacked ww-logo--sm")}</div>
   <div>${eyebrow("11","Reading room")}<small>Interface studies</small></div>
  </div>
  <header class="ww-book__bar">
   <nav aria-label="Reading room" class="ww-book__nav">
    ${each([["case","Case study"],["essay","Essay"],["desk","Class desk"]],([id,title],i)=>`<a href="#${id}" data-go="${id}"><span>${pad(i)}</span>${title}</a>`)}
   </nav>
   <div class="ww-chapter-strip">
    <button type="button" aria-expanded="false" aria-controls="book-menu" id="show-chapters">${icon("list")}<span>Contents</span></button>
    <div class="ww-chapter-strip__progress" role="progressbar" aria-label="Reading progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
     <svg viewBox="0 0 88 26" width="88" height="26" aria-hidden="true">
      ${Array.from({length:20},(_,j)=>`<path d="M${j*4.28+3} 22 q${2.4+Math.sin(j/3)} -7.4 0 ${-12-6*Math.sin(j*Math.PI/19)}" fill="none" stroke="currentColor" stroke-width="1.72"/>`).join("")}
     </svg><span id="percent">0%</span>
    </div>
    <progress id="read-line" value="0" max="100" aria-hidden="true"></progress>
   </div>
   <div class="ww-chapter-strip__menu" id="book-menu" hidden></div>
  </header>`;
}
