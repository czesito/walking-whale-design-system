import {key,icon} from "../first-meeting-04/ui.mjs";
import {read,assemble,each} from "./common.mjs";
import {composition} from "./composition.mjs";
import {model,title,logic} from "./model.mjs";
import {bar,question,result} from "./form.mjs";
import {ocean,creatures,signs,weave,animals,colors,operations,areas} from "./plates.mjs";
const scene=`<div class="ww-lens__icons" lang="en">${each(signs,(shape,i)=>`<span>${shape}${["Archive","Music school","Restaurant"][i]}</span>`)}</div>${weave}`;
const dict=[
 ["sea","sea","Ocean section","","deep",ocean],
 ...animals.map(([id,,name],i)=>["fauna",id,name,"","mist",creatures[i]]),
 ["scene","scene","Three conversations","","mist",scene],
 ...operations.map(({key,title,stock,svg})=>["work",key,title,"",stock,svg])
];
const tile=(area,id,tone,ink,art)=>`<div class="ww-pigment" data-plate="${area}" data-object="${id}" data-ink="${ink}" data-view="0" data-stock="${tone}">${art}</div>`;
const prints=each(dict,([area,id,,_,tone,art])=>`<template id="object-${id}">${tile(area,id,tone,"p0",art)}</template>`);
const live=`<div id="instruments" class="ww-lens" hidden>
 <div id="subjects" role="group" aria-label="切換插圖類別，試看不會代答">
  ${each(areas,([id,label])=>key(label,`data-subject="${id}"`,"nav"))}
 </div>
 <div class="ww-lens__caption">
  <span class="ww-fw__cap" lang="en" id="object-name"></span>
  ${key(icon("expand")+" 放大",'id="big" aria-haspopup="dialog"',"plain")}
 </div>
 <div id="scale-options" role="group" aria-label="放大倍數" hidden>
  ${each([1,2,3],i=>key(i+"×",`data-scale="${i}" aria-pressed="${i===1}"`,"nav"))}
  <span class="ww-fw__aside" id="pan-note">放大後可移動圖面</span>
 </div>
 <div id="viewport"><div class="ww-lens__image" id="press" role="group" aria-label="改變原印與試色的分界，可用下方滑桿">
  <div id="before-ink" aria-hidden="true"></div>
  <div id="after-ink"></div>
  <svg id="divide" width="100%" height="100%" aria-hidden="true" focusable="false">
   <line x1="50%" x2="50%" y1="0" y2="100%" stroke-width="3"/>
   <line x1="50%" x2="50%" y1="0" y2="100%" stroke-width="1"/>
   <circle cx="50%" cy="50%" r="7" stroke-width="1.5"/>
  </svg>
 </div></div>
 <div id="cuts" role="group" aria-label="切換圖稿，試看不會代答">
  ${each(colors,([id,name])=>`<button type="button" data-try="${id}" aria-pressed="false">
   <span class="ww-lens__inks" aria-hidden="true"><i></i><i></i><i></i></span><span>${id.toUpperCase()}</span>${name}
   </button>`)}
 </div>
 <div class="ww-lens__wipe" id="slidebar">
  <label for="amount">原印</label>
  <input type="range" id="amount" min="0" max="100" value="0" aria-label="原印自左側覆蓋的比例">
  <span id="ink-id">P3</span>
  ${key("對半看",'id="half"',"plain")}
 </div>
 <div id="objects" role="group" aria-label="換一張圖"></div>
 <div class="ww-lens__operation" id="options">
  <p id="outcome" role="status" lang="en"></p>
  <div id="actions" role="group" aria-label="試看圖中變化"></div>
 </div>
 <div class="ww-lens__final">
  <span id="peek" aria-live="polite"></span>
  ${key("選這款",'id="apply"',"nav ww-fw__nav--key")}
 </div>
</div>`;
const film=`<dialog class="ww-lens__large" id="large" aria-label="放大試色"><div id="light-table"></div></dialog>`;
const data=JSON.stringify({
 subjects:areas,colors,animals,
 works:operations.map(({key,label,title,choices,results})=>({key,label,title,choices,results}))
});
const body=`${bar}
<main id="main" tabindex="-1">
 <noscript><div class="ww-fw__frame ww-fw__intro ww-fw__stack">
  <h1>插圖配色與共用元件</h1>
  <p>這是靜態閱讀版。下方保留五種藍鯨配色。請用支援 JavaScript 的瀏覽器開啟，或直接回覆題名與選項。</p>
  ${each(colors,([id,name])=>`<figure><figcaption>${id.toUpperCase()}　${name}</figcaption>${tile("fauna","whale","mist",id,creatures[4])}</figure>`)}
  ${each(model.items,q=>`<h2>${q.title}</h2><p>${q.lead}</p><ul>${each(q.rows,r=>`<li>${r[1]}。${r[2]}</li>`)}</ul>`)}
 </div></noscript>
 <div id="flow" hidden>${each(model.items,question)}</div>
 ${result}
</main>
${live}
${film}
${composition}
${prints}
<script>
(()=>{
"use strict";
const samples=${data};
${logic}
${read("review.js")}
${read("proof.js")}
${read("composition.js")}
})();
</script>`;
assemble(title,body,"ww-fieldwork ww-entrance ww-revisit ww-impressions","ww-cis-illustrations-08.html","zh-Hant");
