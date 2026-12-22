import {readFileSync,existsSync} from "node:fs";
import {key,icon,logo,each,rule} from "../first-meeting-04/ui.mjs";
import {data} from "../../../tools/graphics/offline.mjs";
import {model} from "./model.mjs";
export const bar=`<a class="ww-skip-link" href="#main">跳到主要內容</a>
<header class="ww-fw__bar" id="bar" hidden>
 <div class="ww-fw__row">
  <div class="ww-fw__desktop"><span class="ww-fw__cap">Walking Whale　/　05</span>　客服怎麼出場</div>
  <div class="ww-fw__meter">
   <div>填答進度 <strong data-q-percent>0%</strong>　<span id="count">0 / ${model.items.length}</span></div>
   <small data-q-savings role="status" aria-atomic="true">依回答自動精簡</small>
  </div>
  <div class="ww-fw__group ww-fw__group--end">
   ${key("說明",'data-manual aria-haspopup="dialog" id="manual"',"nav")}
   ${key("試看",'id="test" hidden',"nav")}
   ${key("回覆",'id="results"',"nav")}
   ${key("填答",'id="return"',"nav ww-fw__nav--key")}
   ${key("下一題",'id="advance" hidden',"nav ww-fw__nav--key")}
   ${key("複製",'id="quick-copy" hidden',"nav ww-fw__nav--key")}
  </div>
 </div>
 <div class="ww-fw__rail" role="progressbar" aria-label="填答進度" data-q-meter aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
  <svg width="100%" height="10" aria-hidden="true"><rect width="100%" height="10" fill="currentColor" opacity=".15"/><rect data-q-fill width="0%" height="10" fill="currentColor"/></svg>
 </div>
 <p id="notice" role="status" aria-atomic="true"></p>
</header>`;
function sample(name,alt){
 const path=new URL("print/"+name+".webp",import.meta.url);
 if(!existsSync(path)&&process.argv.includes("--draft"))return "";
 return `<img src="${data("image/webp",readFileSync(path))}" alt="${alt}" width="1100" height="892">`;
}
export function plates(visible=true){
 return `<div class="ww-ac__plates">${each(["a","b","c"],k=>{
 const alt=model.editions[k];
 const face=sample(k+"-pair",alt+"，輸入前與接話後");
 return visible?`<button class="ww-ac__plate" type="button" data-study="base" data-value="${k}">${face}<span>試 ${alt} ${icon()}</span></button>`:`<figure><figcaption>${alt}</figcaption>${face}</figure>`;
 })}</div>`;
}
function option(q,[k,title,desc,short]){
 return `<div data-row="${k}">
  <label class="ww-fw__option" data-option="${k}">
   <input type="${q.many?"checkbox":"radio"}" name="${q.id}" value="${k}" autocomplete="off">
   <span>${title}<small>${desc}</small></span>
  </label>
  ${short?key("試看",`data-study="${q.id}" data-value="${k}" aria-label="試看${title}"`,"link"):""}
 </div>`;
}
export function question(q){
 const {id}=q;
 const back=id==="base"?key("怎麼試",'data-manual aria-haspopup="dialog"',"link"):key(icon("back")+" 上一題","data-prev","plain");
 const lab=!!q.try;
 return `<section hidden id="q-${id}" class="ww-fw__question ww-fw__frame" data-question="${id}" aria-labelledby="title-${id}">
  <div class="ww-fw__intro ww-fw__stack">
   <div class="ww-fw__axis">
    <span class="ww-fw__aside"><strong data-at></strong>　${model.phases[q.phase]}　·　${q.many?"可複選":"單選"}</span>
    ${back}
   </div>
   <h1 id="title-${id}" tabindex="-1">${q.title}</h1>
   <p>${q.lead}</p>
   ${id==="base"?`<details class="ww-ac__recap" id="recap"><summary>回看三款送出前後的畫面</summary>${plates()}</details>`:""}
   ${id==="fit"?`<div class="ww-ac__map" data-map></div>`:""}
  </div>
  ${rule}
  <div class="ww-fw__answers">
   <aside class="ww-fw__stack">
    ${lab?`<div class="ww-fw__stack ww-fw__stack--tight"><div>${key((id==="fit"?"試我的搭配":id==="base"?"再試一次":"打開實際試稿")+" "+icon(),`data-study="${id}"`,"button")}</div>
      <p>${q.try}</p></div>`:""}
    <div class="ww-fw__stack ww-fw__stack--tight"><strong class="ww-fw__index">我的想法</strong><p>${q.note}</p></div>
   </aside>
   <div class="ww-fw__stack">
    <fieldset><legend>${q.name}　·　${q.many?"可複選":"單選"}，也能只留備註</legend>
     ${each(q.rows,r=>option(q,r))}
    </fieldset>
    <details id="memo-panel-${id}">
     <summary data-title>加一句備註（選填）</summary>
     <div data-held hidden>
      <p>原本的選擇有變。這段話先不回貼，請確認是否沿用。</p>
      <div class="ww-fw__flow">${key("沿用備註","data-use","link")}${key("刪除備註","data-drop","link")}</div>
     </div>
     <label class="ww-fw__field">${q.name}的備註<textarea rows="4" id="memo-${id}" autocomplete="off"></textarea></label>
    </details>
    <div class="ww-fw__axis">${key("清除本題勾選","data-clear","plain")}<span data-status class="ww-fw__aside" aria-live="polite"></span></div>
    ${rule}
    <div class="ww-fw__axis">
     ${id==="base"?key("查看回覆","data-results","link"):key(icon("back")+" 上一題","data-prev","plain")}
     ${key("下一題","data-next","button")}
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
   <p id="copy-guide" class="ww-fw__aside">只複製上面的回答。請在關閉或重新整理前複製，貼回原對話。試聊內容不在回貼內，這份問卷也不會上傳或保存資料。</p>
   <div id="selection">${key("重新試我的搭配 "+icon(),'data-study="fit"',"link")}</div>
   <details><summary>清除整份回覆</summary>
    <p>所有選項、備註和試聊內容都會清空。</p>
    <div class="ww-fw__flow">${key("取消",'id="cancel"',"link")}${key("確認清除",'id="reset"',"button")}</div>
   </details>
  </div>
  <div class="ww-fw__stack ww-fw__stack--tight">
   <p class="ww-fw__aside">點題名回去修改</p><div id="jumps"></div>
  </div>
 </div>
</section>`;
export function stills(){
 return `<noscript><div class="ww-fw__frame ww-fw__intro ww-fw__stack">
  ${logo()}
  <h1>客服怎麼出場</h1><p>這裡是靜態閱讀版。請解壓縮，用支援 JavaScript 的瀏覽器開啟 HTML 以試聊、混搭及複製回覆。也可以直接把喜歡的代號貼回來。</p>
  ${plates(false)}
  ${each(model.items,q=>`<h2>${q.title}</h2><p>${q.lead}</p><ul>${each(q.rows,r=>`<li>${r[1]}。${r[2]}</li>`)}</ul>`)}
 </div></noscript>`;
}
