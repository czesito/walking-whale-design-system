import {confirm} from "./control.mjs";
import {each,icon,pad} from "../home-06/lib.mjs";
import {run,curve,line,ellipse,fill,wrap,cos,sin} from "../first-meeting-04/engrave.mjs";
import {crop} from "./print.mjs";
const stocks=[["Cotton","Soft, fine grain"],["Laid","Parallel ridges"],["Vellum","Smooth finish"]];
const cuts=[["Full sheet","0 -64 960 528"],["Eye detail","158 159 270 149"],["Fin detail","349 233 256 141"],["Tail detail","620 24 285 157"]];
const samples=[
 fill(run(362,i=>ellipse((31*i+12*cos(i*3.6))%144,(35*i+7*sin(i))%91,.54+.32*sin(i),.54)),"ink",.74),
 run(15,i=>line("M0 "+(i*6)+"h144",.72,"mid",.77))+line("M29 0V91M116 0V91",1.34,"ink",.6),
 run(12,i=>line(curve(20,t=>[144*t,i*4+29-t*12+3*sin(t*6+i*.2)]),.67,"mid",.46))
];
function stock(i){
 return wrap(samples[i]+line("M0 0H144V92H0Z",1.2,"mid"),stocks[i][1],"0 0 144 92",' aria-hidden="true"');
}
const field=(id,label,input,hint="")=>`<div class="ww-entry">
 <label for="${id}">${label}</label>
 <div class="ww-writing">${input}</div>
 ${hint?`<span class="ww-entry__help" id="${id}-hint" aria-live="polite">${hint}</span>`:""}
</div>`;
export const desk=`<div class="ww-desk" id="desk" lang="en" data-search="r1" data-paper="p1" data-amount="q2" data-response="a1" hidden>
 <div class="ww-desk__index" data-part="search">
  ${field("find-proof","Find a proof",`<span class="ww-desk__prefix" aria-hidden="true">${icon("search")}</span>
   <input type="search" id="find-proof" autocomplete="off" spellcheck="false" aria-controls="found" placeholder="Try fin or 03">
   <button type="button" id="clear-proof" aria-label="Clear search" hidden>${icon("close")}</button>`)}
  <div class="ww-desk__indexline">
   <p id="matches" role="status" aria-atomic="true"></p>
   <button type="button" class="ww-quiet" id="all-proofs" hidden>Show all</button>
  </div>
  <div id="found" role="group" aria-label="Proofs">
   ${each(cuts,([name,box],i)=>`<button type="button" class="ww-desk__result" data-file="${i}" aria-pressed="${!i}">
     <span class="ww-desk__folio">${pad(i)}</span><span class="ww-desk__crop">${crop(box,i)}</span>
     <span class="ww-desk__label">${name}</span><span class="ww-desk__pick">${icon("confirm")}</span>
   </button>`)}
  </div>
  <div class="ww-desk__empty" id="empty-found" hidden><p>Try a title or number, such as “eye” or “02”.</p></div>
 </div>
 <div class="ww-desk__edit">
  <header><span class="ww-desk__folio">Proof 01</span><h3>Full sheet</h3></header>
  <fieldset class="ww-desk__fields">
   <legend class="ww-fw__visually">Proof settings</legend>
   <div data-part="paper">
    <fieldset id="stocks"><legend>Paper</legend>
     <div>${each(stocks,([name,note],i)=>`<label><input type="radio" name="paper-kind" value="${i}"${i?"":" checked"}>
      <span class="ww-desk__paper">${stock(i)}</span><span>${name}<small>${note}</small></span></label>`)}
     </div>
    </fieldset>
    <div id="stock-select" hidden>${field("paper-kind","Paper",`<select id="paper-kind">${each(stocks,([name,note],i)=>`<option value="${i}">${name} · ${note}</option>`)}</select>`)}</div>
   </div>
   <div data-part="amount">
    ${field("copies","Copies",`<button type="button" id="less" aria-label="One fewer copy">${icon("remove")}</button>
     <input type="text" inputmode="numeric" id="copies" aria-describedby="copies-hint" autocomplete="off" value="24">
     <button type="button" id="more" aria-label="One more copy">${icon("add")}</button>`,"Enter a whole number from 1 to 50.")}
    <label class="ww-desk__check"><input id="crosses" type="checkbox" checked><span>Include registration marks</span></label>
   </div>
   <div data-part="memo">${field("instructions","Printer’s note (optional)",'<textarea id="instructions" rows="2" maxlength="200" autocomplete="off" placeholder="Check the white edge."></textarea>')}</div>
   <label class="ww-desk__check" data-part="fail"><input id="interrupt" type="checkbox"><span>Simulate one failed save</span></label>
  </fieldset>
  <div class="ww-desk__finish" data-part="response">
   <div class="ww-desk__submit">
    ${confirm("Save proof",'id="save-proof"')}
    <button type="button" id="undo" class="ww-quiet" hidden>${icon("undo")} Undo</button>
   </div>
   <div class="ww-desk__receipt">
    <span aria-hidden="true">${icon("confirm")}${icon("close")}</span>
    <div role="status" aria-atomic="true"><strong id="phase">Ready</strong><p id="message">Saved copies stay on this page until you reload it.</p></div>
   </div>
  </div>
 </div>
</div>`;
