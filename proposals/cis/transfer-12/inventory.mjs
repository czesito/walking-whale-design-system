// The directory indexes every manifest entry. An old specimen is evidence of
// the prior layout, never a new approval. The source path is always explicit.
import {readFileSync,readdirSync,existsSync} from "node:fs";
import {library} from "../key-visual-03/index.mjs";
import {direction,confirm,icon,eyebrow,pad,escape} from "./common.mjs";
import {data} from "../../../tools/graphics/offline.mjs";
const repo=new URL("../../../",import.meta.url);
const source=p=>readFileSync(new URL(p,repo),"utf8").replaceAll("\r","").trim();
const assets=group=>JSON.parse(source(group+"/index.json")).items.map(e=>({...e,group}));
const inventory=[...assets("components"),...assets("patterns")];
const decisions=readdirSync(new URL("decisions/",repo));
const marker=(key,label,end)=>source("components/"+key+"/"+key+".html").split("<!-- sample-"+label+" -->")[1].split("<!-- end-"+end+" -->")[0].trim();
const markup={
 layout:'<div class="ww-stack ww-stack--sm"><h2>One place left</h2><p>Who can release a hold?</p></div>',
 type:'<div class="ww-reading"><h2>Read the record</h2><p class="ww-body">A swimmer calls on the way home.</p></div>',
 logo:'<div class="ww-logo-slot ww-logo-slot--sm"><img class="ww-logo ww-logo--stacked ww-logo--sm" src="assets/wordmark/walking-whale-wordmark-stacked-abyss.svg" alt="Walking Whale"></div>',
 kicker:eyebrow("02","Field notes"),
 "rule-accent":eyebrow("01","The call")+'<h3>One place left</h3>',
 motion:'<section class="ww-rise"><h3>The handover</h3><p>Step 2 of 3</p></section>',
 layers:'<p class="ww-index"><span class="ww-layers" aria-hidden="true"><i class="is-done"></i><i class="is-done"></i><i class="is-current"></i><i></i></span><span class="ww-index__count">03 / 04</span></p>',
 button:'<div class="ww-cluster">'+direction("Review selection","")+confirm("Mark checked","")+"</div>",
 card:'<article class="ww-card"><p class="ww-card__no">01</p><h3 class="ww-card__title">Desk notes</h3><p class="ww-card__body">Check holds first.</p></article>',
 chip:'<span class="ww-chip">Bookings</span>',
 "project-meta":marker("project-meta","en","sample"),
 "status-badge":'<span class="ww-badge ww-badge--success">Checked</span>',
 "pull-quote":'<div class="ww-leaf" data-quote="v1"><div class="ww-text"><section><blockquote>Someone else will answer the next call.</blockquote></section></div></div>',
 callout:'<aside class="ww-callout"><p class="ww-callout__label">Note</p><p class="ww-callout__body">These counts include temporary holds.</p></aside>',
 tldr:'<aside class="ww-digest" aria-label="At a glance"><dl><div><dt>Question</dt><dd>Can we offer it?</dd></div><div><dt>Decision</dt><dd>Count holds.</dd></div><div><dt>Try</dt><dd>Check 17:00.</dd></div></dl></aside>',
 stat:'<div class="ww-stat"><p class="ww-stat__value">24</p><p class="ww-stat__label">Places per class · Example</p></div>',
 table:'<div class="ww-register" data-list="b2" data-filters="z2" data-inspect="o2" data-select="m2" data-batch="a2"><div class="ww-register__frame"><table class="ww-register__list"><caption>Illustrative count</caption><tbody><tr><th scope="row">17:00<span class="ww-register__dots" aria-label="21 booked and 2 on hold">'+Array.from({length:24},(_,i)=>`<i data-dot="${i<21?"booked":i===23?"open":"held"}"></i>`).join("")+'</span></th><td>1 left</td></tr></tbody></table></div></div>',
 code:'<figure class="ww-code"><figcaption class="ww-code__label">Count</figcaption><pre><code>open = limit - booked - held</code></pre></figure>',
 figure:marker("figure","sheets","sheets"),
 prose:'<article class="ww-leaf"><div class="ww-text"><section><h2>The next shift</h2><p>Another colleague takes the next call.</p></section></div></article>',
 toc:'<nav class="ww-pages__index" aria-label="Chapters"><a href="#question" aria-current="location"><span>01</span>The question</a><a href="#decision"><span>02</span>The decision</a></nav>',
 "article-list":marker("article-list","library","library"),
 filter:'<div class="ww-find__filters" role="group" aria-label="Availability"><button type="button" data-only="all" aria-pressed="true"><span>All</span><b>18</b></button><button type="button" data-only="last" aria-pressed="false"><span>One left</span><b>3</b></button></div>',
 "story-switch":marker("story-switch","story-index","story-index"),
 form:marker("form","en","sample"),
 loading:'<p class="ww-loading" role="status"><span class="ww-spinner" aria-hidden="true"></span>Checking counts…</p>',
 empty:'<div class="ww-empty"><h3 class="ww-empty__title">No class matches</h3><p class="ww-empty__body">Try the North pool.</p>'+direction("Remove pool","")+"</div>",
 error:'<div class="ww-error" role="alert"><h3 class="ww-error__title">Hold unconfirmed</h3><p class="ww-error__body">Check the first request.</p></div>',
 toast:'<p class="ww-reply" role="status" data-done>Two classes checked.</p>'+direction("Undo",""),
 "chapter-nav":marker("chapter-nav","en","sample").replaceAll("../../assets/","assets/"),
 footer:'<footer class="ww-book__foot"><span>Walking Whale</span><a href="#main">Back to top</a></footer>',
 hero:'<header class="ww-reading"><h1>Walking Whale</h1><p class="ww-lede">Bespoke AI systems and software</p></header>',
 waterline:'<div class="ww-reading"><h2>From the surface</h2><p class="ww-body">One story crosses the waterline.</p></div>',
 folio:'<article class="ww-folio__spread"><div><h2 class="ww-folio__heading">The call</h2><p class="ww-folio__prose">Can one more swimmer join?</p></div></article>',
 plate:'<figure class="ww-figure"><figcaption class="ww-figure__caption"><span class="ww-figure__no">Fig. 01</span>Six swimmers in each lane.</figcaption></figure>',
 "section-opener":'<header class="ww-opener">'+eyebrow("02","Class desk")+'<h2>Which class has room?</h2></header>',
 services:'<div class="ww-fold"><details><summary><b>01</b>Websites and commerce</summary><p>One route from a question to a booking.</p></details></div>',
 steps:'<ol class="ww-steps"><li class="ww-steps__item">Compare answers</li><li class="ww-steps__item">Decide together</li></ol>',
 "case-list":'<article class="ww-case"><div class="ww-case__body">'+eyebrow("01","Bookings")+'<h3 class="ww-case__title">One place left</h3></div></article>',
 team:'<article class="ww-person"><h3>Project team</h3><p>Design and engineering</p></article>',
 cta:'<div class="ww-cta">'+direction("Talk to a person",'href="#contact"',"a")+"</div>",
 contact:'<div class="ww-entry"><label for="reply-to">Reply address</label><div class="ww-writing"><input id="reply-to" type="email" autocomplete="email"></div></div>'
};
markup.topbar=markup.drawer=markup["chapter-nav"];
const sections=[
 ["Identity","layout type logo kicker rule-accent motion layers"],
 ["Navigation","topbar drawer chapter-nav footer toc"],
 ["Reading","prose pull-quote tldr code figure article-list"],
 ["Interaction","button chip filter form story-switch"],
 ["Feedback","status-badge callout loading empty error toast"],
 ["Data","card stat table project-meta"],
 ["Public pages","hero waterline section-opener services steps cta contact"],
 ["Projects","folio plate case-list team"]
];
// Decision, status, opening task, use, limit, change, related entry.
const rows={
 layout:[23,"Use","Lay out a page","Line up the index, title and first line of text.","Keep running text to its reading measure even when the plate spans the page.","Keep the grid. Give prose and diagrams independent widths.","prose"],
 type:[22,"Use","Set an English page","Marcellus for titles, Libre Baskerville for reading, Inter for tools and IBM Plex Mono for numbers.","Keep text at 17 px with 1.62 leading. Mark one title word in tidal blue.","Use the English reading family and the approved line lengths.","kicker"],
 logo:[21,"Use","Sign a page","Use the B5 × G3 stacked master on pearl. Allow half the skeleton height on every side.","Keep the paths intact. Reserve the small B13 × D10 asset for truly small placements.","Replace old wordmarks at source. Retain their clear space.","layout"],
 kicker:[22,"Use","Introduce a chapter","Pair a 13 px number with a short uppercased label.","Space the number by .06 em and the category by .14 em.","Use the same left edge as the title.","section-opener"],
 "rule-accent":[23,"Move","Separate sections","Let a gap and a numbered label signal the next subject.","Reserve leader lines for details with an actual target.","Retire the extra bar below an already labelled title.","kicker"],
 motion:[26,"Use","Move between states","Use one slow reveal to show how two layers relate.","Respect reduced motion and Pause. Display alerts and outcomes immediately.","Keep ambient motion on the sea. Give readers control inside a story.","story-switch"],
 layers:[31,"Use","Show how far someone has read","Use H1 on articles. Twenty strokes track the reading position and a number names it.","Measure through the text. Keep the percentage available to assistive technology.","Keep the paginated variant for countable steps. Use continuous progress for reading.","toc"],
 topbar:[27,"Move","Replace a site header","Use Chapter navigation on the public site. Let wide screens show every chapter.","Switch to the upper-right entrance when the chapters no longer fit.","Move public pages to Chapter navigation. Keep old sites intact until migrated.","chapter-nav"],
 drawer:[27,"Move","Open the mobile menu","Keep the same chapter names. The tidal edge is being compared with quieter entrances.","Escape closes. Restore focus. Keep a single upper-right trigger.","Use the drawer included with Chapter navigation.","chapter-nav"],
 "chapter-nav":[27,"Use","Navigate public pages","Keep the wide chapter row and one menu on tablets and phones. The quieter drawer proofs are open for review.","Keep the menu operable with a keyboard. Restore focus when it closes.","New shared component after the first inventory.","drawer"],
 footer:[23,"Base","Close a document","Keep a short source and a route back to the top.","Avoid a second competing call to action when the next step is already present.","Keep the footer small on reading pages.","cta"],
 toc:[31,"Use","Resume a long read","T1 uses a left index on wide pages. Show the current chapter at narrow widths.","Keep the heading visible after jumping. Preserve the point of return.","Retain the chapter list as the script-free version.","layers"],
 prose:[31,"Use","Set a long passage","Give a 52 ch column room for one thought at a time. Use E1 for nearby notes.","Let a short heading stay flush left. Give each paragraph one em of space.","Use the English reading scale with a single inline note toggle.","pull-quote"],
 "pull-quote":[31,"Use","Give a sentence room","Use V1. A fine line carries the eye into a tidal-blue passage.","Retain the words and their source. Avoid treating sample dialogue as an endorsement.","Use 22 to 25 px type with 1.36 leading.","prose"],
 tldr:[31,"Use","Open a case study","Use K1 for the question, the decision and the action a reader can try.","Make each point a complete thought. Keep their order on a phone.","Follow the working question with three short points.","table"],
 code:[17,"Base","Show reusable markup","Use a visible caption and preserve indentation when copying.","Constrain horizontal movement to the code sample. Keep the path available as text.","Code remains selectable if copy access is blocked.","form"],
 figure:[30,"Use","Explain layers in a tool","Use D1 for a meaningful split, L1 for a short leader and G3 for the note beneath it.","Keep vertical scrolling available. Include buttons, a slider and captions.","Keep a normal, static figure in articles. Split only the layers that teach something.","plate"],
 "article-list":[30,"Use","Help a reader find an item","R1 shows a real detail of the work. Use R2 for an entry without imagery.","Keep title and source visible. Omit empty frames.","Use both forms in the same index if the material warrants it.","project-meta"],
 button:[29,"Use","Choose an action","Use the split stroke for advancing or sending. Reserve the signed button for confirmation.","Keep a single confirmation in each decision. A link inside a sentence keeps its underline.","Replace the old primary button on routine steps. Keep the slower M2 release.","form"],
 chip:[27,"Move","Describe a project","Use plain metadata for a noninteractive field or industry.","A label that looks selectable should be an operable filter.","Move passive labels to Project metadata.","project-meta"],
 filter:[31,"Use","Narrow a work list","Z2 keeps secondary filters together. Show applied conditions and matching count.","Clear hidden selections when filters change. Explain how many were cleared.","Keep project tags separate from the work list filter.","table"],
 form:[30,"Use","Collect a value","Use F2 embedded labels. Use Q2 for repeated steps and Q1 for prices or codes.","Retain leading zeros. Keep errors near the field. Provide direct entry beside step buttons.","Keep P1 for visual choices, P2 for simple conditions and P3 for a long list.","button"],
 "story-switch":[30,"Use","Switch between voices","Use S1 as the reading index. S3 suits independently opened details.","On the homepage only, end the preview on first interaction. Resume only on explicit request.","New after the original inventory. Avoid timed changes in an article.","motion"],
 "status-badge":[29,"Base","Communicate a state","Give the outcome a verb. Pair confirmed status with green and a word.","Do not use green as ornament or as the only signal.","Retain the semantic states. Reduce visual weight beside prose.","toast"],
 callout:[30,"Base","Place a qualification","Use a short label and one useful qualification near the decision.","Keep an error near the responsible control.","Let ordinary context sit in the margin instead of becoming an alert.","figure"],
 loading:[30,"Study","Wait for a count","Name the job in progress. Keep uncertain actions unavailable.","A stale value needs its own time. Announce the outcome once.","The refresh treatment is being compared in the shift exercises.","error"],
 empty:[31,"Study","Recover from no results","Describe the filter that made the list empty. Offer a reversible way out.","Retain the search until the user changes it.","Compare suggested alternatives and removing a condition in this edition.","filter"],
 error:[30,"Study","Recover a lost reply","Separate a missing reply from a rejected request.","Check the original request before retrying. Keep the input intact.","Use a specific recovery action next to the affected record.","loading"],
 toast:[30,"Move","Report an action","Use A1 for a durable receipt beside the action, with a local undo.","Keep a transient toast away from decisions that need a response.","Move important outcomes out of the global corner.","status-badge"],
 card:[23,"Base","Group related facts","Use the border for a real grouping. Give the group a useful title.","Avoid repeating decorative containers around every paragraph.","Retain the card for distinct records. Use a line for consecutive prose.","layout"],
 stat:[22,"Base","Show a quantity","Place a unit and source directly beside the figure.","Use the same time window for a comparison.","Use proportional display type for emphasis and tabular digits for alignment.","table"],
 table:[31,"Use","Work through records","B2 pairs capacity marks with a number. O2 opens a side sheet or a bottom sheet.","Use Select before showing checkboxes. A2 lists exact rows before confirmation.","Use the marks for bounded counts. Leave prices and IDs as aligned text.","filter"],
 "project-meta":[27,"Use","Label a case","Keep number, field and work type readable without suggesting a filter.","Keep each tag meaningful even when the cover is missing.","New after the original inventory. Use for passive project labels.","article-list"],
 hero:[26,"Base","Introduce the studio","Lead with a rendered sea, a clear name and one line describing the work.","Keep the central conversation optional. Preserve scrolling on touch devices.","The old masthead remains available for quiet interior pages.","waterline"],
 waterline:[26,"Move","Cross the surface","Use the existing wave to cross into the deeper reading area.","Preserve a quiet route with reduced motion.","Keep this earlier masthead as a reference. Use the continuous surface in homepage work.","hero"],
 "section-opener":[22,"Use","Name a section","Begin with an index and a short left-aligned title.","Break at a natural phrase. Use one coloured word at most.","Leave the decorative short bar off numbered headings.","kicker"],
 services:[30,"Use","Show what the team can do","Offer capability names alongside three layers of the ocean plate.","Keep the words understandable without the illustration.","Use the interactive plate for the service section.","figure"],
 steps:[30,"Base","Describe a shared process","Put both voices next to the decision they share.","Hold the current step in place while the reader compares the two sides.","Keep a numbered list for strictly sequential work.","story-switch"],
 "case-list":[27,"Use","Present a project","Lead with the detail a person actually has to read or operate.","Use public facts. Mark any illustrated interface clearly.","Place a small operation before a short project explanation.","project-meta"],
 team:[28,"Study","Introduce a person","Use an approved portrait or the original-ink species drawing.","Confirm species with the individual. Keep names readable without the drawing.","The default ink is settled. Individual illustrations are provisional.","figure"],
 cta:[29,"Use","Invite contact","Give a clear next step, with the split-stroke action.","Explain who responds. Do not promise a time or price.","Save the signed confirmation for an explicit change.","button"],
 contact:[26,"Base","Start a conversation","Let visitors describe one thing in everyday language. Offer a person early.","Keep sensitive material out of the public conversation.","Use a written contact route alongside the chat invitation.","form"],
 folio:[23,"Base","Present a proof","Put a specimen close to the decision it supports.","Keep trial data out of the response. Include an independent reading view.","Keep editorial navigation outside the specimen.","layout"],
 plate:[24,"Use","Draw an explanatory plate","Let the subject choose the crop. Keep gaps, meeting faces and split strokes.","Use copper to identify the relevant detail. Reserve the original ink for portraits.","Keep the static caption when interaction adds nothing.","figure"]
};
export const catalogue=sections.flatMap(([task,names])=>names.split(" ").map(name=>{
 const item=inventory.find(i=>i.name===name);
 if(!item||!rows[name]||!markup[name])throw Error(name);
 const [number,status,verb,rule,avoid,change,related]=rows[name];
 const dr="DR-"+String(number).padStart(3,"0");
 const doc=number===31?"DR-031-reading-and-registers.md":decisions.find(file=>file.startsWith(dr+"-"));
 const oldIndex=library.findIndex(v=>v.name===name);
 const path=item.group+"/"+name+"/"+name;
 const target=["topbar","drawer"].includes(name)?"components/chapter-nav/chapter-nav":path;
 const oldPath=oldIndex<0?"":"proposals/cis/key-visual-03/existing/"+name+".jpg";
 const old=oldPath?data("image/jpeg",readFileSync(new URL(oldPath,repo))):"";
 const base=markup[name];
 const snippet='<div lang="en" class="ww-fieldwork ww-controls ww-book ww-leaf">\n'+base+'\n</div>';
 if(!existsSync(new URL(target+".html",repo)))throw Error(target);
 return {name,title:item.en,zh:item.zh,task,dr,doc,status,verb,rule,avoid,change,related,oldIndex,old,oldPath,path:target+".html",original:path+".html",snippet};
}));
if(catalogue.length!==inventory.length||new Set(catalogue.map(i=>i.name)).size!==44||catalogue.filter(i=>i.old).length!==41)throw Error("Check the component inventory");
