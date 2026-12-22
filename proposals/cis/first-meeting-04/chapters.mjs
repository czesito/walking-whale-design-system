import {key,cap,each,pad,tabs,folio,variants,rule,icon} from "./ui.mjs";
import {anatomy,swimmers} from "./pool.mjs";
import {object} from "./objects.mjs";
import {book,meeting} from "./notebook.mjs";
import {marineNames,portrait} from "./marine.mjs";

export const services=[
 {name:"The face you show",task:"Can I book the last place?",plain:"People can’t book without calling us.",
  short:"Booking and payment",note:"The timetable shows one place left in Friday’s class. A swimmer needs to know whether it can actually be booked.",
  scope:"Websites, e-commerce with Taiwanese payments, online booking, and service agents on LINE and WhatsApp.",
  question:"What does someone have to ask you before they can book on their own?",
  together:"Show the times people can actually book. Keep a way to reach the team when the usual rules don’t apply.",
  outside:"A restaurant has the same question about a table.",ref:0},
 {name:"The systems you run on",task:"Who can take that place?",plain:"We still check every entry twice.",
  short:"Membership and review",note:"A coach is holding the last place for a make-up class. The desk needs to see the hold before it can offer the place to someone else.",
  scope:"Membership, payroll, review workflows and permissions, and business intelligence dashboards.",
  question:"What does the second person know that the first one can’t see?",
  together:"Bring the membership record and the exception into one review. Show who can release a hold and what they decided.",
  outside:"A parts supplier needs to know which stock is spoken for.",ref:1},
 {name:"The data layer underneath",task:"Where did we agree to that?",plain:"The answer is buried in a file.",
  short:"Search and transcription",note:"The agreement is in a recorded call. With permission, a transcript can take the team back to the exact exchange for a person to check.",
  scope:"Text recognition, speech transcription and retrieval on your own GPUs, content screening, and a shared messaging gateway.",
  question:"What would you need to see in the original to trust the answer?",
  together:"Find a passage in a scan or recording and open it in context. Keep the source on your own equipment when it needs to stay there.",
  outside:"Design reviewers also need help finding what needs a closer look.",ref:2}
];
const cases=[
 {name:"Otter Swim Club",sector:"Sports",task:"Booking a class",entry:"A swimmer needs a class. The club has to connect that booking with a membership and a facility.",
  evidence:"Membership management, course booking and facility integration.",question:"Where do the member record and the timetable stop agreeing?",art:swimmers()},
 {name:"EE Source",sector:"Trade",task:"Checking a part",entry:"A buyer finds a part in the catalog and asks about it. The team needs inventory information to answer the inquiry.",
  evidence:"An electronic parts catalog, inventory and inquiry management, and search visibility.",question:"What must someone check before promising a quantity?",art:object(3)},
 {name:"TISDC 2026",sector:"Design",task:"Screening an entry",entry:"A competition receives a design submission. Screening helps reviewers look for AI-generated or harmful content.",
  evidence:"Detection of AI-generated content and screening for harmful content.",question:"Which decisions need a person to look at the original work?",art:object(4)}
];
const notes=[
 ["Meet","Tell us what happened.","“The site said one place was open. I still had to call the coach.”","What did you need to ask before you could say yes?","We agree on one real moment to look at together."],
 ["Understand","Show us the exception.","“Sometimes the last place is being held for a swimmer who missed a class.”","Who knows about that hold, and when does it end?","We find the missing piece of information and who can act on it."],
 ["Shape","Try the smallest useful change.","“I’d like to see the hold before I promise a place.”","Could we try that on the next Friday class and leave the decision with you?","We agree on a small test and what would make it worth continuing."]
];
const menu=(id,rows,title)=>tabs(id,rows.map((s,i)=>[String(i),s]),title);
const list=(name,rows,fn)=>variants(name,rows.map((r,i)=>[String(i),fn(r,i)]));
const focusButton=(name,i,content,more="")=>key(content,`data-change="${name}" data-value="${i}" aria-pressed="${!i}" ${more}`,"pick");
const selectCase=i=>key(["See a swim club’s booking system","See a parts supplier’s workflow","Explore screening in another field"][i]+" "+icon(),`data-case="${i}"`,"link");
const evidence=(item,i)=>`<div class="ww-fw__stack">
  ${cap("0"+(i+1),item.name)}
  <h3 class="ww-fw__name">${item.task}</h3>
  <p class="ww-fw__prose">${item.note}</p>
  ${rule}
  <p class="ww-fw__aside">${item.scope}</p>
  <div class="ww-fw__flow">${selectCase(item.ref)}</div>
 </div>`;
