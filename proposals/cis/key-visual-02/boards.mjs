import {writeFileSync,mkdirSync} from "node:fs";
import {join} from "node:path";
import {sheet,checked} from "../../../tools/graphics/atlas.mjs";
import {logos} from "../../../tools/graphics/offline.mjs";
import {mast} from "../../../tools/graphics/display.mjs";
import {drawings,read} from "./graphics.mjs";
const dest=process.argv[2];
if(!dest)throw Error("Supply a review output folder");
mkdirSync(dest,{recursive:true});
const captions={
 wave:["01　/　The surface","Move the swell."],
 dive:["02　/　The crossing","Follow the crest below."],
 surface:["A　/　Above","Keep the paper in view."],
 below:["A + D　/　Below","Read in the light you moved."],
 veil:["D1　/　Light","A shaft of light follows the swell."],
 vault:["D2　/　Line","The engraved lines continue below."],
 shoal:["D3　/　Shallows","Pearl paper carries the type."],
 bend:["A　/　Detail","Move closer for a shorter title."],
 waiting:["01","Waiting for a message"],
 received:["02","Message received"],
 composing:["03","Preparing a reply"]
};
function cell(id){
 return `<figure class="ww-illustration">
   <canvas id="${id}" width="1150" height="690" class="ww-engraving" role="img" aria-label="${captions[id][1]}"></canvas>
   <figcaption class="ww-plates__controls"><span class="ww-plates__index">${captions[id][0]}</span><span class="ww-plates__caption">${captions[id][1]}</span></figcaption>
  </figure>`;
}
const pair=([a,b])=>`<div class="ww-columns ww-columns--pair">
   <div class="ww-columns__first">${cell(a)}</div>
   <div class="ww-columns__second">${cell(b)}</div>
 </div>`;
const voice=["waiting","received","composing"];
for(const [name,label,ids] of [["proof","Above and below",["wave","dive","surface","below"]],["light","Light and ink",["veil","vault","shoal","bend"]],["voice","Conversation",voice]]){
 const grid=name==="voice"?`<div class="ww-plates__native">${ids.map(cell).join("")}</div>`:pair(ids.slice(0,2))+pair(ids.slice(2));
 const content=`<main class="ww-container ww-composition" id="sheet">
  ${mast(logos.abyss,name==="voice"?"Study C":"Study 02",label)}
  <div class="ww-plates__sheet">${grid}</div>
 </main>
 <script>
 "use strict";
 ${drawings}
 ${read("film.js")}
 const painted=loadPlates(${JSON.stringify(ids)});
 </script>`;
 writeFileSync(join(dest,name+".html"),checked(sheet("Walking Whale · "+label,content,"ww-plates","en"),name+".html"));
}
