import {each,key,icon} from "../first-meeting-04/ui.mjs";
import {assemble,system} from "../system-08/common.mjs";
import {book,behavior,local} from "./book.mjs";
import {model,title,logic} from "./model.mjs";
import {bar,question,result} from "./form.mjs";

const trial=`<div class="ww-trials" id="tests" hidden>
 <div class="ww-trials__top">
  <div class="ww-trials__rail" id="versions" role="group" aria-label="切換比較樣式，試看不會代答"></div>
  ${key("完整試讀 "+icon("expand"),'id="larger" data-full aria-haspopup="dialog"',"link")}
 </div>
 <div class="ww-trials__tools">
  <span class="ww-fw__aside" id="how"></span>
  ${key("試讀中段",'id="middle" hidden',"link")}
  ${key("開五點這堂",'id="open-sample" hidden',"link")}
  ${key("再選兩筆",'id="again-batch" hidden',"link")}
 </div>
 <div class="ww-trials__body" id="specimen">${book}</div>
 <div class="ww-trials__choice" id="record">
  <span id="active-trial" role="status"></span>
  ${key("選這款",'id="take"',"nav ww-fw__nav--key")}
 </div>
 <div class="ww-trials__mix" id="selection" hidden></div>
</div>`;
const dialog=`<dialog class="ww-room09 ww-book-trial" id="combined" aria-label="完整試讀">
 <div class="ww-room09__bar">
  ${key(icon("back")+" 回問卷",'id="close-room"',"plain")}
  <span class="ww-fw__aside" role="status" id="version-line"></span>
  ${key("重設試用",'id="fresh"',"link")}
 </div>
 <div class="ww-room09__paper">
  <div id="room-place"></div>
  <div class="ww-room09__foot">
   <span class="ww-fw__aside">離線示例，資料只在本頁保留。</span>
   ${key("回到問卷 "+icon("back"),'id="fold-end"',"link")}
  </div>
 </div>
</dialog>`;
const body=`${bar}
<main id="main" tabindex="-1">
 <noscript><div class="ww-fw__frame ww-fw__intro ww-fw__stack">
  <h1>案例、長文與平台清單</h1>
  <p>這是靜態閱讀版。請用支援 JavaScript 的瀏覽器開啟檔案看互動，或直接回覆想討論的題目。</p>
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
${local("flow.js")}
${behavior(true)}
${local("trials.js")}
})();
</script>`;
assemble(title,body,"ww-fieldwork ww-entrance ww-revisit ww-impressions ww-controls09 ww-controls ww-review11","ww-cis-review-11.html","zh-Hant");
