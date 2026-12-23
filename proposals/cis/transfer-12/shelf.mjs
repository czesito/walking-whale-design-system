import {projects} from "../home-06/work.mjs";
import {operations} from "../system-08/plates.mjs";
import {pigment} from "../actions-09/pigment.mjs";
import {poolArt,timepiece} from "../reading-11/art.mjs";
import {copy} from "../reading-11/story.mjs";
import {cabinet} from "./engravings.mjs";
import {each,pad,icon,eyebrow,search,pick,quiet,pocket,escape,direction,brand} from "./common.mjs";

const scope=projects.flatMap(g=>g.list);
const records=[
 ["case",0,copy.case.title,"Can the desk offer the last place while two other swimmers are deciding?",["Bookings","Operations"],
  "Three of the 24 places look open. Two are already on hold. Follow one call through the class list and try the decision yourself.",
  "Who can release a place that someone else has promised?"],
 ["essay",null,copy.essay.title,"Look for the pause before someone promises an answer.",["Handover","Operations"],
  "A conversation at a pool, a lesson at a music school and a box in an archive all begin with a small delay. Each delay points to a different piece of missing information.",
  "When did we last have to ask someone else before answering a simple question?"],
 ["tables",1,"Room for eight","What changes when the party grows from two to eight?",["Bookings","AI"],
  "In this example, the host needs two adjacent tables. A guest only needs to know when to arrive. A useful reply leaves the host enough information to prepare both tables together.",
  "Which part of this request needs a host to make the final call?"],
 ["review",5,"A closer look","Which part of a submission should a reviewer inspect first?",["AI","Review"],
  "In this example, one area of an entry is marked for attention. The reviewer can compare that area with the whole piece before deciding whether to ask the entrant a question.",
  "What should a reviewer be able to check before trusting a flag?"],
 ["supply",2,"A part on the shelf","Can the buyer order the whole quantity at once?",["Operations","Commerce"],
  "Try twelve units and then twenty-four. In the example, a larger request needs a conversation. Keeping the part and quantity together gives the supplier a concrete question to answer.",
  "What does a supplier need to see when an order turns into an inquiry?"],
 ["note",null,"Write down the exception","The most useful line in a handover can be the one thing that changed.",["Handover","Review"],
  "Consider a shift with twelve ordinary appointments and one change. A list of thirteen names forces the next person to reconstruct the morning. Try giving the change a verb, an owner and a stopping point. “Call the guest after the host checks both tables.” The next shift now knows when it can stop looking.",
  "Which single change would we put at the top of our next handover?"],
 ["archive",3,"A family in print","How can a reader follow one branch through a much larger tree?",["Records","Print"],
  "Select a different branch in the sketch. The reader can see the connection to an ancestor and still tell which part belongs on the page. The printed copy needs to carry the same context.",
  "Which relationships still need to be clear after someone folds the page?"],
 ["keys",6,"When the key works","Exactly when should a guest be able to open the door?",["Operations","Bookings"],
  "Move between the two moments in the example. The guest sees whether the key is active. A colleague answering a call needs to know which part of the stay determines that answer.",
  "What explanation would help someone waiting at the door?"],
 ["care",4,"A record of care","What should a member see when checking a pet’s history?",["Records","Commerce"],
  "Imagine a member looking for the latest care note before a visit. A short route to that note matters as much as a complete history. In this sketch, both views keep the same animal in sight.",
  "Which fact would we look up in a hurry?"]
];
export const entries=records.map(([id,j,title,line,tags,body,ask],index)=>{
 const [name,field,scopeText,,heading,options,results]=scope[j]||[];
 return {id,title,line,tags,body,ask,j,heading,options,results,scopeText,number:pad(index),
  kind:j===null?"Field note":j===0?"Case study":"Project note",company:name||"Walking Whale",field:field||"Writing",
  art:id==="essay"?timepiece():id==="case"?poolArt():j===null?"":pigment(operations.find(op=>op.title===name).svg,"paper").replace(heading+" illustration",heading+" · illustrative detail")};
});
export const summary=entries.map(({art,...info})=>info);
const tags=Array.from(new Set(entries.flatMap(d=>d.tags))).sort();
function item(d){
 return `<article class="ww-index12__item" data-entry="${d.id}" data-view="0">
  ${d.art?`<div class="ww-index12__image" aria-hidden="true">${d.art}</div>`:""}
  <div class="ww-index12__caption">
   <div class="ww-legend12"><span>${d.number}　 /　 ${d.kind}</span><span>${d.company}</span></div>
   <h2><a href="#${d.id}" data-read="${d.id}">${d.title}</a></h2>
   <p>${d.line}</p>
   <div class="ww-index12__base">
    <small>${d.tags.join("　 ·　 ")}</small>
    ${quiet(icon("share")+" Pass on",`data-pass12="${d.id}" aria-label="Pass on ${d.title}"`)}
   </div>
  </div>
 </article>`;
}
export const index=`<section id="index" aria-labelledby="shelf-title" class="ww-index12">
 <header class="ww-preamble12">
  <div>${eyebrow("01","Selected work &amp; field notes")}
   <h1 id="shelf-title" tabindex="-1">Questions we <em>keep</em></h1>
   <p>A class with one place left. A table for eight. A key that works at the right time. Start with a decision someone has to make.</p>
  </div><div>${cabinet()}</div>
 </header>
 <div class="ww-index12__return" hidden id="resume-top">${quiet("Continue reading","data-resume")}</div>
 <div class="ww-index12__tools">
   <div class="ww-index12__find">${search("query-12","Look up a project or a question","A name, a word or a tag")}
    ${quiet(icon("filter")+" <span>Tags</span>",'id="tags-toggle" aria-controls="tag-list" aria-expanded="false"')}
   </div>
   <div id="tag-list">${pick([["all","All"],...tags.map(t=>[t,t])],"subject","all","Find a topic")}</div>
   <div class="ww-index12__count"><span id="result-count" role="status"></span>${quiet("Show everything",'id="show-all" hidden')}</div>
 </div>
 <div class="ww-index12__set" id="reading-list">${each(entries,item)}</div>
 <div class="ww-blank12" id="index-empty" hidden><h2>No notes match.</h2><p>Try a shorter search, or take the tag off.</p>${direction("Reset search",'id="reset-search"')}</div>
 <p class="ww-sidenote12">Seven projects and two field notes. All interfaces, conversations and working examples are illustrative.</p>
</section>`;
// Stable fragment targets also provide a complete reading path without scripting.
const staticNotes=entries.filter(d=>!["case","essay"].includes(d.id));
const fallback=`<div class="ww-backpages12">${each(staticNotes,d=>`<article id="${d.id}" class="ww-reading">
 ${eyebrow(d.number,d.kind)}
 <h2>${escape(d.title)}</h2><p>${escape(d.company)}</p>
 ${d.scopeText?`<p>${escape(d.scopeText)}</p>`:""}
 <p>${escape(d.body)}</p><p>${escape(d.ask)}</p>
 <p>Illustrative example · <a href="#index">Return to the index</a></p>
