import {cap,icon,each,pad,key,rule,tabs} from "./ui.mjs";
import {records,batches} from "./register.mjs";
import {model} from "./model.mjs";
export const locations=[
 ["water","推浪與下潛","可直接拖動引線"],
 ["service","服務","剖面、器物、提問"],
 ["process","合作過程","手記與對談"],
 ["evidence","案例","單篇或並讀"],
 ["team","團隊","生物與首字母"],
 ["identity","標誌用法","試算安全留白"],
 ["conversation","初談","試一次對話"],
 ["article","工作筆記","長文和轉介"],
 ["desk","值班名冊","共用工具"]
];
export const bar=`<a class="ww-skip-link" href="#main">跳到主要內容</a>
 <header class="ww-fw__bar" id="bar" hidden>
  <div class="ww-fw__row">
   <div class="ww-fw__desktop"><span class="ww-fw__cap">CIS　/　04</span></div>
   <div class="ww-fw__meter">
    <div>填答進度 <strong data-q-percent>0%</strong>　<span id="count">0 / 22</span></div>
    <small data-q-savings role="status" aria-atomic="true">依回答自動精簡</small>
   </div>
   <div class="ww-fw__group ww-fw__group--end">
    ${key("目錄",'id="contents" aria-haspopup="dialog"',"nav")}
    ${key("暫停","data-pause","nav")}
    ${key("回覆",'id="results" hidden',"nav")}
    ${key("試看",'id="reopen" hidden',"nav")}
    ${key("下一題",'id="advance" hidden',"nav ww-fw__nav--key")}
    ${key("複製",'id="quick-copy" hidden',"nav ww-fw__nav--key")}
    ${key("填答",'id="respond"',"nav ww-fw__nav--key")}
   </div>
  </div>
  <div class="ww-fw__rail" role="progressbar" aria-label="填答進度" data-q-meter aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
   <svg width="100%" height="10" aria-hidden="true"><rect width="100%" height="10" fill="currentColor" opacity=".15"/><rect data-q-fill width="0%" height="10" fill="currentColor"/></svg>
  </div>
  <p id="notice" role="status" aria-atomic="true"></p>
 </header>`;
export const directory=`<dialog class="ww-fw__menu" id="directory" aria-labelledby="index-heading">
  <div class="ww-fw__stack">
   <div class="ww-fw__axis"><h2 id="index-heading">試看與填答</h2>${key(icon("close"),'id="close-directory" aria-label="關閉目錄"',"icon")}</div>
   <p class="ww-fw__aside">先試看，或直接跳到想回答的章節。答案只在這一頁，離開前請複製回覆。</p>
   <div class="ww-fw__flow">${each(model.phases,(s,i)=>key(s,`data-visit="${model.items.find(q=>q.phase===i).id}"`,"link"))}</div>
   <div>${each(locations,([id,s,n],i)=>key(`<span class="ww-fw__cap">${pad(i)}</span>${s}<span class="ww-fw__aside">${n}</span>`,`data-location="${id}"`,"page"))}</div>
   <div>${key("查看回覆與逐題修改",'data-results',"button")}</div>
  </div>
 </dialog>`;

