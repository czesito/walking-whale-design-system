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
      <span class="ww-plates__index">${code(k)}　/　${en}</span>${mark(k,32,true)}
   </figcaption>
   <svg class="ww-engraving" viewBox="0 0 352 200" role="img" aria-label="${en}"><g transform="translate(79 3) scale(1.94)"><use href="#drawing-${k}"/></g></svg>
   <div class="ww-plates__family ww-on-dark">
    <div class="ww-container ww-plates__controls"><span class="ww-plates__control">${mark(k,16)} <span class="ww-sm">Walking Whale</span></span><span class="ww-sm">16 px</span></div>
   </div>
 </figure>`;
}
const row=keys=>`<div class="ww-plates__native">${collect(keys,cell)}</div>`;
const pages=[
 ["shortlist","00","Selected studies","Footprints","One mark,","one step",
  "Follow the front foot across the first row. In the second row, look for a heel in the W, the slash and the curl of the tail.",
  ["k0b","b04","b08","p02","p05","p11"]],
 ["stride","01","Stance","Footfall","The weight of","a step",
  "Follow the white space beneath the jaw. In B04 the forefoot and the curl both reach forward. In B05 the tail winds back in.",
  ["b01","b02","b03","b04","b05","b06"]],
 ["relief","02","Anatomy","Bone and space","How many","bones?",
  "B08 keeps six joints on the back. B11 has the same jaw and feet, with a long sweep of ink in place of the separate joints.",
  ["b07","b08","b09","b10","b11","b12"]],
 ["letter","03","Letterforms","Walking letters","A walking","W",
  "The first three marks turn strokes of the W into footprints. In the second row, a single step stands for the second initial.",
  ["p01","p02","p03","p04","p05","p06"]],
 ["print","04","Impressions","Fossil prints","What a whale","leaves behind",
  "Look at the toes in P10 and P11. One print belongs to a person. The other borrows its shape from the spine of a whale.",
  ["p07","p08","p09","p10","p11","p12"]]
];
for(const [name,no,label,kicker,title,accent,copy,ids] of pages){
 const art=intro(no,kicker,title,accent,copy)+row(ids.slice(0,3))+row(ids.slice(3))+
  `<div class="ww-plates__aside ww-plates__controls"><span class="ww-plates__index">Walking Whale　/　Study 03</span><span class="ww-plates__caption">Each drawing appears in a 32 px circle and a 16 px tab.</span></div>`;
 const html=sheet("Walking Whale · "+label,`<div hidden aria-hidden="true"><svg width="0" height="0"><defs>${definitions()}</defs></svg></div>
 <main class="ww-container ww-composition" id="sheet">
  ${mast(logos.abyss,"Small mark",label)}
  <div class="ww-plates__sheet">${art}</div>
 </main>`,"ww-plates","en");
 writeFileSync(join(dest,name+".html"),checked(html,name+".html"));
}