</article>`)}</div>`;
export const shortNote=`${fallback}<article id="short-note" class="ww-brief12">
 ${quiet(icon("back")+" Back to the index",'data-page="index"')}
 <div><div><p class="ww-legend12" id="short-label"></p>
  <h1 tabindex="-1"></h1>
  <p id="short-question"></p>
 </div>
 <figure><div id="short-draw"></div><figcaption>
   <p class="ww-legend12" id="short-key"></p>
   <div class="ww-choices12" id="short-options"></div><p role="status" id="operation"></p>
 </figcaption></figure></div>
 <div class="ww-brief12__text">
  <h2 id="short-name"></h2><p id="short-fact"></p>
  <p id="short-body"></p><blockquote id="short-ask"></blockquote>
  <p class="ww-sidenote12">Illustrative example · Walking Whale</p>
  ${direction("Pass this on",'id="pass-short"')}
 </div>
</article>`;
export const forward=`<section id="pass" class="ww-forward12">
 <div class="ww-forward12__lead">${eyebrow("02","For a colleague")}
  <h1 tabindex="-1">Pass this <em>on</em></h1>
  <p>Keep the question with the work. See what will travel with it.</p>
 </div>
 <div class="ww-forward12__switch">
  <div class="ww-entry"><label for="send-record">From the index</label><div class="ww-writing"><select id="send-record">${each(entries,d=>`<option value="${d.id}">${d.number}　${d.title}</option>`)}</select></div></div>
  ${pick([["wide","Link preview"],["square","Square"]],"crop","wide","Preview format")}
 </div>
 <div class="ww-forward12__panes"><figure>
    <div class="ww-jacket12" data-view="0"><img class="ww-jacket12__proof" alt="" hidden><canvas id="card-canvas" width="1200" height="630" role="img" aria-label="Reading preview"></canvas></div>
    <figcaption><span id="dimensions-12">1200 × 630 px</span>${quiet(icon("download")+" Save image",'id="save-image"')}</figcaption>
    <p class="ww-sidenote12" role="status" id="image-status"></p>
  </figure>
  <article class="ww-envelope12">
   <p class="ww-legend12">Message preview</p>
   <div id="short-message"></div>${pocket("Copy introduction","intro")}
   <p class="ww-sidenote12">Offline preview. To share, include this edition or its image. Nothing is posted.</p>
   ${direction("Read the piece",'id="receive"')}
  </article>
 </div>
 <div class="ww-forward12__back">${quiet(icon("back")+" Go back",'id="return-pass"')}</div>
 <div hidden id="image-bank">${brand()}${cabinet()}</div>
</section>`;
