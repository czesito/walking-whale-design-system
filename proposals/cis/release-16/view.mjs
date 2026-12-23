import {sections,short} from "./chapters.mjs";
import {model,read} from "./model.mjs";
import {flag,arrow,icon} from "../interactions-14/art.mjs";
const {items,phases,catalog}=model;
const n=i=>String(i).padStart(2,"0");
const textButton=(s,attrs="")=>`<button type="button" class="ww-press" ${attrs}>${s}</button>`;
const go=(s,attrs="")=>`<button type="button" class="ww-action" ${attrs}><span>${s}</span>${arrow}</button>`;
const meter=`<div class="ww-reading-meter" data-meter-box>
 <div class="ww-reading-meter__row"><span>填答進度 <strong data-q-percent>0%</strong>　<span data-real>0 / 2</span></span><span data-q-savings role="status" aria-atomic="true">依回答自動精簡</span></div>
 <div class="ww-reading-meter__bar" role="progressbar" aria-label="填答進度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" data-q-meter>
  <svg width="100%" height="8" aria-hidden="true"><rect width="100%" height="8" fill="currentColor" opacity=".14"/><rect width="0%" height="8" data-q-fill fill="currentColor"/></svg>
 </div>
</div>`;
const rail=`<aside class="ww-guide" id="rail" aria-label="合併確認" hidden>
 <div class="ww-guide__row">
  <a href="#start" class="ww-leaf__back"><span class="ww-hant__no">16</span> 合併確認</a>
  ${meter}
  <div class="ww-guide__actions">${textButton("目錄",'id="directory" aria-haspopup="dialog" aria-controls="index"')}${textButton('填答','id="answer" data-fill aria-controls="questions" aria-haspopup="dialog"')}</div>
 </div>
 <p role="status" id="changes" class="ww-fw__visually"></p>
</aside>`;
const nav=`<dialog class="ww-docket ww-guidebook" aria-labelledby="index-heading" id="index">
 <div class="ww-guidebook__head">
  <div class="ww-practice__row"><h2 class="ww-hant__sub" id="index-heading">本次範圍</h2>${textButton("關閉"+icon("close"),"data-dismiss")}</div>
  ${meter}
 </div>
 <nav class="ww-guidebook__page" aria-label="目錄">
  ${catalog.map(([key,name],i)=>`<a class="ww-contents__link" data-target="${key}" href="#part-${key}"><span>${name}</span><span class="ww-hant__note">${catalog[i][2]}</span></a>`).join("")}
 </nav>
 <div class="ww-guidebook__foot ww-practice__row"><span class="ww-hant__note" data-total></span>${go("填答","data-fill")}</div>
</dialog>`;
const sample=read("../../../examples/work/index.html");
const drawer=sample.match(/<svg [^>]*?aria-label="Three engraved leaves[^]*?<\/svg>/)?.[0];
if(!drawer)throw Error("Missing card file from the work examples");
const artwork=drawer.replace(/aria-label="[^"]*"/,'aria-label="三張圖版放在同一只索引盒裡。最前面那張露出鯨尾。"');
const cover=`<div class="ww-leaf__open">
 <div class="ww-leaf__signature">${flag("")}<p class="ww-hant__label"><span class="ww-hant__no">CIS　16</span>　設計系統交付</p></div>
 <div class="ww-leaf__spread">
  <div class="ww-leaf__opening">
   <h1 class="ww-hant__display" id="heading"><span>設計系統</span><span><em>合併</em>前確認</span></h1>
   <p class="ww-hant__lead">我建議採用這一版。第一次接手的設計師和 <span lang="en">Codex</span>，都能從同一份規範找到原稿、範例和用法。</p>
  </div>
  <figure class="ww-leaf__plate">
    ${artwork}
    <figcaption class="ww-hant__note"><span class="ww-hant__no">圖 01</span>　工作範例裡的圖文索引</figcaption>
  </figure>
 </div>
 <div class="ww-leaf__instructions" data-app hidden>
  <p>目前尚未合併。這次只決定是否更新設計系統的 <span lang="en">main</span>。公司官網和客服留到後續階段。</p>
  <div class="ww-practice__row">${go("填寫決定",'data-fill aria-haspopup="dialog" aria-controls="questions"')}${textButton("先看範圍",'id="start-reading"')}</div>
 </div>
 <noscript><p>尚未合併。請用支援 JavaScript 的瀏覽器開啟這份 HTML，才能填答與複製。您也可以直接閱讀下方說明。</p></noscript>
</div>`;
const entries=sections.map((c,i)=>`<section tabindex="-1" id="part-${c.id}" aria-labelledby="title-${c.id}" class="ww-leaf__entry">
  <header>
   <p class="ww-hant__label"><span class="ww-hant__no">${n(i+1)}</span>　${c.name}</p>
   <h2 id="title-${c.id}" class="ww-hant__heading">${c.title}</h2>
   <p class="ww-hant__note">${c.tag}</p>
  </header>
  <div class="ww-leaf__margin">
   <div class="ww-hant__prose">${c.body.map(s=>"<p>"+s+"</p>").join("\n")}</div>
   <details class="ww-side-note"><summary>${c.more}</summary>${c.detail.map(s=>"<p>"+s+"</p>").join("\n")}</details>
  </div>
 </section>`).join("\n");
const close=`<footer class="ww-leaf__close">
  <p class="ww-hant__label"><span class="ww-hant__no">${short}</span>　尚未合併</p>
  <h2 class="ww-hant__title">這一版可以交付了嗎？</h2>
  <p class="ww-hant__prose">品牌理解與繁中排印都已確認。這次只需選一項。若想先修改，可以再指定範圍。</p>
  <div class="ww-practice__row" data-app hidden>${go("填寫決定",'data-fill aria-haspopup="dialog" aria-controls="questions"')}<span class="ww-hant__note" data-total></span></div>
  <p class="ww-hant__note">檔案不會自動送出。請將回覆複製回原對話。</p>
  <a href="#start" class="ww-reference">回到篇首</a>
</footer>`;
function field(q){
 const id=q.id;
 return `<section id="q-${id}" data-question="${id}" hidden>
  <p class="ww-hant__note"><span data-rank></span>　${phases[q.phase]}　／　${q.many?"可複選":"單選"}</p>
  <h3 class="ww-hant__heading" tabindex="-1">${q.title}</h3><p>${q.lead}</p>
  <fieldset><legend class="ww-fw__visually">${q.name}</legend>
   ${q.rows.map(([k,text,note])=>`<div data-row>
    <label class="ww-vote" data-option="${k}"><input type="${q.many?"checkbox":"radio"}" name="${id}" value="${k}" autocomplete="off">
    <span>${text}<small>${note}</small></span></label>
   </div>`).join("")}
  </fieldset>
  <details data-notes><summary data-note>備註（選填）</summary><div data-held hidden><p>這段備註對應原本的選項。若仍想保留，請確認後再放回回覆。</p>
   ${textButton("沿用備註","data-keep")}　${textButton("刪除備註","data-drop")}</div>
   <label for="note-${id}">${q.name}的備註</label><textarea id="note-${id}" rows="3" autocomplete="off"></textarea>
  </details>
  <div class="ww-practice__row">${textButton("清除本題勾選","data-clear")}<span data-outcome class="ww-hant__note"></span></div>
 </section>`;
}
const answer=`<dialog class="ww-docket ww-guidebook" id="questions" aria-labelledby="feedback-title">
 <div class="ww-guidebook__head">
  <div class="ww-practice__row"><h2 class="ww-hant__sub" id="feedback-title">合併確認　16</h2>${textButton("回說明"+icon("close"),"data-dismiss")}</div>
  ${meter}
  <p id="revision" role="status"></p>
 </div>
 <div class="ww-guidebook__page">
  <div id="flow">${items.map(field).join("")}
   <p class="ww-hant__note">沒有選擇同意，就會保留目前分支。關閉前請複製回覆，貼回原對話。</p>
  </div>
  <section id="result" hidden>
   <h3 tabindex="-1" class="ww-hant__heading">核對回覆</h3>
   <div class="ww-practice__row"><span id="real-count"></span>${textButton("第一個未答項目",'id="missing"')}</div>
   <nav id="jumps" aria-label="修改回答"></nav>
   <p class="ww-hant__note" id="pending" role="status"></p>
   <label for="reply">回貼文字預覽</label><textarea rows="9" id="reply" readonly></textarea>
   <div class="ww-practice__row">${textButton("手動全選",'id="select-reply"')}<p id="copied" role="status" class="ww-reply"></p></div>
   <p class="ww-hant__note">貼回原對話後才會交由我處理。這份檔案不會自行上傳、合併或儲存回答。</p>
   <details><summary>清空問卷</summary>${textButton("取消",'id="cancel-reset"')}　${textButton("確認清空",'id="reset"')}</details>
  </section>
 </div>
 <footer class="ww-practice__row ww-guidebook__foot">${textButton("上一題",'id="prev"')}${textButton("看回覆",'id="summary"')}${go("下一題",'id="advance"')}${go("複製回覆",'id="copy-reply" hidden')}</footer>
</dialog>`;
export const page=`${rail}${nav}${answer}
<main class="ww-leaf" id="start" tabindex="-1" aria-labelledby="heading">
 ${cover}
 ${entries}
 ${close}
</main>`;
