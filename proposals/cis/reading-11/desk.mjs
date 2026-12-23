import {classes,available,offered} from "./sessions.mjs";
import {guidance} from "./art.mjs";
import {each,icon} from "../home-06/lib.mjs";
import {confirm} from "../plates-10/control.mjs";

const field=(id,name,inside,hint="")=>`<div class="ww-entry${id==="hold-qty"?" ww-entry--step":""}"><label for="${id}">${name}</label>
 <div class="ww-writing">${inside}</div>${hint?`<span class="ww-entry__help" id="${id}-tip" aria-live="polite">${hint}</span>`:""}</div>`;
const quiet=(text,attrs)=>`<button type="button" class="ww-quiet" ${attrs}>${text}</button>`;
const filterNames=[["all","All"],["open","Available"],["last","One left"],["full","Full"],["held","On hold"],["checked","Checked"]];
const courseNames=Array.from(new Set(classes.map(r=>r.title))).sort();
const filters=`<div class="ww-find">
 <div class="ww-find__top">
  ${field("lookup","Find a class",`<span aria-hidden="true">${icon("search")}</span>
   <input id="lookup" type="search" placeholder="Time, class or ID" autocomplete="off" aria-controls="sheet-entries">
   <button type="button" id="erase" aria-label="Clear search" hidden>${icon("close")}</button>`)}
  <button type="button" id="filter-open" aria-controls="filter-choices" aria-expanded="false">${icon("filter")}<span>Filters</span></button>
 </div>
 <div class="ww-find__choices" id="filter-choices">
  ${field("course","Class type",`<select id="course"><option value="">All classes</option>${each(courseNames,k=>`<option>${k}</option>`)}</select>`)}
  <fieldset class="ww-choices"><legend>Pool</legend>
   ${each(["Both","North","South"],(s,i)=>`<label><input name="pool-name" type="radio" value="${i?s:""}"${i?"":" checked"}><span>${s}</span></label>`)}
  </fieldset>
  </div>
 <div class="ww-find__filters" role="group" aria-label="Show classes">
   ${each(filterNames,([v,l],i)=>`<button type="button" data-only="${v}" aria-pressed="${!i}"><span>${l}</span><b></b></button>`)}
  </div>
 <div class="ww-find__active">
  <p role="status" id="shown-count" aria-atomic="true">18 classes</p>
  ${quiet("Clear filters",'id="clear-search" hidden')}
 </div>
</div>`;
const batch=`<div class="ww-batch">
 <div class="ww-batch__head">
  <button type="button" class="ww-quiet" id="select-list">${icon("list")} <span>Select</span></button>
  <label class="ww-batch__all"><input type="checkbox" id="select-found"><span>All results</span></label>
  <div class="ww-sort">
   <label for="sort-by">Sort</label>
   <select id="sort-by" aria-label="Sort classes">
    ${each([["time","Time"],["left","Places left"],["booked","Bookings"],["held","Holds"],["title","Name"]],([key,name])=>`<option value="${key}">${name}</option>`)}
   </select>
   <button type="button" id="flip" aria-label="Sort descending">${icon("sort")}</button>
  </div>
 </div>
 </div>
 <div class="ww-batch__work" id="batch-tools" hidden>
  <p id="chosen-count" aria-live="polite"></p>
  <div id="check-list" hidden><p>Check the times before marking this list.</p><ol></ol></div>
  <div class="ww-batch__actions">
   ${quiet("Review selection "+icon(),'id="examine"')}
   ${confirm("Mark checked",'id="mark-rows"')}
   ${quiet("Clear selection",'id="drop-rows"')}
  </div>
 </div>
 <div class="ww-batch__result" id="batch-result" hidden>
  <p role="status" aria-atomic="true" tabindex="-1" id="receipt"></p>
  ${quiet(icon("undo")+" Undo",'id="undo-check" hidden')}
 </div>`;
