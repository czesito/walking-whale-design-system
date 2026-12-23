import {icon,each,pad,eyebrow,pocket,quiet,direction,confirm} from "./common.mjs";
export const sessions=[
 ["loading","Refresh","Waiting for a reply","The desk is checking the schedule. The printed copy is a little older."],
 ["empty","No results","No class matches","A caller asks for front crawl at 17:00 in the South pool."],
 ["lost","Interrupted","Did the hold go through?","A signal drops after the desk asks for one place. The swimmer is still waiting."],
 ["race","Last place","Two people, one place","A colleague booked the last place while you were reading the class details."],
 ["partial","Partial update","Two of three checked","One class changed between review and confirmation. The other two are checked."],
 ["handover","Handover","Leave a useful note","The next person needs to see what is settled and what still needs a decision."]
];
const action=(name,k,check=false)=>check?confirm(name,`data-step="${k}"`):direction(name,`data-step="${k}"`);
const describe=(a,b)=>`<div class="ww-receipt12__row"><b>${a}</b><span>${b}</span></div>`;
const balance=(free=1)=>`<div class="ww-gauge12" aria-label="${free} of 24 available"><div aria-hidden="true">${Array.from({length:24},(_,i)=>`<i data-place="${i<22-free?"used":i<24-free?"held":"left"}"></i>`).join("")}</div><b>${free===0?"Full":free+" left"}</b></div>`;
const rail=`<div class="ww-shift12__nav" role="group" aria-label="Choose an exercise">
 ${each(sessions,([k,s],i)=>`<button type="button" data-scene="${k}" aria-pressed="${i===0}"><b>${pad(i)}</b>${s}</button>`)}
</div>`;
const body={
 loading:`<div data-before>
  <p class="ww-state12__status" role="status"><span class="ww-sounding12" aria-hidden="true"><b></b><b></b><b></b><b></b><b></b></span>Checking the schedule…</p>
  <div data-display="l1">
   <p class="ww-sidenote12">Last check · 16:42. Holds are paused until the new count arrives.</p>
   ${describe("17:00 · A13","Front crawl") }${balance(2)}
   ${describe("17:30 · B14","Open practice") }${balance(3)}
  </div>
  <div data-display="l2"><p class="ww-sidenote12">Waiting for current counts. Holds are paused.</p>
   ${describe("17:00 · A13","Front crawl") }<div class="ww-unfilled12">Awaiting count</div>
   ${describe("17:30 · B14","Open practice") }<div class="ww-unfilled12">Awaiting count</div>
  </div>
  ${action("Show the reply","refresh")}
 </div>
 <div data-after hidden><p class="ww-reply" data-done>Checked at 16:45. One fewer place at 17:00.</p>${describe("17:00 · A13","Front crawl")}${balance()}
 ${describe("17:30 · B14","Open practice")}${balance(3)}${action("See the 17:00 class","calendar")}</div>`,
 empty:`<div data-before>
   <div class="ww-state12__query">17:00　 /　 Front crawl　 /　 South</div>
   <div data-display="e1">
    <h3>Keep the time</h3><p>There is one place in the North pool. The filter still says South.</p>
    ${action("Show the North pool","north")}
   </div>
   <div data-display="e2">
    <h3>Which detail can change?</h3>
    <p>Remove one condition to broaden this search.</p>
    <div class="ww-state12__actions">${action("Remove pool","north")}${action("Remove time","later")}</div>
   </div>
  </div>
  <div data-after hidden><p id="near-title" class="ww-reply"></p><div id="near-list"></div>
   ${action("Return to the search","retry")}
  </div>`,
 lost:`<div data-before>
   <div class="ww-state12__query">A13　 /　 17:00　 /　 One place</div>
   <div data-display="z1"><h3>Hold unconfirmed</h3><p>We lost the reply. Check the existing request before making another.</p>
    ${describe("Request","H-017")}${action("Check this request","verify")}</div>
   <div data-display="z2">
    <div class="ww-steps12">${describe("16:45","H-017 sent")}${describe("16:46","Reply interrupted")}${describe("Next","Check H-017")}</div>
    ${action("Check the last entry","verify")}
   </div>
   <details class="ww-step12"><summary>Try a different reply</summary><p>In this version the first request never reached the desk.</p>${action("Check a missing request","absent")}</details>
  </div>
  <div data-after hidden><p class="ww-reply" id="verified-text"></p>
   <div id="verification"></div>${action("Confirm one hold","renew",true)}
  </div>`,
 race:`<div data-before>
    <p class="ww-state12__status">A13 · 17:00　 /　 No hold made</p>
    <div data-display="x1" class="ww-balance12">
     <div><p>When opened</p>${balance(1)}<small>21 booked · 2 held</small></div>
     <div><p>Now</p>${balance(0)}<small>22 booked · 2 held</small></div>
    </div>
    <div data-display="x2" class="ww-steps12">
     ${describe("16:44","One place left when you opened the class.")}
     ${describe("16:45","A colleague booked it.")}
     ${describe("16:46","Your request stopped.")}
    </div>
    <p>Open practice at 17:30 has three places at the South pool. The class and pool are different.</p>
    ${action("Compare 17:30","compare")}</div>
   <div data-after hidden>${describe("17:00 · North","Front crawl · Full")}${describe("17:30 · South","Open practice · 3 left")}
    <p id="race-note">Ask whether the change works for the swimmer. Nothing has been reserved.</p>${action("Add to handover","refer")}
   </div>`,
 partial:`<div data-before>
    <div data-display="p1">
     ${describe("13:00 · B08","Checked")}${describe("17:00 · A13","New count · Check again")}${describe("18:00 · A15","Checked")}
    </div>
    <div data-display="p2"><h3>1 to review</h3>${describe("17:00 · A13","New count")}<details class="ww-step12"><summary>2 already checked</summary>
     ${describe("13:00 · B08","Checked")}${describe("18:00 · A15","Checked")}</details>
    </div>
    ${action("Review one change","review")}
   </div>
   <div data-after hidden><div id="one-change">${describe("A13 · 17:00","Front crawl")}${balance(1)}
    <p>Two places were open at first check. One is open now. Only this row will be marked.</p></div>
   ${action("Mark A13 checked","finish",true)}<p id="partial-status" class="ww-reply" role="status"></p>
   ${quiet(icon("undo")+" Undo last check",'data-step="undo" hidden')}</div>`,
 handover:`<div class="ww-state12__handoff"><p id="shift-memo"></p>${pocket("Copy shift note","shift")}
   <p class="ww-sidenote12">Independent exercises. The note includes only the trials you opened. No personal information is included.</p>
  </div>`
};
export const shift=`<section class="ww-shift12" id="shift">
 <div class="ww-preamble12"><div>${eyebrow("02","Desk exercises")}
  <h1 tabindex="-1">Between <em>shifts</em></h1>
  <p>Explore six moments at the desk. Each starts with a separate copy of the schedule.</p>
  </div>
  <div class="ww-sidenote12"><p>Practice only · The examples wait for you to move them forward. Your class list stays intact.</p>${quiet(icon("back")+" Class desk",'data-page="desk"')}</div>
 </div>
 <div class="ww-shift12__layout">${rail}<div>
 ${each(sessions,([k,s,name,about],i)=>`<section class="ww-state12" data-situation="${k}">
  <div class="ww-legend12"><span>${pad(i)}　 /　 ${s}</span>${k==="handover"?"":quiet(icon("redo")+" Start again",'data-step="retry"')}</div>
  <h2 tabindex="-1">${name}</h2><p>${about}</p>
  <div class="ww-receipt12">${body[k]}</div>
 </section>`)}
 <p class="ww-fw__visually" id="shift-announcement" role="status"></p>
 <div class="ww-shift12__end">${direction("Next example",'id="next-exercise"')}${quiet("View handover",'id="see-handover"')}</div>
 </div></div>
</section>`;
