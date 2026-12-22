import {assemble,system} from "../system-08/common.mjs";
import {brand,icon} from "../home-06/lib.mjs";
import {diagram} from "./plate.mjs";
import {voices} from "./voices.mjs";
import {desk} from "./desk.mjs";
import {direction} from "./control.mjs";
import {script} from "./runtime.mjs";
const body=`<a class="ww-skip-link" href="#main">Skip to main content</a>
<main class="ww-pressroom" id="main" tabindex="-1">
 <header class="ww-pressroom__mast">
  <div class="ww-logo-slot ww-logo-slot--sm">${brand().replace("ww-logo--stacked","ww-logo--stacked ww-logo--sm")}</div>
  <div><span class="ww-fw__cap">Study 10</span><button class="ww-quiet" type="button" id="still" hidden aria-pressed="false">Reduce motion</button></div>
 </header>
 <article>
  <header class="ww-pressroom__title">
    <p class="ww-fw__cap"><span>01</span> The print room</p>
    <h1>Two inks, <span>one whale.</span></h1>
    <p>A printer spots a sliver of white along a whale’s fin. Can the team find out why before they print the whole edition?</p>
    <small>Fictional case study · All changes stay on this page.</small>
  </header>
  <noscript><p>This is the print view. Open this file in a browser with JavaScript to move the two inks.</p></noscript>
  <div class="ww-pressroom__proof">
   ${diagram}
   <div class="ww-pressroom__return" hidden id="return-line">
    <button type="button" class="ww-quiet" id="return-note" hidden>${icon("back")}<span>Back to the note</span></button>
    ${direction("Open the fin proof",'id="open-fin" hidden')}
   </div>
  </div>
  <section class="ww-pressroom__chapter" id="stories">
   <header><p class="ww-fw__cap"><span>02</span> At the bench</p>
    <h2>Three pairs of eyes</h2>
    <p>Each person left a note on <a href="#proof" class="ww-reference">the same proof</a>. Choose a reader to see what caught their eye.</p>
   </header>
   ${voices()}
  </section>
  <section class="ww-pressroom__chapter" id="records">
   <header><p class="ww-fw__cap"><span>03</span> Proof desk</p>
    <h2>What goes to press?</h2>
    <p>Find the fin detail, choose a paper and set a print run. Leave a note for the next shift.</p>
    <p>Try a failed save to see what happens to your note. You can retry and undo the save.</p>
    <small>Local demonstration. Reloading clears all changes.</small>
   </header>
   <noscript><p>Four proofs share one edition. Full sheet, eye, fin and tail. Open in a browser with JavaScript to try the proof desk.</p></noscript>
   ${desk}
  </section>
 </article>
 <footer class="ww-pressroom__foot"><p>Walking Whale　/　Interface studies</p>
 <a href="#main" class="ww-quiet">Back to the print ${icon("back")}</a></footer>
</main>
<script>${system}</script>
<script>
(()=>{
"use strict";
${script()}
const back=document.getElementById("return-note"),go=document.getElementById("open-fin");
const bar=document.getElementById("return-line"),print=document.getElementById("proof");
let remembered=null;
function recallReader(){
 const active=document.querySelector(".ww-voices [aria-selected=true]");
 remembered=document.querySelector(".ww-stories__panel:not([hidden]) [data-visit]");
 back.querySelector("span").textContent="Back to the "+active.querySelector(".ww-voices__name").textContent.toLowerCase()+"’s note";
 bar.hidden=back.hidden=false;
}
function moveTo(n,reference=n){
 n.focus({preventScroll:true});
 reference.scrollIntoView({behavior:document.body.hasAttribute("data-paused")?"instant":"smooth",block:"start"});
}
document.getElementById("stories").addEventListener("ww:story",()=>{
 remembered=null;back.hidden=true;bar.hidden=go.hidden;
});
back.onclick=()=>{
 if(!remembered)return;
 bar.hidden=go.hidden;back.hidden=true;
 moveTo(remembered,document.getElementById("stories"));
};
print.addEventListener("proof:view",e=>{
 const {mode,offset}=e.detail;
 go.hidden=mode!=="d2"||offset!==0;
 bar.hidden=go.hidden&&back.hidden;
});
go.onclick=()=>{
 if(document.getElementById("copies").disabled){moveTo(document.getElementById("save-proof"));return;}
 studio.showFin();
 moveTo(document.getElementById("copies"),document.querySelector(".ww-desk__edit"));
};
const still=document.getElementById("still");
const pref=matchMedia("(prefers-reduced-motion:reduce)");
let paused=false;
function motion(){
 const stop=pref.matches||paused;
 document.body.toggleAttribute("data-paused",stop);
 still.setAttribute("aria-pressed",String(stop));
 still.textContent=pref.matches?"Reduced motion":paused?"Restore motion":"Reduce motion";
 still.hidden=pref.matches;
 if(stop)edition.settle();
}
still.onclick=()=>{paused=!paused;motion();};
pref.addEventListener?.("change",motion);
motion();
document.body.dataset.ready="true";
})();
</script>`;
assemble("Two inks, one whale · Walking Whale",body,"ww-fieldwork ww-controls ww-room-page","ww-cis-room-10.html");
