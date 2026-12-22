import {key,each,icon,logo,rule} from "../first-meeting-04/ui.mjs";
import {model} from "./model.mjs";
export const bar=`<a class="ww-skip-link" href="#main">跳到主要內容</a>
<header id="bar" class="ww-fw__bar" hidden>
 <div class="ww-fw__row">
  <div class="ww-fw__desktop"><span class="ww-fw__cap">Walking Whale　/　06</span>　英文首頁合樣</div>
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
const media={
 cover:[["phone","手機","手機封面。橫向起手推浪，往上滑動下潛。"],["surface","桌機","桌機封面。滑鼠移動即可推浪。"]],
 opening:[["opening","開場","尚未送出第一句，中央只有輸入區。"],["resume","收起","收起後，同一處能接回對話。"]],
 dive:[["dive","入水","水面下第一個閱讀位置。"],["column","再往下","主張之後接三層服務。"]],
 column:[["column","水面","01　從訪客能做的事開始。"],["inside","洋流","02　讓團隊看見正在處理的事。"],["scope","海床","03　回到原始資料與紀錄。"]],
 scope:[["inside","內部系統","讓夥伴知道誰能處理例外。"],["scope","AI 與資料","在自己的設備上找到原始線索。"]],
 pair:[["ask","第一句","原本以為預約只要減少電話。"],["pair","兩邊的發現","一張空桌也可能是下一組客人需要的一部分。"]],
 cases:[["cases","預約","泳課名額與餐廳桌位。"],["records","紀錄","電子零件、族譜與照護紀錄。"],["review","判斷","審查作品、確認進入權限。"]],
 name:[["name","名字","命名故事放在第一次正式介紹夥伴之前。"]],
 crew:[["crew","夥伴","先見名字與分工，點開能讀背景。物種皆為暫配。"]],
 talk:[["window","接話","從封面送出後，右下角接住第一句。"],["resume","重開","收起後，可以從原位或線球繼續。"],["talk","真人","輸入框旁可直接查看公開信箱。"]],
 window:[["window","小窗","手機版對話。"],["talk","信箱","直接展開團隊聯絡方式。"],["contact","頁尾","略過試聊，也能直接聯絡。"]]
};
media.projects=media.cases;
export const files=[...new Set(Object.values(media).flat().map(r=>r[0]))];
function sample(q){
 if(!q.media)return "";
 if(q.media==="forms")return `<div class="ww-rv__gauge">
  <div id="siblings" class="ww-fw__dark">
   <figure><canvas width="360" height="360" data-pose="0" aria-hidden="true"></canvas><figcaption id="left-pose">等待</figcaption></figure>
   <figure><canvas width="360" height="360" data-pose="1" aria-hidden="true"></canvas><figcaption id="right-pose">接話</figcaption></figure>
  </div><div class="ww-fw__axis">
   ${key("看一次轉身",'id="spin"',"link")}${key("改看淺色底",'id="reverse"',"link")}
  </div>
 </div>`;
 const shots=media[q.media];
 return `<figure class="ww-rv__study" data-set="${q.id}">
  ${shots.length>1?`<div class="ww-fw__flow" role="group" aria-label="切換圖稿，這裡不會填答">${each(shots,([k,name,alt],i)=>key(name,`data-preview="${k}" data-alt="${alt}" aria-pressed="${!i}"`,"nav"))}</div>`:""}
  <button type="button" data-zoom class="ww-rv__zoom" aria-label="放大圖稿" aria-haspopup="dialog">
   <img data-thumb="${shots[0][0]}" alt="${shots[0][2]}">
  </button>
  <figcaption class="ww-fw__aside">${shots[0][2]}</figcaption>
  <small>點圖放大</small>
 </figure>`;
}
export function question(q,i){
 const {id}=q;
 return `<section hidden id="q-${id}" class="ww-fw__question ww-fw__frame" data-question="${id}" aria-labelledby="title-${id}">
  <div class="ww-fw__intro ww-fw__stack">
   <div class="ww-fw__axis">
    <span class="ww-fw__aside"><strong data-at></strong>　${model.phases[q.phase]}　·　${q.many?"可複選":"單選"}</span>
    ${i?key(icon("back")+" 上一題","data-prev","plain"):`<span class="ww-fw__cap">CIS　06</span>`}
   </div>
   ${i===0?`<div class="ww-rv__title">${logo(true)}<span>英文首頁合樣　06</span></div>`:""}
   <h1 id="title-${id}" tabindex="-1">${q.title}</h1>
   <p>${q.lead}</p>
  </div>
  ${rule}
  <div class="ww-fw__answers">
   <div class="ww-fw__stack">
    ${sample(q)}
    <aside class="ww-fw__stack ww-fw__stack--tight"><strong>我的想法</strong><p>${q.note}</p></aside>
    ${i===0?`<p class="ww-fw__aside">您可以跳答。下一題能選想細看的部分。這份回覆只留在頁面裡，請在關閉或重整前複製回貼。</p>`:""}
   </div>
   <div class="ww-fw__stack">
    <fieldset><legend>${q.name}　·　${q.many?"可複選":"單選"}，也能只留備註</legend>
     ${each(q.rows,([k,name,desc])=>`<div data-row="${k}"><label class="ww-fw__option" data-option="${k}">
      <input type="${q.many?"checkbox":"radio"}" name="${id}" value="${k}" autocomplete="off">
      <span>${name}<small>${desc}</small></span>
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
     ${key("下一題","data-next","button")}
    </div>
   </div>
  </div>
 </section>`;
}
export const zoom=`<dialog class="ww-fw__menu" id="pictures" aria-labelledby="caption">
 <div class="ww-fw__axis">${key("原尺寸",'id="large"',"link")}${key(icon("close")+" 關閉",'id="dismiss"',"plain")}</div>
 <figure><div id="enlarge"><img id="enlarged" alt=""></div>
  <figcaption class="ww-fw__aside" id="caption"></figcaption></figure>
</dialog>`;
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
