import {logo,key,each,icon,cap,rule,tabs,variants} from "./ui.mjs";
import {swimmers,anatomy} from "./pool.mjs";
import {object} from "./objects.mjs";

const pages=[
 ["The last place in class","At four o’clock, a coach made a promise to a swimmer. At six, the booking page still showed one place. Both people at the desk knew to call before taking it.","The booking page can count. Someone at the desk knows when to make an exception.",0],
 ["The check before yes","A held place looks empty in the timetable. On the phone, it sounds like a promise. At the desk, it means a call to the coach.","A count tells us how many places are left. A note tells us who can release one.",1],
 ["One change to try","For one class, show the hold beside the remaining place. Let the person at the desk decide when to release it. At the end of the shift, ask which calls still had to be made.","The most useful test fits into a single shift.",2]
];
const index=`<div class="ww-index" id="notes-index">
 <span class="ww-layers" aria-hidden="true"><i class="is-current"></i><i></i><i></i></span>
 <span class="ww-index__count" id="notes-number">01 / 03</span>
 </div>`;
const note=`<div class="ww-fw__stack">
 <nav aria-label="Field notes" class="ww-fw__mast">
  <span class="ww-logo-slot ww-logo-slot--sm">${logo(true)}</span>
  <div class="ww-fw__flow ww-fw__desktop">
    ${key("Work",'data-jump="evidence"',"plain")}
    ${key("People",'data-jump="team"',"plain")}
    ${key("Notes",'data-notes-list',"link")}
  </div>
  <div class="ww-fw__axis">${key("Menu "+icon("expand"),'data-open-index',"nav")}</div>
 </nav>
 <div class="ww-fw__axis">${cap("No. 07","A fictional field note")}${index}</div>
 <div class="ww-fw__reading">
  <nav class="ww-fw__index-list" aria-label="Contents">
   <p class="ww-fw__cap">Contents</p>
   ${each(pages,([s],i)=>key(`<span>0${i+1}</span> ${s}`,`data-change="note" data-value="${i}" aria-pressed="${!i}"`,"page"))}
  </nav>
  <div id="note-pages" aria-live="polite">
   ${variants("note",pages.map(([title,body,summary,i])=>[String(i),`<article class="ww-fw__stack">
    <h3 class="ww-fw__title">${title}</h3>
    <p class="ww-fw__prose"><i>${summary}</i></p>
    <p class="ww-fw__prose">${body}</p>
    ${i===0?`<div class="ww-fw__pull"><p>“I always check with the coach before I give that place away.”</p>
     <p class="ww-fw__aside">Front desk · Fictional example</p></div>`:i===1?`<figure class="ww-fw__stack ww-fw__stack--tight">${anatomy()}<figcaption class="ww-fw__aside">Fig. 02 · The hold is recorded at the desk, on the second layer.</figcaption></figure>`:
     `<div class="ww-fw__code"><span class="ww-fw__cap">Example · Booking rule</span><pre><code>if (place.onHold) {
  askTheDesk();
}</code></pre>
     ${key(icon("copy")+" Copy rule",'id="copy-rule"',"link")}<p id="code-status" class="ww-fw__aside" role="status"></p></div>`}
    <div class="ww-fw__flow">${key((i===2?"Back to the start":"Next passage")+" "+icon(),`data-page-note="${(i+1)%3}"`,"link")}</div>
   </article>`]))}
  </div>
 </div>
 <div id="related" class="ww-fw__stack" tabindex="-1">
 ${rule}${cap("01–03","In this notebook")}
  ${each(pages,([title,,,i])=>key(`<span class="ww-fw__cap">0${i+1}</span><span class="ww-fw__sub">${title}</span>${icon()}`,`data-page-note="${i}"`,"page"))}
 </div>
 <footer class="ww-fw__mast">
  <span class="ww-logo-slot ww-logo-slot--sm">${logo(true)}</span>
  ${key("Start with a conversation "+icon(),'data-talk',"link")}
 </footer>
</div>`;
export const drawer=`<dialog id="notes-menu" class="ww-fw__menu" aria-labelledby="notes-heading" lang="en">
 <div class="ww-fw__axis"><h2 id="notes-heading" class="ww-fw__name">Field notes</h2>${key(icon("close"),'data-close-index aria-label="Close menu"',"icon")}</div>
 ${each(pages,([title,,,i])=>key(`<span class="ww-fw__cap">0${i+1}</span>${title}`,`data-page-note="${i}"`,"page"))}
 ${key("See related projects "+icon(),'data-jump="evidence"',"page")}
 ${key("Talk to the guide "+icon(),'data-talk',"page")}
 </dialog>`;
