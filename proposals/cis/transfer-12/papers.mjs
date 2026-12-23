import {readFileSync} from "node:fs";
import {data} from "../../../tools/graphics/offline.mjs";
import {poolArt} from "../reading-11/art.mjs";
import {brand,icon,each,pad,quiet,direction,eyebrow,pick} from "./common.mjs";
import {baton,keyTag} from "./engravings.mjs";
const black=data("image/svg+xml",readFileSync(new URL("../../../assets/wordmark/walking-whale-wordmark-stacked-black.svg",import.meta.url)));
const logo=brand().replace(/src="[^"]+"/,'src="'+black+'"');
const label=(a,b)=>`<div class="ww-proof12__line"><span>${a}</span><span>${b}</span></div>`;
const question=s=>`<aside class="ww-proof12__call">${s}</aside>`;
const table=(titles,items,cls="")=>`<table class="ww-proof12__table${cls?" "+cls:""}"><thead><tr>${each(titles,n=>`<th scope="col">${n}</th>`)}</tr></thead>
 <tbody>${each(items,row=>`<tr><th scope="row">${row[0]}</th>${each(row.slice(1),(cell,j)=>`<td data-cell="${titles[j+1]}">${cell}</td>`)}</tr>`)}</tbody></table>`;
const point=(a,b)=>`<div class="ww-proof12__point"><h3>${a}</h3><p>${b}</p></div>`;
const block=(id,title,subtitle,inside)=>({id,title,subtitle,inside});
const total=table(["Work","Qty","Units","Subtotal"],[
 ["Observe one handover","1","8","8"],["Prototype two views","2","6","12"],["Check the handover","1","4","4"]
],"ww-proof12__numbers");
const division=`<div class="ww-proof12__sum"><span>One-time work</span><b>24 units</b></div>`;
const recurring=`<div class="ww-proof12__sum"><span>Optional review</span><b>3 units per cycle</b></div>`;
const party=name=>`<div class="ww-proof12__party"><h3>${name}</h3><p>Printed name and role</p><p>Signature area</p><p>Date</p></div>`;
const folios=[
 block("profile","Studio introduction","One-page introduction",`
  <h2>Bespoke AI systems<br>and <em>software.</em></h2>
  <p class="ww-proof12__lead">Walking Whale is a selective systems partner.</p>
  <p>We look for a moment when someone needs to make a decision. What do they know? Where do they look next? We work with the people who know that moment best.</p>
  <figure class="ww-proof12__vignette">${baton()}</figure>
  <div class="ww-proof12__trio">
   ${point("At the front desk","Websites, commerce, bookings and service conversations.")}
   ${point("Inside the team","Membership, review workflows, permissions and reporting.")}
   ${point("Behind the record","Local AI, text recognition, retrieval and content screening.")}
  </div>
  ${question("We work with people before we work on systems.")}
  <small>To start a conversation　 /　 agiblida@gmail.com</small>`),
 block("meeting","First conversation","Observation and open question",`
  <h2>One place <em>left</em></h2>
  <p class="ww-proof12__lead">When someone calls, three open places on a list can mean one place the desk can offer.</p>
  <div data-paper-choice="a1">
   ${label("01　 /　 What we heard","Illustrative conversation")}
   ${point("At the desk","“I can see the bookings. I still have to ask the other shift whether anyone is waiting for a call.”")}
   ${point("Walking Whale","When you pause to check, whose answer do you trust, and where could the next shift find it?")}
   ${label("02　 /　 Working observation","To check together")}
   <p>A booking, a promise to call back and an open place can look identical on a busy afternoon.</p>
  </div>
  <div data-paper-choice="a2">
   ${label("01　 /　 Notes to check","Illustrative example")}
   ${table(["What we know","Still open"],[["24 places per class","Can the limit change?"],["21 bookings","Where does a late cancellation appear?"],["2 places on hold","Who can release either one?"]])}
   ${label("02　 /　 First action","At the next conversation")}
   <p>The desk team brings one anonymous shift note. Walking Whale maps the places where an answer changes.</p>
  </div>
  ${question("Who can release a place that someone else has promised?")}
  <small>Next　 /　 Walk through one change of shift together. No member names are needed.</small>`),
 block("cover","Proposal","A question for the team",`
  <div class="ww-proof12__cover">
   ${label("Pool desk study","Edition 01")}
   <h2>Who can offer<br>the <em>last place?</em></h2>
   <p class="ww-proof12__lead">A proposal for a clearer handover at the front desk.</p>
   <figure data-paper-choice="v1">${keyTag()}<figcaption>Fig. 01　 /　 A place among twenty-four</figcaption></figure>
   <div data-paper-choice="v2" class="ww-proof12__count"><span>24<br><small>Places</small></span><span>21<br><small>Booked</small></span><span>02<br><small>Held</small></span><span>01<br><small>Open</small></span></div>
  </div>
  ${question("Begin with one class and the people who answer the phone.")}
  <small>Prepared for a fictional front desk　 /　 Example for discussion</small>`),
 block("plan","Proposed work","A chapter and a process",`
  <h2>Follow a <em>promise</em></h2>
  <p class="ww-proof12__lead">Start at the call and work back to the record the next shift will need.</p>
  <figure class="ww-proof12__figure">${poolArt()}<figcaption>Fig. 02　 /　 24 places, 21 booked, 2 held, 1 open</figcaption></figure>
  <div data-paper-choice="w1">
   ${table(["Moment","Desk team","Walking Whale"],[
     ["01　Listen","Replay one anonymous call.","Trace each lookup."],
     ["02　Make","Explain a temporary hold.","Build a count and a detail view."],
     ["03　Test","Hand the call to another shift.","Check both answers against the record."]])}
  </div>
  <div data-paper-choice="w2">
   ${point("01　Listen to a call","The desk replays one example. We follow each lookup.")}
   ${point("02　Make the rule visible","Together we count temporary holds and sketch the detail view.")}
   ${point("03　Try a new shift","A second colleague answers the same question from the record.")}
  </div>
  ${question("A useful test　 /　 Can both shifts give the same answer?")}`),
 block("decisions","Decision record","Ownership and follow-up",`
  <h2>At the <em>next shift</em></h2>
  <p class="ww-proof12__lead">Preserve the count that the first person saw, then show the next person what changed.</p>
  ${label("01　 /　 Decided for the test","Sample only")}
  <p>Include active holds in the count. Check a lost reply against the original request before making a second one.</p>
  ${label("02　 /　 Action record","Review together")}
  ${table(["Owner","Action","Due"],[
   ["Desk lead","Provide an anonymous change of shift.","Before review"],
   ["Walking Whale","Prepare two versions of the last place.","At review"],
   ["Both teams","Decide who can release a hold.","After the test"]
  ])}
  ${label("03　 /　 Follow-up","Open")}
  <p>If two people act at once, what does the second person see? Record one answer and the name of the role that can decide.</p>
  ${question("Next decision　 /　 Keep the rule, change it or test another call.")}`),
 block("estimate","Estimate","Black-and-white estimate",`
  <h2>Scope and <em>estimate</em></h2>
  <p class="ww-proof12__lead">Illustrative units only. No currency, offer or payment is attached to this example.</p>
  <div data-paper-choice="q2" class="ww-proof12__headsum">${division}${recurring}</div>
  ${label("01　 /　 Initial work","Sample units")}
  ${total}
  <div data-paper-choice="q1">${division}</div>
  ${label("02　 /　 Optional follow-up","Separate decision")}
  <p>One review cycle checks new exceptions with the desk lead. The number of cycles is still open.</p>
  <div data-paper-choice="q1">${recurring}</div>
  ${question("The initial scope covers a working example. A live rollout needs a separate discussion.")}
  <small>Reference　 /　 PDS-01　 ·　 Typesetting specimen only</small>`),
 block("agreement","Agreement layout","Header and document reference",`
  <h2>Project <em>record</em></h2>
  <p class="ww-proof12__lead">Front desk study　 /　 Working example</p>
  <p>This page shows how an agreement could identify the material under discussion. It contains no binding terms.</p>
  ${label("01　 /　 Reference","PDS-01")}
  ${table(["Item","Description"],[
    ["Participants","Example desk team and Walking Whale"],
    ["Scope reference","Initial work · page 06"],
    ["Record for review","Questions and owners · page 05"],
    ["Edition","01 · illustrative document"]
  ])}
  ${label("02　 /　 Confirm before issue","Working copy")}
  <p>Check the parties, edition and attachments against the approved text before preparing a copy for signature.</p>
  ${question("Layout specimen only. No agreement has been made.")}`),
 block("sign","Signature layout","Printed name, role and date",`
  <h2>Signatures</h2>
  <p class="ww-proof12__lead">PDS-01　 /　 Front desk study　 /　 Edition 01</p>
  <p class="ww-proof12__notice">Specimen only. Do not sign.</p>
  <div class="ww-proof12__parties">${party("Example desk team")}${party("Walking Whale")}</div>
  <small>The same document reference appears on both pages. The lines show writing space in print.</small>`)
];
export const names=folios.map(({id,title})=>[id,title]);
const sheet=(item,i)=>`<article data-sheet="${item.id}" class="ww-proof12" aria-label="${item.title}">
 <div class="ww-proof12__page">
  <header class="ww-proof12__head">
   <div class="ww-proof12__logo">${brand()}${logo}</div><div><b>${item.title}</b><small>${item.subtitle}</small></div>
  </header>
  <div class="ww-proof12__body">${item.inside}</div>
  <footer class="ww-proof12__foot"><span>${i?"PDS-01　 /　 ":""}Layout sample</span><b>${pad(i)}　 /　 08</b></footer>
 </div>
</article>`;
export const papers=`<section class="ww-papers12" id="papers">
 <div class="ww-preamble12"><div>${eyebrow("04","Business papers")}
  <h1 tabindex="-1">From a <em>first call</em></h1><p>Eight sheets for a fictional desk team. Each records a question, a decision or the next person to act.</p>
 </div>
 <div class="ww-sidenote12"><p>Examples for layout only. No rates or contract terms. Print on A4 at actual size with browser headers turned off.</p>${direction("Print all eight pages",'id="print-all"')}</div></div>
 <div class="ww-papers12__frame">
  <aside>
   <nav aria-label="Select a document">${each(folios,(s,i)=>`<button type="button" data-pick-page="${s.id}"><b>${pad(i)}</b>${s.title}</button>`)}</nav>
   <div class="ww-entry"><label for="choose-paper">Document</label><div class="ww-writing"><select id="choose-paper">${each(folios,(s,i)=>`<option value="${s.id}">${pad(i)}　${s.title}</option>`)}</select></div></div>
   <p class="ww-sidenote12">The estimate and signature sheets always use black ink. Printing converts the entire set to black and white.</p>
  </aside>
  <div class="ww-papers12__main">
   <div class="ww-papers12__strip">${pick([["proof","A4"],["read","Reading"]],"paper-view","proof","Sheet layout")}
    ${quiet("Black ink",'id="black-only" aria-pressed="false"')}
   </div>
   <div class="ww-papers12__stock">${each(folios,sheet)}</div>
   <div class="ww-papers12__under">${quiet(icon("back")+" Previous",'id="paper-prev"')}<span id="paper-number" class="ww-legend12" role="status"></span>${quiet("Next "+icon(),'id="paper-next"')}</div>
  </div>
 </div>
</section>`;