const heads=[["time","Time"],["title","Class"],["booked","Booked"],["held","Held"],["left","Left"]];
const list=`<div class="ww-register__frame">
 <table class="ww-register__list">
  <caption class="ww-fw__visually">Sample lessons and places left. Select a title to see details.</caption>
  <thead><tr>
   <th class="ww-register__check" scope="col"><span class="ww-fw__visually">Choose</span></th>
   ${each(heads,([k,s])=>`<th scope="col" data-heading="${k}"><button type="button">${s}<span aria-hidden="true"></span></button></th>`)}
   <th scope="col"><span class="ww-fw__visually">Details</span></th>
  </tr></thead>
  <tbody id="sheet-entries">
  ${each(classes,r=>`<tr data-id="${r.id}">
   <td class="ww-register__check"><label><input type="checkbox" data-include value="${r.id}" aria-label="Choose ${r.time} ${r.title}"></label></td>
   <td class="ww-register__time"><span>${r.time}</span><small>${r.id}</small></td>
   <th scope="row">
    <button type="button" data-row-open aria-expanded="false" aria-controls="class-card">
     <span>${r.title}</span>
     <small>${r.pool} pool<span data-mobile-total>${r.booked} booked · ${r.held} held</span></small>
     <small data-stamp hidden>${icon("confirm")} Checked</small>
    </button>
    <span class="ww-register__dots" aria-hidden="true"></span>
   </th>
   <td data-total>${r.booked}</td><td data-holds>${r.held}</td>
   <td class="ww-register__left"><span data-label>${offered(r)}</span><span data-left>${available(r)}</span></td>
   <td class="ww-register__end" aria-hidden="true">${icon()}</td>
  </tr>`)}
  </tbody>
 </table>
</div>
<div id="empty-list" class="ww-register__none" hidden>
 <h2>No matching classes</h2><p>Try a different time, or show the full schedule.</p>
 ${quiet("Show all classes "+icon(),'id="restore-list"')}
</div>`;
const detail=`<section class="ww-arrival" id="class-card" aria-labelledby="arrival-name" hidden>
 <header>
  <div><p class="ww-folio-no" id="arrival-id"></p><h2 id="arrival-name" tabindex="-1"></h2></div>
  <button type="button" id="close-class" aria-label="Close class">${icon("close")}</button>
 </header>
 <p class="ww-arrival__status"><strong id="open-count"></strong> <span>places left</span></p>
 <div class="ww-arrival__map" aria-hidden="true" id="map"></div>
 <dl>
  <div><dt>Limit</dt><dd id="capacity"></dd></div>
  <div><dt>Booked</dt><dd id="booked"></dd></div>
  <div><dt>Held</dt><dd id="held"></dd></div>
 </dl>
 <div data-hold-editor>
  ${field("hold-qty","Places to hold",`<button type="button" id="subtract" data-ww-step-by="-1" aria-label="One fewer">${icon("remove")}</button>
   <input type="text" id="hold-qty" data-ww-quantity data-ww-min="1" data-ww-max="1" inputmode="numeric" value="1" aria-describedby="hold-qty-tip" autocomplete="off">
   <button type="button" id="add" data-ww-step-by="1" aria-label="One more">${icon("add")}</button>`,"Check the count before holding a place.")}
  ${confirm("Hold one place",'id="set-hold"')}
 </div>
 <div id="no-space" hidden><p>This class is full. Check another time.</p></div>
 <div class="ww-arrival__feedback">
  <p role="status" class="ww-reply" id="held-report" aria-atomic="true" tabindex="-1"></p>
  ${quiet(icon("undo")+" Undo hold",'id="undo-hold" hidden')}
 </div>
 <p id="outside-filter" hidden>This class no longer matches the filter. It will leave the list when you close it.</p>
 ${quiet("Return to the case",'id="return-case" hidden')}
</section>`;
export const desk=`<section id="desk" class="ww-register" aria-labelledby="desk-title" data-list="b1" data-filters="z1" data-inspect="o1" data-select="m1" data-batch="a2">
 <div class="ww-register__opening">
  <div><p class="ww-ink-label"><span>03</span> Sample day</p>
   <h1 id="desk-title" tabindex="-1">Class <em>desk</em></h1>
   <small>Practice schedule · Reload to reset.</small>
  </div>
  <div class="ww-register__sum"><div><b id="remaining"></b> open places</div><div><b id="one-left"></b> classes with one left</div></div>
 </div>
 <div class="ww-register__guide">
  <div class="ww-fold">
   <details id="count-guide"><summary><b>01</b><span>How do we count a place?</span></summary>
    <div>
     <p>This example uses the original 17:00 class. Slide the layers together, then select a number. Changes in the live exercise leave this diagram intact.</p>
     ${guidance()}
    </div>
   </details>
  </div>
 </div>
 <div class="ww-register__work">
  ${filters}
  ${batch}
  ${list}
 </div>
 <div id="card-anchor">${detail}</div>
 <dialog id="desk-layer" class="ww-panel" aria-label="Class details"></dialog>
 <footer class="ww-register__foot">
  <p>All times are local to the example.</p>
  ${quiet("Reset sample day",'id="reset-desk"')}
  <div id="clear-confirm" hidden>
   <p>Remove all practice holds and checks?</p>
   ${confirm("Reset sample",'id="clear-day"')} ${quiet("Cancel",'id="keep-day"')}
  </div>
 </footer>
</section>`;