const records=[
 ["16:30","Lane 2","Ready","Checked with the coach."],
 ["18:00","Lane 1","Held","Make-up class. Ask the coach before releasing this place."],
 ["18:00","Lane 3","Held","Check the register before confirming."],
 ["19:30","Lane 4","Ready","The desk confirmed this place."],
 ["20:00","Lane 2","Ready","The booking is confirmed."]
];
const desk=`<section class="ww-fw__work ww-fw__stack">
 <div class="ww-fw__axis">${cap("No. 07","Friday · Example register")}<span id="dataset-note" class="ww-fw__aside">5 sample records</span></div>
 <div class="ww-fw__axis">
  <h3 class="ww-fw__title">Class register</h3>
  <div class="ww-fw__stat"><span id="count-held">2</span> places on hold</div>
 </div>
 <p class="ww-fw__aside">Source · The five fictional bookings below.</p>${rule}
 <div class="ww-fw__axis">
  ${tabs("filter",[["all","All"],["Held","Held"],["Ready","Ready"],["Waiting","Waiting"]],"Show by status")}
  <span class="ww-fw__aside" aria-live="polite" id="found"></span>
 </div>
 <div id="register">
  <table class="ww-fw__table">
   <caption>Friday class times and current decisions</caption>
   <thead><tr><th scope="col">Time</th><th scope="col">Place</th><th scope="col">Status</th><th scope="col">Note</th></tr></thead>
   <tbody>${each(records,([t,l,s,desc],i)=>`<tr data-record="${s}"><th scope="row">${t}</th><td>${l}</td>
    <td><span class="ww-fw__badge" data-value="${s}">${s==="Ready"?icon("confirm"):icon("archive")}${s}</span></td>
    <td>${key("View",`data-peek="${i}" aria-label="Read the ${t} ${l} note" aria-expanded="false"`,"link")}</td></tr>
    <tr data-line-note="${i}" hidden><td colspan="4">${desc}</td></tr>`)}</tbody>
  </table>
 </div>
 <div class="ww-fw__stack ww-fw__well" id="no-records" hidden>
  <h4 class="ww-fw__sub">No bookings are waiting</h4>
  <p>Two places are being held. The other three are ready.</p>
  <div>${key("View all bookings",'id="all-bookings"',"link")}</div>
 </div>
 <div class="ww-fw__stack ww-fw__well" id="desk-busy" role="status" hidden>
  <p>Checking the five sample entries…</p>
 </div>
 <div class="ww-fw__stack ww-fw__well" id="desk-failed" hidden>
  <p role="alert">The register couldn’t refresh. Your previous view is still here.</p>
  <div>${key("Try again",'id="retry"',"button")}</div>
 </div>
 <div class="ww-fw__well">
  <p>Only the coach can release a held place. Open its note to see what to check.</p>
 </div>
 <div class="ww-fw__flow">${key("Refresh example",'data-run="ok"',"link")}${key("Simulate a failed refresh",'data-run="fail"',"link")}</div>
 <p id="desk-feedback" class="ww-fw__ready" role="status"></p>
</section>`;
export const bench=`<section class="ww-fw__leaf" id="bench" aria-labelledby="bench-heading">
 <div class="ww-fw__frame ww-fw__chapter">
 <div class="ww-fw__axis"><h2 id="bench-heading" class="ww-fw__index">07　共用元件試排</h2>${tabs("day",[["article","閱讀與轉介"],["desk","工作工具"]],"試看兩種密度")}</div>
 ${rule}
 <p class="ww-fw__aside" id="day-info">選看一則可以轉寄的工作筆記。翻到第二段看圖說，第三段能複製範例。內容皆為虛構。</p>
 <div lang="en" class="ww-fw__body">${variants("day",[["article",note],["desk",desk]])}</div>
 <div class="ww-fw__axis ww-fw__footline"><p class="ww-fw__aside">早期試排，僅使用檔案內的資料。</p>${key('回覆這一組 '+icon(),'data-review="bench"',"link")}</div>
 </div>
</section>`;