const anatomyProof=`<div class="ww-fw__spread">
 <div class="ww-fw__stack ww-fw__stack--tight">
  <div class="ww-fw__plate" id="pool-print" data-active="1">${anatomy()}</div>
  ${menu("layer",["01　Pool","02　Register","03　Audio"],"Select a layer of the illustration")}
  <p class="ww-fw__aside">Fig. 01　/　One place left in the Friday class. A fictional example.</p>
 </div>
 <div aria-live="polite">${list("layer",services,evidence)}</div></div>`;
const gallery=`<div class="ww-fw__stack">
 <div class="ww-fw__trio" role="group" aria-label="Explore a capability">
  ${each(services,(s,i)=>focusButton("layer",i,`${object(i)}<span><span class="ww-fw__cap">${pad(i)}</span><span class="ww-fw__sub">${s.name}</span></span>${icon() }`))}
 </div>
 <div aria-live="polite">${list("layer",services,(s,i)=>`<div class="ww-fw__spread ww-fw__strip">
 <div class="ww-fw__stack ww-fw__stack--tight"><p class="ww-fw__prose">${s.scope}</p><span class="ww-fw__aside">${s.outside}</span></div>
 <div class="ww-fw__stack ww-fw__stack--tight"><p class="ww-fw__cap">A first question</p><p class="ww-fw__sub">${s.question}</p>
 <div class="ww-fw__flow">${selectCase(i)}</div></div></div>`)}</div>
</div>`;
const diagnostic=`<div class="ww-fw__spread">
 <div class="ww-fw__stack">
 ${cap("01–03","Where does work slow down?")}
 <div class="ww-fw__questions" role="group" aria-label="Choose the closest description">
 ${each(services,(s,i)=>focusButton("layer",i,`<span class="ww-fw__cap">${pad(i)}</span><span class="ww-fw__sub">${s.plain}</span>${icon()}`))}
 </div><p class="ww-fw__aside">You can also bring us something we haven’t thought of.</p>
 <div class="ww-fw__flow">${key("Start with your own words "+icon(),'data-talk',"link")}</div>
 </div>
 <div aria-live="polite">${list("layer",services,(s,i)=>`<div class="ww-fw__answer ww-fw__stack">
  ${object(i)}
  ${cap("0"+(i+1),s.name)}
  <p class="ww-fw__prose">${s.together}</p>
  <p class="ww-fw__aside">${s.scope}</p>
  <div class="ww-fw__flow">${selectCase(i)}</div></div>`)}</div></div>`;
export const service=folio("service","01　服務","What we build",[["slice","S1　剖面"],["objects","S2　器物"],["question","S3　提問"]],
 variants("service",[["slice",anatomyProof],["objects",gallery],["question",diagnostic]]));
const stages=list("moment",notes,([label,title,quote,reply,outcome],i)=>`<div class="ww-fw__stack">
 ${cap(pad(i),label)}
 <h3 class="ww-fw__name">${title}</h3>
 <p class="ww-fw__prose">${quote}</p>
 <div class="ww-fw__stack ww-fw__stack--tight">
  <p class="ww-fw__cap">We ask</p>
  <p class="ww-fw__prose">${reply}</p>
 </div>
 ${rule}<p class="ww-fw__aside">${outcome}</p>
</div>`);
const choices=menu("moment",notes.map(([s],i)=>pad(i)+" "+s),"Move through the conversation");
const notebook=`<div class="ww-fw__spread">
 <div class="ww-fw__stack ww-fw__stack--tight">${list("moment",notes,(_,i)=>book(i))}${choices}</div>
 <div aria-live="polite">${stages}</div></div>`;
