import {each,key,icon} from "../first-meeting-04/ui.mjs";
import {assemble,read,system} from "../system-08/common.mjs";
import {read as home} from "../home-06/lib.mjs";
import {contact as original} from "../actions-09/index.mjs";
import {pen as study,sendArrow as before} from "../actions-09/control.mjs";
import {pen} from "./control.mjs";
import {diagram} from "./plate.mjs";
import {desk} from "./desk.mjs";
import {voices} from "./voices.mjs";
import {script,local} from "./runtime.mjs";
import {model,title,logic} from "./model.mjs";
import {bar,question,result} from "./form.mjs";

if(original.split(before).length!==3)throw Error("Check both message composers");
const contact=original.replaceAll(before,pen).replaceAll(study,pen);
const trial=`<div class="ww-trials" id="tests" hidden>
 <div class="ww-trials__top">
  <div class="ww-trials__rail" id="versions" role="group" aria-label="切換試用款式，試用不會代答"></div>
  ${key("整套試用 "+icon("expand"),'id="larger" data-full aria-haspopup="dialog"',"link")}
 </div>
 <div class="ww-trials__tools">
  <span class="ww-fw__aside" id="how"></span>
  ${key("試填 51",'id="make-error" hidden',"link")}
  ${key("試一次失敗",'id="fail-next" hidden',"link")}
 </div>
 <div class="ww-trials__body" id="specimen" data-controls data-pace="m2">
  ${diagram}
  ${voices(true)}
  ${voices()}
  ${desk}
  ${contact}
 </div>
 <div class="ww-trials__choice" id="record">
  <span id="active-trial" role="status"></span>
  ${key("選這款",'id="take"',"nav ww-fw__nav--key")}
 </div>
 <div class="ww-trials__mix" id="selection" hidden></div>
</div>`;
const dialog=`<dialog class="ww-room09 ww-review10__room" id="combined" aria-label="整套試用">
 <div class="ww-room09__bar">
  <div class="ww-trials__rail" role="group" aria-label="試用範圍">
   ${each([["plate","圖版"],["first","初談"],["craft","工坊"],["desk","工具"],["post","聊天"]],([code,label])=>key(label,`data-test="${code}" aria-pressed="${code==="plate"}"`,"nav"))}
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
  <h1>圖版、故事與校樣</h1>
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
${script(true)}
const engrave=(()=>{
 ${home("../key-visual-03/ocean.js").split("function gradient")[0]}
 const S=tokens,tint=blend;
 ${home("guide.js")}
 return sculpture;
})();
${read("../actions-09/contact.js")}
${local("trials.js")}
})();
</script>`;
assemble(title,body,"ww-fieldwork ww-entrance ww-revisit ww-impressions ww-controls09 ww-controls ww-review10","ww-cis-review-10.html","zh-Hant");
