import {key,each,icon,cap,rule,tabs,logo,read,variants,figureC} from "./ui.mjs";
import {data} from "../../../tools/graphics/offline.mjs";
import {readFileSync} from "node:fs";
const foot=data("image/svg+xml",readFileSync(new URL("../../../assets/icon/walking-whale-icon-abyss.svg",import.meta.url)));
const k100=data("image/svg+xml",readFileSync(new URL("../../../assets/wordmark/walking-whale-wordmark-stacked-black.svg",import.meta.url)));
const mark=(kind,width)=>`<div class="ww-fw__ruler ${kind==="night"?"ww-fw__black":"ww-fw__reset"}">
  <div class="ww-fw__trim">
   <div class="ww-logo-slot${width===160?' ww-logo-slot--sm':''}" lang="en">${logo(width===160,kind==="night"?"pearl":"abyss")}</div>
  </div>
  <p class="ww-fw__aside">${width===160?"160 ＋ 18 × 2　·　196 × 90 px":"220 ＋ 24 × 2　·　268 × 122 px"}</p>
 </div>`;
const sizing=width=>variants("identity",[["day",mark("day",width)],["night",mark("night",width)]]);
export const signature=`<section class="ww-fw__leaf ww-fw__reset" id="identity" aria-labelledby="brand-title">
 <div class="ww-fw__frame ww-fw__chapter">
  <div class="ww-fw__axis"><span class="ww-fw__index">05　標誌用法</span>${tabs("identity",[["day","珍珠白底"],["night","深藍底"]],"選擇底色")}</div>
  ${rule}
  <h2 class="ww-fw__title" lang="en" id="brand-title">Room for the signature</h2>
  <p>框線只標出保護區。底色與大小可以切換，圖稿維持定稿比例。</p>
  <div class="ww-fw__spread">
    <div class="ww-fw__stack">
     ${tabs("logoSize",[["160","160 px　表頭"],["220","220 px　封面"]],"選擇主標誌寬度")}
     ${variants("logoSize",[["160",sizing(160)],["220",sizing(220)]])}
    </div>
    <div class="ww-fw__stack">
     <h3>試算可用空間</h3>
     <p>量出表頭扣除選單和按鈕後的空位。四周各留半個骨架高度，不能和旁邊的文字或分隔線共用。</p>
     <div class="ww-fw__dims">
       <label class="ww-fw__field">可用寬度（px）<input id="room-x" type="number" inputmode="numeric" min="1" max="9999" value="220"></label>
       <label class="ww-fw__field">可用高度（px）<input id="room-y" type="number" inputmode="numeric" min="1" max="9999" value="64"></label>
     </div>
     <p id="fit-note" aria-live="polite" class="ww-fw__aside"></p>
     <div class="ww-fw__flow">${key("套入最小空間",'id="fit-test"',"link")}${key("還原 64 px 表頭",'id="fit-reset"',"link")}</div>
    </div>
  </div>
  ${rule}
  <div class="ww-fw__roles">
   <div><img src="${foot}" width="68" height="68" alt="B13 微俯，D10 十節"><p><strong>頭像和分頁</strong><br>小圖共用 B13 × D10。正式署名仍用完整主標誌。</p></div>
   <div>${figureC(76)}<p><strong>對話入口</strong><br>沿用 C 的立體尾鰭，旁邊寫出能做的事。</p></div>
   <div><img width="160" height="54" class="ww-logo ww-logo--stacked ww-logo--sm" alt="走路鯨魚黑色主標誌" src="${k100}"><p><strong>黑白文件</strong><br>單黑 K100 PDF 先試寬 76 mm。印刷細節黏合就改試 88 mm。</p></div>
  </div>
  <details><summary>交給下一位設計師時</summary>
   <p>用固定色 SVG，不重排、不重打字、不拉伸。頁首太矮就增加高度，太窄就讓選單換行。照片、浪和引線避開保護區。團隊的個人插圖只用於人物欄，和標誌、圖示、客服分開。</p>
  </details>
  <div class="ww-fw__axis ww-fw__footline"><p class="ww-fw__aside">B5 × G3　·　骨架與英文字標保持原樣</p>${key('回覆這一組 '+icon(),'data-review="identity"',"link")}</div>
 </div>
</section>`;
export const invitation=`<section class="ww-fw__leaf" id="conversation" aria-labelledby="connect-title">
 <div class="ww-fw__frame ww-fw__chapter">
  <div class="ww-fw__axis"><p class="ww-fw__index">06　初談入口</p>
   ${tabs("entry",[["invite","I1　邀請"],["write","I2　書寫"]],"切換封面對話入口")}</div>${rule}
  <div lang="en" class="ww-fw__body">
    <h2 class="ww-fw__title" id="connect-title">We can find the question together</h2>
    <p class="ww-fw__prose">Come with one thing that happened at work, even if you’re not sure what to ask. We’ll start there.</p>
    <div class="ww-fw__flow">
     ${key("Try the conversation "+icon(),'data-talk id="begin-talk"',"button")}
     ${key("See the work again",'data-jump="evidence"',"link")}
    </div>
  </div>
  <p class="ww-fw__aside">這段為離線腳本。試填請用範例資料。可以不用先想好要討論什麼。按上方 I1 或 I2 後，到水面試選好的入口。</p>
  <div class="ww-fw__axis">${key("到水面試入口",'data-seek="0"',"link")}${key("回覆這一組 "+icon(),'data-review="conversation"',"link")}</div>
 </div>
</section>`;