const roles=`<div class="ww-fw__spread">
 <div class="ww-fw__stack"> <div id="co-plate" data-active="1" class="ww-fw__plate">${meeting()}</div>${choices}</div>
 <div aria-live="polite">${list("moment",notes,([label,title,q,r,o],i)=>`<div class="ww-fw__stack">
  ${cap(pad(i),label)}<h3 class="ww-fw__name">${title}</h3>
  <div class="ww-fw__exchange"><span>Partner</span><p>${q}</p><span>Walking Whale</span><p>${r}</p></div>
  ${rule}<p class="ww-fw__cap">Together</p><p class="ww-fw__prose">${o}</p>
 </div>`)}</div></div>`;
export const processPlate=folio("process","02　合作","How we find a starting point",[["book","P1　筆記"],["pair","P2　對談"]],
 variants("process",[["book",notebook],["pair",roles]])+`<p class="ww-fw__aside">A fictional conversation about a Friday swimming class.</p>`);
const fullCase=(row,i)=>`<div class="ww-fw__spread">
 <figure class="ww-fw__stack ww-fw__stack--tight">${row.art}<figcaption class="ww-fw__aside">Fig. ${pad(i+1)}　/　${row.task}. Editorial illustration.</figcaption></figure>
 <div class="ww-fw__stack">
  ${cap(pad(i),row.sector)}
  <h3 class="ww-fw__name">${row.name}</h3>
  <p class="ww-fw__prose">${row.entry}</p>${rule}
  <p class="ww-fw__aside">${row.evidence}</p>
  <div>${key("Talk about a similar task "+icon(),`data-talk data-context="${i}"`,"link")}</div>
 </div>
</div>`;
const file=menu("file",["Swim club","Parts","Design"],"Read a different project")+
 `<div aria-live="polite">${list("file",cases,fullCase)}</div>`;
const comparative=`<div class="ww-fw__log">
 ${each(cases,(row,i)=>`<details ${i===0?"open":""} data-case-row="${i}">
  <summary><span class="ww-fw__cap">${pad(i)}</span>${row.art}<span><span class="ww-fw__sub">${row.task}</span><span class="ww-fw__aside">${row.name}</span></span>${icon("expand")}</summary>
  <div class="ww-fw__spread ww-fw__strip">
   <div class="ww-fw__stack ww-fw__stack--tight"><p class="ww-fw__prose">${row.entry}</p><p class="ww-fw__aside">${row.evidence}</p></div>
   <div class="ww-fw__stack ww-fw__stack--tight"><p class="ww-fw__cap">In your work</p><p class="ww-fw__sub">${row.question}</p>
   <div>${key("Start a conversation "+icon(),`data-talk data-context="${i}"`,"link")}</div></div>
  </div></details>`)}
 </div>`;
export const casePlate=folio("evidence","03　案例","The work in use",[["file","D1　單篇"],["index","D2　並讀"]],
 variants("evidence",[["file",file],["index",comparative]])+
 '<p class="ww-fw__aside">Project scopes from the <a href="https://walking-whales.com/" rel="noreferrer" target="_blank">public portfolio</a>. The drawings illustrate the work. Questions are examples for a first meeting.</p>');
const people=[["Lea","Design","I draw the moment a choice has to be made."],["Ari","Research","I ask what happened the last time."],["Ren","Engineering","I try the change on one real task."]];
export const team=folio("team","04　團隊","Who might join the conversation",[["plate","M1　物種"],["letter","M2　首字母"]],
 `<div class="ww-fw__people">
  ${each(people,([name,role,about],i)=>`<article class="ww-fw__stack">
    <figure>${variants("team",[["plate",portrait(i)],["letter",portrait(i,"letter",name[0])]])}</figure>
    ${rule}<div class="ww-fw__stack ww-fw__stack--tight">
    ${cap(pad(i),role)}<h3 class="ww-fw__name">${name}</h3><p class="ww-fw__prose">${about}</p>
    <p class="ww-fw__aside">${marineNames[i]}</p></div>
   </article>`)}
 </div>
 <p class="ww-fw__aside">Fictional profiles for portrait studies. When a portrait is available and approved, it takes this space.</p>
 <div class="ww-fw__letterbox" data-panel="team" data-value="letter" hidden>
  <label for="initial">Try an initial on the first plate</label><input id="initial" type="text" value="L" maxlength="1" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="initial-tip">
  <p id="initial-tip" class="ww-fw__aside">One letter, A–Z. The profile name stays the same.</p>
 </div>`);
export const firstQuestions=cases.map(c=>c.question);
