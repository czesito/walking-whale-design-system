import {writeFileSync,mkdirSync} from "node:fs";
import {join} from "node:path";
import {sheet,checked} from "../../../tools/graphics/atlas.mjs";
import {logos} from "../../../tools/graphics/offline.mjs";
import {mast} from "../../../tools/graphics/display.mjs";
import {graphics,model,read} from "./model.mjs";
const dest=process.argv[2];
if(!dest)throw Error("Supply a review output folder");
mkdirSync(dest,{recursive:true});
const titles={A:"Swell",B:"Impression",C:"Turn",D:"Immersion"};
const descriptions={A:"Push a crest across the paper.",B:"Draw the whale out of the ink.",
 C:"Turn the ribs until the flukes appear.",D:"Follow the light below the surface."};
function plate(family,copy){
 return `<figure class="ww-illustration">
  <canvas width="1152" height="648" id="${family}" class="ww-engraving" role="img" aria-label="${descriptions[family]}"></canvas>
  <figcaption class="ww-plates__controls">
    <span class="ww-plates__index">${family}　/　${titles[family]}</span>
    <span class="ww-plates__caption">${copy==="bare"?descriptions[family]:family==="B"?"Detail":"Full view"}</span>
  </figcaption>
 </figure>`;
}
function board(mode,copy,title){
 const grid=[["A","B"],["C","D"]].map(([l,r])=>`<div class="ww-columns ww-columns--pair">
   <div class="ww-columns__first">${plate(l,copy)}</div>
   <div class="ww-columns__second">${plate(r,copy)}</div>
  </div>`).join("\n");
 const content=`<main class="ww-container ww-composition" id="sheet">
   ${mast(logos.abyss,"Key visuals",title)}
   <div class="ww-plates__sheet">${grid}</div>
 </main>
 <script>
 "use strict";
 ${graphics}
 const keys=${JSON.stringify(model.families)};
 const loaded=Promise.all(['400 64px Marcellus','400 13px "IBM Plex Mono"','400 19px "Libre Baskerville"'].map(s=>document.fonts.load(s)));
 async function paint(){
  await loaded;
  for(const family of keys){
   const options={family,copy:"${copy}"};
   ${copy==="bare"?'Object.assign(options,pose(family,({A:.67,B:.87,C:.94,D:.58})[family]));':'if(family==="B")options.crop="close";'}
   render(document.getElementById(family),options,1440);
  }
 }
 const painted=paint();
 ${read("film.js")}
 </script>`;
 const doc=checked(sheet("Walking Whale · "+title,content,"ww-plates","en"),mode+".html");
 writeFileSync(join(dest,mode+".html"),doc);
}
board("proof","bare","Interaction 01");
board("print","type","Typography 01");
