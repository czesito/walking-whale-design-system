import {key,each,icon,logo,rule} from "../first-meeting-04/ui.mjs";
import {modes,pages} from "./index.mjs";
import {model} from "./model.mjs";
export const bar=`<a class="ww-skip-link" href="#main">跳到主要內容</a>
<header id="bar" class="ww-fw__bar" hidden>
 <div class="ww-fw__row">
  <div class="ww-fw__desktop"><span class="ww-fw__cap">Walking Whale　/　07</span>　側欄與英文首頁</div>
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
const slides=side=>modes.map(([k,,s])=>[side+"-"+k,k.toUpperCase(),"在服務章節展開"+(side==="cell"?"手機":"桌機")+"選單。"+k.toUpperCase()+"　"+s+"。"]);
const media={
 phone:slides("cell"),wide:slides("desk"),
 entry:[["cell-top","水面","一般入口在右上角。"],["entry","水下","E 方案把選單、所在章節和聊天放在同一列。"]],
 depth:[["desk-services","網站","三層能力在選擇之前都看得見。"],["depth1","系統","團隊使用的內部系統。"],["depth2","本地 AI","搜尋回到原始紀錄。"],["cell-services","手機","海洋剖面與三行重點。"]],
 dialogue:[["story-archive","檔案館","從找不到的車站舊名開始。"],["story-studio","音樂教室","每週五都要人工核對的課表。"],["story-restaurant","餐廳","從預約電話談起。"],["cell-conversation","手機","在故事之前挑一個情境。"]],
 outcomes:[["end-archive","檔案館","檢索時，今天的用字和信中的可能不同。"],["end-studio","音樂教室","換課的決定需要及時傳到薪資端。"],["end-restaurant","餐廳","員工知道為什麼有些空桌不能坐。"]],
 list:[["desk-work","桌機","作品依序展開，沒有預設分類。"],["cell-work","手機","一案一圖，保留完整操作。"],["row3","標籤","編號、產業和工作內容。"],["row6","長名稱","較長的案名留足夠的文字空間。"]],
 tones:[["desk-services","剖面","深藍上的潮藍、水面藍與暖色海床。"],["desk-conversation","初談","霧白紙張與沉積色的選取區。"],["row1","案例","水面藍的泳道和深藍的作品審查。"],["row3","操作","沉積色、霧白和水面藍的日常操作。"]]
};
export const files=[...new Set([...Object.values(media).flat().map(r=>r[0]),...pages.flatMap(([id])=>["desk-"+id,"cell-"+id])])];
function demo(q){
 const full=q.id==="keep";
 return `<div class="ww-ixr__live">
  <div class="ww-fw__axis"><strong>試開側欄</strong><span class="ww-fw__aside">試開不會勾選</span></div>
  <div class="ww-ixr__doors" role="group" aria-label="試開五款選單">
   ${each(modes,([k,,name])=>`<button type="button" data-live="${k}" aria-controls="menu" aria-expanded="false" aria-haspopup="dialog" aria-label="試開 ${k.toUpperCase()} ${name}">
    ${full?`<img data-thumb="cell-${k}" alt="">`:""}
    <b>${k.toUpperCase()}</b>${name}
   </button>`)}
  </div>
  <p class="ww-fw__aside" role="status" data-landed>目前在 <span lang="en">Services</span>。可點章名試走。</p>
 </div>`;
}
const proposals=[
 ["S1","服務名稱",[
   ["Websites & commerce","Booking, tickets, payments, and AI agents on LINE and WhatsApp"],
   ["Internal systems","Membership, payroll, approvals, permissions, and dashboards"],
   ["Local AI & search","Text recognition, transcription, image analysis, and content screening"]]],
 ["S2","日常任務",[
   ["Take a booking or a payment","Websites, stores, schedules, and AI chat on LINE and WhatsApp"],
   ["Keep a team in sync","Membership, payroll, approvals, and reporting"],
   ["Find the original source","Local AI for documents, recordings, images, and content review"]]],
 ["S3","短詞索引",[
   ["Web & chat","Websites · Stores · Booking · Tickets · LINE · WhatsApp"],
   ["Operations","Membership · Payroll · Approvals · Roles · Dashboards"],
   ["Local AI","OCR · Transcription · Search · Image analysis · Screening"]]]
];
function tryCopy(){
 return `<div class="ww-ixr__copy">
  <div class="ww-fw__flow" role="group" aria-label="切換服務試稿，不會代答">${each(proposals,([k,label],i)=>key(k+"　"+label,`data-lettering="${k}" aria-controls="copy-${k}" aria-pressed="${!i}"`,"nav"))}</div>
  <div class="ww-fw__dark" aria-live="polite" lang="en">
   ${each(proposals,([k,,rows],i)=>`<div id="copy-${k}" data-specimen="${k}" ${i?"hidden":""}>
    ${each(rows,([name,details],j)=>`<div class="ww-ixr__pair"><span>0${j+1}</span><div><strong>${name}</strong><p>${details}</p></div></div>`)}
   </div>`)}
  </div>
  <p class="ww-fw__aside">上方按鈕只切換試排。下方選項才會記錄您的選擇。</p>
 </div>`;
}
function sample(q){
 if(!q.media)return "";
 if(q.media==="wording")return tryCopy();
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
    ${i?key(icon("back")+" 上一題","data-prev","plain"):`<span class="ww-fw__cap">CIS　07</span>`}
   </div>
   ${i===0?`<div class="ww-rv__title">${logo(true)}<span>側欄與英文首頁　07</span></div>`:""}
   <h1 id="title-${id}" tabindex="-1">${q.title}</h1>
   <p>${q.lead}</p>
  </div>
  ${rule}
  <div class="ww-fw__answers">
   <div class="ww-fw__stack">
    ${q.demo?demo(q):""}
    ${sample(q)}
    <aside class="ww-fw__stack ww-fw__stack--tight"><strong>我的想法</strong><p>${q.note}</p></aside>
    ${i===0?`<p class="ww-fw__aside">這份問卷可以跳答。這份回覆只留在頁面裡，請在關閉或重整前複製回貼。</p>`:""}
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
