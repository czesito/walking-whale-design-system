import {key,each,icon,logo,rule} from "../first-meeting-04/ui.mjs";
import {sampleMark} from "./examples.mjs";
import {previous} from "./previous.mjs";
import {model} from "./model.mjs";
export const bar=`<a class="ww-skip-link" href="#main">跳到主要內容</a>
<header id="bar" class="ww-fw__bar" hidden>
 <div class="ww-fw__row">
  <div class="ww-fw__desktop"><span class="ww-fw__cap">Walking Whale　/　09</span>　按鈕、連結與輸入</div>
  <div class="ww-fw__meter">
   <div>填答進度 <strong data-q-percent>0%</strong>　<span id="count">0 / ${model.items.length}</span></div>
   <small data-q-savings role="status" aria-atomic="true">依回答自動精簡</small>
  </div>
  <div class="ww-fw__group ww-fw__group--end">
   ${key("回覆",'id="results"',"nav")}${key("回題目",'id="return" hidden',"nav")}
   ${key("下一題",'id="advance"',"nav ww-fw__nav--key")}
   ${key("複製",'id="quick-copy" hidden',"nav ww-fw__nav--key")}
  </div>
 </div>
 <div class="ww-fw__rail" role="progressbar" aria-label="填答進度" data-q-meter aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
  <svg width="100%" height="10" aria-hidden="true"><rect width="100%" height="10" fill="currentColor" opacity=".15"/><rect data-q-fill width="0%" height="10" fill="currentColor"/></svg>
 </div>
 <p id="notice" role="status" aria-atomic="true"></p>
</header>`;
export function question(q,i){
 const {id}=q;
 return `<section hidden id="q-${id}" class="ww-fw__question ww-fw__frame" data-question="${id}" aria-labelledby="title-${id}">
  <div class="ww-fw__intro ww-fw__stack">
   <div class="ww-fw__axis">
    <span class="ww-fw__aside"><strong data-at></strong>　${model.phases[q.phase]}　·　${q.many?"可複選":"單選"}</span>
    ${i?key(icon("back")+" 上一題","data-prev","plain"):key("整套試用 "+icon("expand"),'data-full aria-haspopup="dialog"',"link")}
   </div>
   ${i===0?`<div class="ww-rv__title">${logo(true)}<span>按鈕、連結與輸入　09</span></div>`:""}
   <h1 id="title-${id}" tabindex="-1">${q.title}</h1>
   <p>${q.lead}</p>
  </div>
  ${rule}
  <div class="ww-fw__answers">
   <div class="ww-fw__stack">
    ${q.trial==="previous"?previous:q.trial?'<div data-stand></div>':""}
    <aside class="ww-fw__stack ww-fw__stack--tight"><strong>我的想法</strong><p>${q.note}</p></aside>
    ${i===0?`<p class="ww-fw__aside">可跳答。整套建議可一次採用。回覆只留在本頁，關閉或重整前請複製。</p>`:""}
   </div>
   <div class="ww-fw__stack">
    <fieldset><legend>${q.name}　·　${q.many?"可複選":"單選"}，也能只留備註</legend>
     ${each(q.rows,([k,name,desc])=>`<div data-row="${k}"><label class="ww-fw__option" data-option="${k}">
      <input type="${q.many?"checkbox":"radio"}" name="${id}" value="${k}" autocomplete="off">
      <span class="ww-pick09">${name}${sampleMark(id,k)}<small>${desc}</small></span>
     </label></div>`)}
    </fieldset>
    <details id="memo-panel-${id}">
     <summary data-title>加一句備註（選填）</summary>
     <div data-held hidden><p>原本的選擇有變。這段話先不回貼，請確認是否沿用。</p>
      <div class="ww-fw__flow">${key("沿用備註","data-use","link")}${key("刪除備註","data-drop","link")}</div>
     </div>
     <label class="ww-fw__field">${q.name}的備註<textarea rows="4" id="memo-${id}" autocomplete="off"></textarea></label>
    </details>
    <div class="ww-fw__axis">${key("清除本題勾選","data-clear","plain")}<span data-status class="ww-fw__aside" aria-live="polite"></span></div>
    ${rule}
    <div class="ww-fw__axis">${i?key(icon("back")+" 上一題","data-prev","plain"):key("查看回覆","data-results","link")}
     ${key("下一題","data-question-next","button")}
    </div>
   </div>
  </div>
 </section>`;
}
export const result=`<section class="ww-fw__frame ww-fw__stack ww-fw__intro" id="result" aria-labelledby="result-title" hidden>
 <div class="ww-fw__axis"><h1 id="result-title" tabindex="-1">回覆與修正</h1>${key("回到填答","data-back","link")}</div>
 <div class="ww-fw__axis"><span id="real-count"></span>${key("第一個未答項目",'id="unanswered"',"link")}</div>
 ${rule}
 <div class="ww-fw__spread">
  <div class="ww-fw__stack">
   <label class="ww-fw__field" for="reply">回貼文字預覽<textarea id="reply" rows="15" readonly aria-describedby="copy-guide"></textarea></label>
   <div class="ww-fw__flow">${key("複製回覆",'id="copy"',"button")}${key("手動全選",'id="select"',"link")}</div>
   <p id="copied" class="ww-fw__aside" role="status"></p>
   <p id="copy-guide" class="ww-fw__aside">只複製上面的回答。請在關閉或重新整理前複製，貼回原對話。回貼只含本次問卷內容，關閉或重整後不保留。</p>

   <details><summary>清除整份回覆</summary>
    <p>這份問卷的所有選項與備註都會清空。</p>
    <div class="ww-fw__flow">${key("取消",'id="cancel"',"link")}${key("確認清除",'id="reset"',"button")}</div>
   </details>
  </div>
  <div class="ww-fw__stack ww-fw__stack--tight">
   <p class="ww-fw__aside">點題名回去修改</p><div id="jumps"></div>
  </div>
 </div>
</section>`;
