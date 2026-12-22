import {each,icon,brand} from "../home-06/lib.mjs";
import {recorder,trace} from "./recorder.mjs";
import {direction,confirm,dispatch} from "./control.mjs";
import {wrap,line,run,curve,cos,sin} from "../first-meeting-04/engrave.mjs";
export const initial="East Pier, 1972";
export const alternative="East Pier and the blue shed";
export const excerpts=[
 ["01:27","I asked the driver for East Pier. He laughed. “You mean the blue shed?”","The depot kept a ","station card"," for this stop."],
 ["05:42","They painted it white the summer I turned twelve. We still called it the blue shed.","The old name survived in ","a note in the margin","."],
 ["09:18","When my son moved away, he wrote “Blue Shed” on the envelope. The letter found me.","Both names appear in ","the station index","."]
];
const quiet=(s,attrs)=>`<button type="button" class="ww-quiet" ${attrs}>${s}</button>`;
const tab=(n,title)=>`<p class="ww-tape__eyebrow"><span>${n}</span>${title}</p>`;
const bank=`<div class="ww-tape__machine">
 <div class="ww-tape__plate">${recorder}</div>
 <div class="ww-tape__record">
  <div aria-hidden="true">${trace()}</div>
  <label class="ww-fw__visually" for="playhead">Slide to a passage in the transcript</label>
  <input type="range" id="playhead" min="0" max="200" value="0" step="1" aria-valuetext="Passage 1 at 01:27">
 </div>
 <div class="ww-tape__positions" role="group" aria-label="Choose a time in the transcript">
  ${each(excerpts,([time],i)=>`<button type="button" data-cue="${i}" aria-pressed="${i===0}">${time}</button>`)}
 </div>
 <p class="ww-tape__caption">Fictional transcript · Drag the marker or choose a time</p>
</div>`;
const card=`<aside class="ww-cardfile" id="station-card" tabindex="-1" aria-label="Station card 07">
 <div class="ww-tape__axis">${tab("07","Station card")}<span aria-hidden="true">${icon("archive")}</span></div>
 <h3>East Pier</h3>
 <dl>
  <div><dt>Route</dt><dd>Line 4, last stop</dd></div>
  <div><dt>Local name</dt><dd>The blue shed</dd></div>
  <div><dt>In the margin</dt><dd>Repainted in 1961</dd></div>
 </dl>
 <a href="#transcript" id="go-back" class="ww-quiet">${icon("back")} Back to the passage</a>
</aside>`;
const passage=`<div class="ww-tape__reader" id="transcript" tabindex="-1">
 <div class="ww-tape__running">
  <span id="segment-id">Passage 01 / 03</span>
  <span>M. Bell</span>
 </div>
 <div aria-live="polite" aria-atomic="true" class="ww-tape__speeches">
  ${each(excerpts,([time,quote,before,link,after],i)=>`<div data-excerpt="${i}">
   <p class="ww-tape__quote">${quote}</p>
   <p class="ww-tape__foot">${before}<a class="ww-reference" href="#station-card" data-citation="${i}">${link}<sup aria-hidden="true">07</sup></a>${after}</p>
  </div>`)}
 </div>
 <div class="ww-tape__turn">
  ${direction("Next passage",'id="read-next"')}
  ${quiet(icon("back"),'id="read-prev" aria-label="Previous passage" disabled')}
 </div>
 ${card}
</div>`;
const editor=`<section class="ww-tape__editor" aria-labelledby="name-heading">
 <div class="ww-tape__prompt">
  ${tab("02","Index entry")}
  <h2 id="name-heading">One stop, <em>two names</em></h2>
  <p>Add the name the driver used so a reader can find this interview under either name.</p>
  <p class="ww-tape__caption">Changes last until you close or reload the page.</p>
 </div>
 <div class="ww-tape__write">
  <div class="ww-tape__entry">
   <label for="index-title">Index title</label>
   <div class="ww-writing">
    <input id="index-title" value="${initial}" type="text" autocomplete="off" required maxlength="80" aria-describedby="entry-help entry-error">
   </div>
  </div>
  <div class="ww-tape__notice">
   <p id="entry-error" role="alert" hidden>${icon("close")}<span>Enter a title, or use the suggestion below.</span></p>
   <p id="entry-help">Use both names. Up to 80 characters.</p>
  </div>
  <div class="ww-tape__alternatives">
    ${quiet("Use suggestion",'id="fill-title"')}
    ${quiet("Clear",'id="clear-title"')}
  </div>
  <div class="ww-tape__submit">
   ${confirm("Save title",'id="save-title"')}
   ${quiet(icon("undo")+" Undo",'id="undo-title" hidden')}
  </div>
  <div class="ww-tape__receipt" id="receipt" role="status" aria-atomic="true">
   <span id="record-label">Current title</span>
   <span id="record-value">${initial}</span>
  </div>
 </div>
</section>`;
export const archive=`<div class="ww-tape" lang="en" data-trial="full">
 <div class="ww-tape__headline">
  ${tab("01","The tape index")}
  <h1 id="tape-name">${initial}</h1>
 </div>
 <div class="ww-tape__folio">
  ${bank}
  ${passage}
 </div>
 ${editor}
</div>`;
const tide=wrap(line(run(45,j=>curve(112,t=>[
  840*t,103+2.75*j+(58-.51*j)*sin(t*6.29-.022*j)+32*cos(t*9+.026*j)
 ])),1.42,"mid"),"A small sweep of water","0 0 840 247");
const compose=(id,caption)=>`<div class="ww-writing${id==="first"?" ww-writing--cover":""}">
 <label class="ww-fw__visually" for="${id}-phrase">${caption}</label>
 <textarea id="${id}-phrase" rows="1" maxlength="600" autocomplete="off" placeholder="${id==="first"?"I lost a recording.":"Write a reply"}"></textarea>
 ${dispatch(`id="${id}-dispatch"`)}
</div>`;
export const contact=`<div class="ww-post" lang="en" hidden>
 <div class="ww-post__sea">
  <div class="ww-logo-slot ww-logo-slot--sm">${brand().replace("ww-logo--stacked","ww-logo--stacked ww-logo--sm")}</div>
  <h2>Bespoke AI systems and software</h2>
  <div id="message-begin">
   ${compose("first","Start a conversation")}
   ${quiet("Try an example",'id="post-sample"')}
  </div>
  ${direction("Return to our chat",'id="resume-post" hidden')}
  <div aria-hidden="true" class="ww-post__tide">${tide}</div>
 </div>
 <div class="ww-post__box" id="post-box" hidden>
  <div class="ww-post__top">
   <canvas id="post-tail" width="180" height="180" aria-hidden="true"></canvas>
   <div><strong>Walking Whale</strong><small>AI guide · Preview</small></div>
   ${quiet(icon("remove"),'id="post-fold" aria-label="Minimize preview"')}
  </div>
  <div class="ww-post__thread" tabindex="0" id="post-log" role="log" aria-label="Local message preview"></div>
  <div class="ww-tape__axis">
   ${quiet("Email our team",'id="post-human" aria-expanded="false" aria-controls="post-address"')}
   <small>Unsent</small>
  </div>
  <p id="post-address" hidden>agiblida@gmail.com</p>
  ${compose("reply","Write a reply")}
 </div>
 <button type="button" class="ww-post__ball" id="post-ball" hidden aria-label="Open preview conversation">
  <canvas width="144" height="144" aria-hidden="true"></canvas>
 </button>
 <div class="ww-tape__axis ww-post__end">
  <small>Local preview · Nothing sent</small>${quiet("Start over",'id="start-post"')}
 </div>
</div>`;