const viewButton=(id,title)=>key(title,`data-location="${id}"`,"link");
function experiments(q){
 if(q.scene==="water"){
  const id=q.id==="entry"?"entry":"touch";
  const trials=id==="entry"?[["invite","I1　邀請"],["write","I2　輸入"]]:[["grip","T1　引線拖動"],["tap","T2　輕點"]];
  return `<div class="ww-fw__flow">
   ${each(trials,([val,title])=>key("試 "+title,`data-test="${id}" data-value="${val}"`,"button"))}
  </div><p class="ww-fw__aside">試完按「回題目」。試看和正式回答分開。</p>`;
 }
 if(q.scene==="conversation")return `<div class="ww-fw__flow">
   ${key("試一次初談 "+icon(),"data-talk","button")}
   ${key("用泳課範例",'data-example',"link")}
   ${viewButton("water","到水面")}
  </div><p class="ww-fw__aside">請用範例資料。按對話頂端的代號，可以當場切換按鈕和欄位。關閉後按「試一次初談」能接著填。</p>`;
 if(q.id==="day")return `<div class="ww-fw__flow">${viewButton("article","試翻工作筆記")}${viewButton("desk","試用值班名冊")}</div>`;
 return q.plate||q.id==="stock"?"":viewButton(q.scene,"回圖版看看 "+icon());
}
function row(id,key,title,kind){
 return `<label class="ww-fw__option" data-option="${key}">
 <input type="${kind}" autocomplete="off" name="${id}" value="${key}"><span>${title}</span></label>`;
}
function indexSet(){
 return `<div class="ww-fw__stack ww-fw__stack--tight">
  <p class="ww-fw__aside">從組名展開清單，勾選想改的才需要補充。每組也能回到相應的試稿。</p>
  ${each(batches,g=>`<details class="ww-fw__register" data-batch="${g.view}"><summary>${g.label}　<span data-size>${g.parts.length} 件</span></summary>
   ${viewButton(g.view,"去看這一組 "+icon())}
   ${each(records.filter(r=>r.where===g.view),r=>`<div class="ww-fw__stack ww-fw__stack--tight ww-fw__item">
    ${row("stock",r.key,`<strong>${r.label}</strong>　<span class="ww-fw__aside" lang="en">${r.en}</span><span class="ww-fw__idea">${r.edit}</span>`,"checkbox")}
    <div data-annotation="${r.key}" hidden>
     <div data-old hidden><p>上次的備註暫不回貼</p>
      <div class="ww-fw__flow">${key("沿用備註","data-accept","link")}${key("刪除備註","data-discard","link")}</div></div>
     <label class="ww-fw__field">${r.label}想往哪裡改（選填）<textarea rows="2" id="annotation-${r.key}" autocomplete="off"></textarea></label>
    </div>
   </div>`)}
  </details>`)}
 </div>`;
}
export function question(q){
 const {id}=q;
 const rows=id==="stock"?q.rows.slice(-2):q.rows;
 return `<section hidden id="q-${id}" class="ww-fw__question" data-question="${id}" aria-labelledby="title-${id}">
  <div class="ww-fw__frame ww-fw__stack ww-fw__intro">
    <div class="ww-fw__axis">
     <span class="ww-fw__aside"><strong data-at></strong>　${model.phases[q.phase]}　·　${q.many?"可複選":"單選"}</span>
     ${id==="service"?key("看試稿",'data-location="water"',"link"):key(icon("back")+" 上一題","data-prev","plain")}
    </div>
    <h1 id="title-${id}" tabindex="-1">${q.title}</h1>
    <p>${q.lead}</p>
    ${experiments(q)}
  </div>
  ${q.plate?`<div data-host="${q.plate}" class="${["service","process","evidence"].includes(q.plate)?"ww-fw__dark":"ww-fw__reset"}"></div>`:""}
  <div class="ww-fw__frame">
   <div class="ww-fw__answers">
    <aside class="ww-fw__stack ww-fw__stack--tight">
     <span class="ww-fw__index">我的建議</span><p>${q.note}</p>
     ${id==="service"?'<p class="ww-fw__aside">本輪可先回答最有感的題目。按「目錄」能跳章，試看按鈕不會代答。</p>':""}
    </aside>
    <div class="ww-fw__stack">
     <fieldset><legend>${q.name}　·　${q.many?"可複選":"單選"}，也能只留備註</legend>
      ${id==="stock"?indexSet():""}
      ${each(rows,([k,v])=>row(id,k,v,q.many?"checkbox":"radio"))}
     </fieldset>
     <details id="memo-panel-${id}">
      <summary data-title>加一句備註（選填）</summary>
      <div data-held hidden>
       <p>原本的勾選有變，舊備註暫時不回貼。</p>
       <div class="ww-fw__flow">${key("沿用備註","data-use","link")}${key("刪除備註","data-drop","link")}</div>
      </div>
      <label class="ww-fw__field">${q.name}的備註<textarea rows="3" id="memo-${id}" autocomplete="off"></textarea></label>
     </details>
     <div class="ww-fw__axis">${key("清除本題勾選","data-clear","plain")}<span data-status class="ww-fw__aside" aria-live="polite"></span></div>
     ${rule}
     <div class="ww-fw__axis">
      ${id==="service"?key("查看回覆","data-results","link"):key(icon("back")+" 上一題","data-prev","plain")}
      ${key('下一題','data-next',"button")}
     </div>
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
    <label class="ww-fw__field" for="reply">回貼文字預覽<textarea id="reply" rows="14" readonly aria-describedby="copy-guide"></textarea></label>
    <div class="ww-fw__flow">${key("複製回覆",'id="copy"',"button")}${key("手動全選",'id="select"',"link")}</div>
    <p class="ww-fw__aside" id="copied" role="status"></p>
    <p class="ww-fw__aside" id="copy-guide">只會複製上方文字，請貼回原對話。初談中的內容和聯絡方式都在示範裡。這份檔案不會傳送或儲存回覆，請在重整或關閉前複製。</p>
    <div class="ww-fw__stack" id="chosen">
     <strong>用目前的選擇再走一次</strong>
     <p id="assembly"></p>
     <div>${key("套入選擇試看",'id="assemble"',"link")}</div>
     <p class="ww-fw__aside">沒指定的地方暫用建議試稿，不會加入您的回答。</p>
    </div>
    <details><summary>清除整份回覆</summary><p>會清除所有勾選、備註及初談試填內容。</p>
     <div class="ww-fw__flow">${key("取消",'id="cancel"',"link")}${key("確認清除",'id="reset"',"button")}</div>
    </details>
   </div>
   <div class="ww-fw__stack ww-fw__stack--tight">
    <p class="ww-fw__aside">點題名回去修改</p><div id="jumps"></div>
   </div>
  </div>
 </section>`;
