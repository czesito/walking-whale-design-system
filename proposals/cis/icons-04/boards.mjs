import {writeFileSync,mkdirSync} from "node:fs";
import {join} from "node:path";
import {sheet,checked} from "../../../tools/graphics/atlas.mjs";
import {logos,collect,mast,definitions,mark,short} from "./display.mjs";
import {stances,counts} from "./catalog.mjs";
import {poses,details} from "./drawings.mjs";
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
function cell(k,width,mode){
 const [p,d]=k.split("-"),stance=stances[p][1],count=counts[d];
 const en=mode==="bones"?count[3]:stance;
 const big=mode==="proof",height=big?262:mode==="bones"?210:199;
 const scale=big?2.58:mode==="bones"?2.05:1.94;
 const anatomy=count[0]+" vertebrae, "+count[1]+" ribs";
 return `<figure class="ww-illustration ww-plates__aside">
   <figcaption class="ww-plates__controls">
    <span class="ww-plates__index">${short(k)}　/　${en}</span>${mark(k,32,true)}
   </figcaption>
   <svg class="ww-engraving" viewBox="0 0 ${width} ${height}" role="img" aria-label="${stance}, ${anatomy}">
    <g transform="translate(${width/2-49*scale} ${height/2-46*scale}) scale(${scale})"><use href="#raw-${k}"/></g>
   </svg>
   ${mode!=="pose"?`<div class="ww-plates__controls"><span class="ww-plates__caption">${anatomy}</span>${mark(k,64,true)}</div>`:""}
   <div class="ww-plates__family ww-on-dark">
    <div class="ww-container ww-plates__controls"><span class="ww-plates__control">${mark(k,16)} <span class="ww-sm">Walking Whale</span></span><span class="ww-sm">16 px</span></div>
   </div>
 </figure>`;
}
const row=(list,mode)=>`<div class="${list.length===3?"ww-plates__native":"ww-folio__switch"}">${collect(list,k=>cell(k,list.length===3?352:538,mode))}</div>`;
const pages=[
 ["proof","01","Selected studies","Footfall","A measured","step",
  "Follow the line of the jaw down to the front foot. In the middle study, the whale dips its head and takes half a step forward.",
  [["k0b-d13","b13-d10","b02-d08"]]],
 ["pose","02","Posture","Stance and curl","Head to","tail",
  "Read across for the angle of the jaw. The second row keeps the longer curl from M0111. Every back has the same thirteen joints.",
  [poses.slice(0,3).map(p=>p+"-d13"),poses.slice(3).map(p=>p+"-d13")]],
 ["bones","03","Spine and ribs","The original pose","Between","the bones",
  "The head, feet and tail stay in place. Compare the notches in the ten joints of D10 with the square edges of D09.",
  [details.slice(0,2).map(d=>"k0b-"+d),details.slice(2).map(d=>"k0b-"+d)]]
];
for(const [mode,no,label,kicker,title,accent,copy,rows] of pages){
 const art=intro(no,kicker,title,accent,copy)+collect(rows,list=>row(list,mode))+
 `<div class="ww-plates__aside ww-plates__controls"><span class="ww-plates__index">Walking Whale　/　Proof 04</span><span class="ww-plates__caption">One drawing at every size. The pale circles show the avatar crop.</span></div>`;
 const html=sheet("Walking Whale · "+label,`<div hidden aria-hidden="true"><svg width="0" height="0"><defs>${definitions()}</defs></svg></div>
 <main class="ww-container ww-composition" id="sheet">
  ${mast(logos.abyss,"Small mark",label)}
  <div class="ww-plates__sheet">${art}</div>
 </main>`,"ww-plates","en");
 writeFileSync(join(dest,mode+".html"),checked(html,mode+".html"));
}
