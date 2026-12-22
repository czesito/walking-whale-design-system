import {archive} from "./index.mjs";
import {script} from "./runtime.mjs";
import {assemble,system} from "../system-08/common.mjs";
import {brand,icon} from "../home-06/lib.mjs";
const body=`<a class="ww-skip-link" href="#main">Skip to main content</a>
<main class="ww-tape-page" id="main" tabindex="-1" data-controls>
 <header class="ww-tape-page__top">
   <div class="ww-logo-slot ww-logo-slot--sm">${brand().replace("ww-logo--stacked","ww-logo--stacked ww-logo--sm")}</div>
   <div><span class="ww-fw__cap">Study 09</span><button class="ww-quiet" type="button" id="still" hidden aria-pressed="false">Reduce motion</button></div>
 </header>
 <noscript><p>This is the print view. Open in a browser with JavaScript to move the tape and edit the title.</p></noscript>
 ${archive}
 <footer class="ww-tape-page__foot">
  <p>Walking Whale　/　Interface studies</p>
  <a href="#main" class="ww-quiet">Back to the index ${icon("back")}</a>
 </footer>
</main>
<script>${system}</script>
<script>
(()=>{
"use strict";
${script()}
const still=document.getElementById("still");
const pref=matchMedia("(prefers-reduced-motion:reduce)");
let paused=false;
function motion(){
 const stop=pref.matches||paused;
 document.body.toggleAttribute("data-paused",stop);
 still.setAttribute("aria-pressed",String(stop));
 still.textContent=pref.matches?"Reduced motion":paused?"Restore motion":"Reduce motion";
 still.hidden=pref.matches;
 if(stop)tapeReader.settle();
}
still.onclick=()=>{paused=!paused;motion();};
pref.addEventListener?.("change",motion);
motion();
document.body.dataset.ready="true";
})();
</script>`;
assemble("The tape index · Walking Whale",body,"ww-fieldwork ww-paper09","ww-cis-tape-09.html");
