import {each,key,icon} from "../first-meeting-04/ui.mjs";
import {assemble,read,system} from "../system-08/common.mjs";
import {archive,contact} from "./index.mjs";
import {script} from "./runtime.mjs";
import {model,title,logic} from "./model.mjs";
import {bar,question,result} from "./form.mjs";
const trial=`<div class="ww-trials" id="tests" hidden>
 <div class="ww-trials__top">
  <div class="ww-trials__rail" id="versions" role="group" aria-label="切換試用款式，試用不會代答"></div>
  ${key("整套試用 "+icon("expand"),'id="larger" data-full aria-haspopup="dialog"',"link")}
 </div>
 <div class="ww-trials__tools">
  <span class="ww-fw__aside" id="how"></span>
  ${key("試一次留白",'id="make-error" hidden',"link")}
 </div>
 <div class="ww-trials__body" id="specimen" data-controls>
  ${archive}
  ${contact}
 </div>
 <div class="ww-trials__choice" id="record">
  <span id="active-trial" role="status"></span>
  ${key("選這款",'id="take"',"nav ww-fw__nav--key")}
 </div>
 <div class="ww-trials__mix" id="selection" hidden></div>
</div>`;
const dialog=`<dialog class="ww-room09" id="combined" aria-label="整套試用">
 <div class="ww-room09__bar">
  <div class="ww-trials__rail" role="group" aria-label="試用範圍">
   ${key("讀、查、改、存",'data-test="tape" aria-pressed="true"',"nav")}
   ${key("封面與聊天",'data-test="post" aria-pressed="false"',"nav")}
  </div>
  ${key("收起",'id="close-room"',"plain")}
 </div>
 <div class="ww-room09__paper">
  <p class="ww-fw__aside" id="version-line" role="status"></p>
  <div id="room-place"></div>
  <div class="ww-room09__foot">
   ${key("重設試用",'id="fresh"',"link")}
   ${key("回到問卷 "+icon("back"),'id="fold-end"',"link")}
  </div>
 </div>
</dialog>`;
const body=`${bar}
<main id="main" tabindex="-1">
 <noscript><div class="ww-fw__frame ww-fw__intro ww-fw__stack">
  <h1>按鈕、連結與輸入</h1>
  <p>這是靜態閱讀版。請用支援 JavaScript 的瀏覽器看互動，或直接回覆想討論的題目。</p>
  ${each(model.items,q=>`<h2>${q.title}</h2><p>${q.lead}</p><ul>${each(q.rows,r=>`<li>${r[1]}。${r[2]}</li>`)}</ul>`)}
 </div></noscript>
 <div id="flow" hidden>${each(model.items,question)}</div>
 ${result}
</main>
${trial}
${dialog}
<script>${system}</script>
<script>
(()=>{
"use strict";
${logic}
${read("../actions-09/flow.js")}
${script(true)}
${read("../actions-09/trials.js")}
})();
</script>`;
assemble(title,body,"ww-fieldwork ww-entrance ww-revisit ww-impressions ww-controls09","ww-cis-review-09.html","zh-Hant");
