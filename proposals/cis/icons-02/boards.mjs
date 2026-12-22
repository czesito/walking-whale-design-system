import {writeFileSync,mkdirSync} from "node:fs";
import {join} from "node:path";
import {sheet,checked} from "../../../tools/graphics/atlas.mjs";
import {logos,collect,mast,definitions,mark,byKey,code} from "./display.mjs";
const dest=process.argv[2];
if(!dest)throw Error("Supply an output folder");
mkdirSync(dest,{recursive:true});

function intro(no,kicker,headline,focus,copy){
 return `<div class="ww-columns ww-columns--center">
   <div class="ww-columns__first ww-reading">
     <p class="ww-kicker"><span class="ww-kicker__no">No. ${no}</span>${kicker}</p>
     <h1>${headline} <em class="ww-em">${focus}</em></h1>
   </div><p class="ww-columns__second">${copy}</p>
 </div>`;
}
function cell(k){
 const en=byKey[k][2];
 return `<figure class="ww-illustration ww-plates__aside">
   <figcaption class="ww-plates__controls">
      <span class="ww-plates__index">${code(k)}　/　${en}</span>${mark(k,32,32,true)}
   </figcaption>
   <svg class="ww-engraving" viewBox="0 0 352 184" role="img" aria-label="${en}"><g transform="translate(92 7) scale(1.68)"><use href="#drawing-${k}-64"/></g></svg>
   <div class="ww-plates__family ww-on-dark">
    <div class="ww-container ww-plates__controls"><span class="ww-plates__control">${mark(k,16)} <span class="ww-sm">Walking Whale</span></span><span class="ww-sm">16 px</span></div>
   </div>
 </figure>`;
}
const row=keys=>`<div class="ww-plates__native">${collect(keys,cell)}</div>`;
const nine=prefix=>collect([1,4,7],first=>row([0,1,2].map(off=>prefix+(first+off))));
const legend=(left,right)=>`<div class="ww-plates__aside ww-plates__controls"><span class="ww-plates__index">${left}</span><span class="ww-plates__caption">${right}</span></div>`;
const a=intro("01","Initial studies","One W, one","slash","The slash can stand apart, follow the last stroke or sit inside the W. In SL8, a rib from the whale takes its place.")+nine("sl")+legend("SL1–SL9","32 px circular crops above, 16 px tabs below");
const b=intro("02","Letter pairs","Two letters,","one step","In WW3, one stroke carries the second W down a step. In WW8, the lower W takes the shape of a whale’s tail.")+nine("ww")+legend("WW1–WW9","32 px circular crops above, 16 px tabs below");
const c=intro("03","Earlier forms","The W and","the curl","K4 keeps the W from the previous round. In K4B, the letter ends in a short line of vertebrae.")+
 row(["k4","k4a","k4b"])+
 `<div class="ww-plates__native">
   ${cell("k0")}
   <div class="ww-stack ww-stack--sm ww-reading ww-plates__aside">
    <span class="ww-plates__index">K0　/　K0A</span>
    <h2>The jaw</h2>
    <p>Look at the two tips of the jaw. In K0A, the lower one reaches just beyond the snout.</p>
    <p>The ribs and the coil stay where they were.</p>
   </div>
   <div class="ww-stack ww-stack--sm ww-reading ww-plates__aside">
    <span class="ww-plates__index">K0B　/　K0C</span>
    <h2>The step</h2>
    <p>In K0B, the tail rolls back under the feet, leaving room for a step.</p>
    <p>K0C lifts the head and tips the whole body upward.</p>
   </div>
 </div>`+
 row(["k0a","k0b","k0c"])+legend("K4　/　K0","The two references and five new studies");
for(const [name,label,art] of [["slash","The slash",a],["double","Double W",b],["curl","Initial and curl",c]]){
 const html=sheet("Walking Whale · "+label,`<div hidden aria-hidden="true"><svg width="0" height="0"><defs>${definitions()}</defs></svg></div>
 <main class="ww-container ww-composition" id="sheet">
  ${mast(logos.abyss,"Monograms",label)}
  <div class="ww-plates__sheet">${art}</div>
 </main>`,"ww-plates","en");
 writeFileSync(join(dest,name+".html"),checked(html,name+".html"));
}
