import {writeFileSync,mkdirSync} from "node:fs";
import {join} from "node:path";
import {sheet,checked} from "../../../tools/graphics/atlas.mjs";
import {logos} from "../language-01/catalog.mjs";
import {collect,pad,mast} from "../../../tools/graphics/display.mjs";
import {svg,groups} from "../../../tools/graphics/library.mjs";
import {mark,avatar,definitions,tinyArt} from "./samples.mjs";
import {motifs} from "./insignia.mjs";
const dest=process.argv[2];
if(!dest)throw Error("Expected a destination folder");
mkdirSync(dest,{recursive:true});
const header=(title,lead,word,kicker)=>`<div class="ww-columns ww-columns--center">
 <div class="ww-columns__first ww-reading">
  <p class="ww-kicker"><span class="ww-kicker__no">No. 01</span>${kicker}</p>
  <h1>${title} <em class="ww-em">${word}</em></h1>
 </div><p class="ww-columns__second">${lead}</p>
</div>`;
const legend=(a,b)=>`<div class="ww-plates__aside ww-plates__controls"><span class="ww-plates__index">${a}</span><span class="ww-plates__caption">${b}</span></div>`;
const candidates=[["k0","","Current mark"],...motifs];
const study=header("A whale in","Compare the current mark with five studies. The circles show a 32 px avatar crop. The tabs below show each mark at 16 px.","miniature","Brand studies")+
 collect([0,3],start=>`<div class="ww-plates__native">
 ${collect(candidates.slice(start,start+3),([id,,en])=>`<figure class="ww-illustration ww-plates__aside">
  <figcaption class="ww-plates__controls">
    <span class="ww-plates__index">${id.toUpperCase()}　/　${en}</span>${avatar(id,32)}
  </figcaption>
  <svg class="ww-engraving" role="img" aria-label="${en}" viewBox="0 0 360 191"><g transform="translate(93 5) scale(1.74)"><use href="#badge-${id}-64"/></g></svg>
  <div class="ww-plates__family ww-on-dark">
    <div class="ww-container ww-plates__controls"><span class="ww-plates__control">${mark(id,16)} <span class="ww-sm">Walking Whale</span></span><span class="ww-sm">16 px</span></div>
  </div>
 </figure>`)}
</div>`)+legend("K0　/　K1–K5","Existing icon and studies for review");
const index=header("Objects and","Choose a size for the space you have. The line breaks at a joint, and short single strokes stay intact.","actions","Graphic library")+
  collect(groups,([id,title,,entries],j)=>`<div class="ww-stack ww-stack--xs">
   <div class="ww-plates__controls"><p class="ww-plates__index">${pad(j+1)}　/　${title}</p><span class="ww-plates__index">${id==="category"?"M2":"U2"}</span></div>
   <div class="ww-columns ww-columns--pair ww-plates__pair">
    ${collect([0,3],start=>`<div class="ww-plates__native">
      ${collect(entries.slice(start,start+3),([key,en])=>`<div class="ww-plates__specimen"><span>${svg(key,32,true)}</span><span class="ww-field__label">${en}</span></div>`)}
     </div>`)}
   </div>
  </div>`)+legend("16　/　24　/　32 px","24 actions and 6 categories");
const views=header("A change of","Choose a view for what the reader needs to see. The waterline can mark a change of perspective anywhere in the story.","perspective","Illustrations")+
  collect(["pen","camera","pear"],(id,i)=>`<div class="ww-plates__native ww-plates__aside">
    ${collect(["whole","waterline","detail"],(f,j)=>`<figure class="ww-illustration">
      ${i===0?`<figcaption class="ww-plates__index">${["Full view","Waterline","Detail"][j]}</figcaption>`:""}
      <div class="${i===1?"ww-on-dark":"ww-stack"}">${tinyArt(id,f,id)}</div>
    </figure>`)}
   </div>`)+legend("P2　/　Open seams","A full view, a shift in the story and a closer look");
for(const [name,title,body] of [["brand","Brand studies",study],["library","Graphic library",index],["framing","Framing",views]]){
 const html=sheet("Walking Whale · "+title,`<div hidden aria-hidden="true"><svg width="0" height="0"><defs>${definitions()}</defs></svg></div>
 <main class="ww-container ww-composition" id="sheet">
  ${mast(logos.abyss,"Iconography",title)}
  <div class="ww-plates__sheet">${body}</div>
 </main>`,"ww-plates","en");
 writeFileSync(join(dest,name+".html"),checked(html,name+".html"));
}
