import {model,logic} from "./model.mjs";
import {icon,read,next,arrow,caption,safe} from "./art.mjs";
import {library} from "../key-visual-03/index.mjs";
import {rows,tasks} from "../close-13/inventory.mjs";
const {items,phases,variants}=model;
const button=(text,attrs,cl="ww-press")=>`<button type="button" class="${cl}" ${attrs}>${text}</button>`;
const meter=`<div class="ww-reading-meter" data-meter-box>
 <div class="ww-reading-meter__row"><span>填答進度 <strong data-q-percent>0%</strong>　<span data-real>0 / 5</span></span><span data-q-savings role="status" aria-atomic="true">依回答自動精簡</span></div>
 <div class="ww-reading-meter__bar" role="progressbar" aria-label="填答進度" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100" data-q-meter>
 <svg width="100%" height="8" aria-hidden="true"><rect width="100%" height="8" fill="currentColor" opacity=".16"/><rect width="0%" height="8" data-q-fill fill="currentColor"/></svg></div>
</div>`;
const faceBar=`<div class="ww-guide__type" role="group" aria-label="切換全頁標題字">
 ${["源流","思源","源雲"].map((name,i)=>button(`<span>${"ABC"[i]}</span>${name}`,`data-face="${"abc"[i]}" aria-pressed="${i===0}"`)).join("")}
</div>`;
const top=`<aside id="rail" class="ww-guide" aria-label="校樣工具" hidden>
 <div class="ww-guide__row">
  <span class="ww-guide__name">繁中網頁　／　14</span>${faceBar}
  <div class="ww-guide__actions">${button("試按",'id="try" aria-haspopup="dialog" aria-controls="guide"')}${button("填答",'id="answer" aria-haspopup="dialog" aria-controls="questions"')}</div>
 </div>
 ${meter}<span class="ww-fw__visually" id="type-changed" role="status"></span>
</aside>`;
const fontPlates=`<div class="ww-guide__samples">
 ${variants.map(([id,t])=>`<button type="button" class="ww-guide__sample" data-face="${id}" aria-pressed="${id==="a"}">
 <span>${t}</span><strong>讓深處的本事<br>被看見</strong>
 <span>${({a:"細處收得俐落",b:"字面穩，銜接正文",c:"筆畫相接處圓潤"})[id]}</span>
 </button>`).join("")}
</div>`;
const palette=`<div class="ww-guide__plate">
 <p class="ww-hant__label">按鈕與連結</p>
 <h3 class="ww-hant__sub">從「往下看」到「我確定」</h3>
 <p>分筆負責前進和送出，落款只用在確認。下方可分別試淺底和深底，連按兩下也只會記一次。</p>
 ${[["paper","珍珠白"],["deep","深藍"]].map(([k,t])=>`<div class="ww-guide__test ${k==="deep"?"ww-on-dark":""}" data-button-set>
  <span class="ww-hant__note">${t}</span>
  <div class="ww-practice__row">
    ${next("預覽內容","data-first")}
    <button type="button" class="ww-confirm" data-sign disabled><span>確認保留</span><span class="ww-confirm__end" aria-hidden="true">${icon("confirm")}</span></button>
  </div>
  <p class="ww-hant__note">按鈕旁會留下結果。「<a href="#pen-note" class="ww-reference" data-pen-link>這條底線</a>」是內文連結。</p>
  <p role="status" data-return>先按「預覽內容」，再按確認。</p>
  ${button(icon("undo")+"復原","data-unset hidden")}
 </div>`).join("")}
 <p id="pen-note" tabindex="-1">焦點移到這裡，原來的連結也保留。${button("回到原句",'id="back-to-link" hidden')}</p>
</div>`;
const rhythm=`<div class="ww-guide__plate">
 <p class="ww-hant__label">動態與暫停</p>
 <h3 class="ww-hant__sub">先看見結果，筆畫再收回</h3>
 <p>按下的回應在 90 毫秒內開始，箭頭與勾留 910 毫秒回位。內容可以立刻操作。試著連續按兩次，或在中途暫停。</p>
 <div class="ww-practice__row">${next("重播三個動作",'id="replay"')}${button("暫停動態",'id="hold" aria-pressed="false"')}</div>
 <div id="show-movement" class="ww-guide__motion">
  <p data-effect="ww-rise" class="ww-hant__heading">從一件日常工作開始</p>
  <div data-effect="ww-reveal"><svg width="100%" height="23" viewBox="0 0 400 23" preserveAspectRatio="none" aria-hidden="true" stroke="currentColor" fill="none">
    ${Array.from({length:6},(_,k)=>`<path d="M0 ${11+k*2} Q45 ${-1+k*3} 110 ${10+k*2}T216 ${8+k*2}T320 ${11+k*2}T400 ${6+k*2}" stroke-width=".8"/>`).join("")}
    </svg></div>
  <div data-effect="ww-stagger"><span>01　聽一遍</span><span>02　一起試</span><span>03　再核對</span></div>
 </div>
 <p class="ww-hant__note" id="pulse-note" role="status">標題浮現、細線展開，三項依序落下。錯誤與狀態立即可見。</p>
 <details><summary>查看實際使用的節奏</summary>
  <dl class="ww-guide__rows">
   ${[["按下","90 毫秒，筆尖移 1 px。"],["回應","一般回饋 150 毫秒，狀態銜接 220 毫秒。"],["慢收","筆畫 910 毫秒。收尾中仍能繼續操作。"],["素頁","整片移動 16 px。打開 310、收回 215、選章 155 毫秒。"],["浮現","移動 14 px，650 毫秒，只在首次進入時播放。"],["展開","水平展線 600 毫秒。"],["依序","每項間隔 80 毫秒。第 6 項之後一起出現。"],["圖版","拆合 1,040 毫秒。拖曳時直接跟手。"],["故事","換段 580 毫秒。初談示例每 9 秒換一段，第一次操作後停止。"],["不動","驗證、提示、錯誤、確認結果直接出現。減少動態時停住持續繪製，略過轉場。"]].map(([t,d])=>`<div><dt>${t}</dt><dd>${d}</dd></div>`).join("")}
  </dl>
 </details>
</div>`;
const entry=[
 ["surface","水面與送出","滑鼠直接移動。手機橫撥推浪，往上滑下潛。輸入一句話試試送出，關閉頁面後就清除。"],
 ["thought","反白與素頁","看水下文字是否讀得清楚。窄螢幕從右上開啟章節，試關閉、選章與回水面。"],
 ["services","服務剖面","直接按圖層、按文字或橫向拖曳。看引線與圖說如何跟著變。"],
 ["conversation","初談切換","同一個書側索引，切換三個情境。停住後由您決定是否繼續。"],
 ["register","試留一個名額","篩選剩一位，打開合奏課。先輸入 2 再改成 1，試試確認、等待和復原。還可模擬回覆中斷。"],
 ["journal","長文與補註","看中英混排、閱讀進度、原處展開的補註。試著帶走摘要和一個問題。"]
];
const pickLink=(dest,title)=>button(title+icon("forward"),`data-go="${dest}"`);
const runs=`<div class="ww-guide__plate">
 <h3 class="ww-hant__sub">回到頁面實際操作</h3>
 <div class="ww-guide__runs">${entry.map(([dest,title,desc])=>`<div>${pickLink(dest,title)}<p class="ww-hant__note">${desc}</p></div>`).join("")}</div>
</div>`;
const previous=new Set(library.map(d=>d.name));
const original=JSON.parse(read("../close-13/evidence.json")).inventory.filter(d=>d.group!=="slides"&&d.status!=="new").map(d=>d.name);
if(previous.size!==41||original.length!==38||rows.length!==44||rows.filter(r=>!previous.has(r.name)).length!==3)throw Error("Check guide count");
const use={
 type:"官網繁中先比標題字形。英文頁統一 Marcellus 與 Libre Baskerville。",logo:"中英共用完整英文主標誌。中文品牌名退到頁尾。",motion:"先回應操作。只讓筆尖慢收。入場只播一次，允許隨時停住。",button:"分筆前進與送出。落款確認。底線保留給內文連結。",form:"封面用單底線，工具用嵌題。錯誤留在欄位下方，改正後可立即繼續。",figure:"服務剖面可按、可拖、可用鍵盤。短引線連到選中的圖層。",loading:"更新時保留前值，按鈕回應忙碌狀態，避免重複操作。",empty:"保留原查詢。可以自己移除篩選條件，或選擇一個近似解。",error:"中斷時查原紀錄，名額衝突時列出前後數量。",toc:"用手記段落和年層標出目前位置。",prose:"中文正文 17 px，行距 1.85，最寬 34 個中文字。",table:"名額刻度搭配數字。進入明細後可驗證、暫留與復原。",filter:"條件按需要打開，收起後保留目前條件與數量。",card:"用細線和留白分開案例，實際動作要有動詞。","story-switch":"初談才自動切換，第一次操作後停止。",layers:"手記的閱讀進度可用年層表示，同時列出百分比。",hero:"首頁用可撥動的水面，長文用一般篇名。",waterline:"從正在動的波峰下潛。滑鼠、觸控、鍵盤都可操作。",services:"線上服務、內部系統、在地資料層採同一張海洋剖面。",contact:"真人聯絡放在輸入框旁。對話是本機示例。"
};
const find=`<details class="ww-guide__plate" id="source-list">
 <summary>核對原系統的清單　／　44 項</summary>
 <p>原本主分支有 38 項。先前的 41 項另含三種圖文版型。現在再加章節導覽、故事切換和案例標籤，共 44 項。這是核對清單，靜態元件不必逐項表決。</p>
 <label for="part-filter" class="ww-entry">找名稱或用途</label>
 <div class="ww-writing"><input type="search" id="part-filter" placeholder="例如按鈕、標籤、名額"></div>
 <p id="remain" class="ww-hant__note" role="status">44 項</p>
 ${Object.entries(tasks).map(([task,group])=>`<div data-family><h4>${group}</h4>
 ${rows.filter(r=>r.task===task).map(r=>`<details data-widget="${r.name}"><summary>${r.no}　${r.zh} <small>${original.includes(r.name)?"原有":previous.has(r.name)?"版型":"新增"}</small></summary>
 <p>${use[r.name]||r.next}</p><p class="ww-hant__note">${safe(r.original).replaceAll("/","/<wbr>")}</p></details>`).join("")}</div>`).join("")}
</details>`;
const deck=`<dialog class="ww-docket ww-guidebook" id="guide" aria-labelledby="guide-title">
 <div class="ww-guidebook__head">
   <div class="ww-practice__row"><h2 class="ww-hant__sub" id="guide-title">試字與試按</h2>${button("回頁面"+icon("close"),'data-dismiss="guide"')}</div>
   ${meter}
 </div>
 <div class="ww-guidebook__page">
   <nav class="ww-practice__row" aria-label="查看校樣">
    ${button("字形","data-locate='faces'")}${button("按鈕","data-locate='buttons'")}${button("動態","data-locate='movement'")}${button("操作","data-locate='hands'")}${button("清單","data-locate='source-list'")}
   </nav>
   <div class="ww-guide__plate" id="faces" tabindex="-1">
    <h3 class="ww-hant__sub">先看字，再把它放回原處</h3>
    <p>點一款字，回到剛才所在的位置比較。切換字體只供試看，不會替您填答。</p>
    ${fontPlates}
    <details id="detail-type">
     <summary>放大看「見」的最後一筆</summary>
     <div class="ww-proof-letters">
      ${variants.map(([k,t])=>`<button type="button" class="ww-guide__sample" data-face="${k}" aria-label="試看 ${t}" aria-pressed="${k==="a"}">
        <span>${t}</span><strong aria-hidden="true">見</strong><strong aria-hidden="true">見</strong>
       </button>`).join("")}
     </div>
     <p class="ww-hant__note">先看右下角轉彎的地方，再看反白時細橫畫還剩多少。點任一欄就能回到頁面試看。</p>
    </details>
    <p>我推薦 <b>A 源流</b>。標題的收筆有刻字的力道，轉細的地方也接得上鯨骨。長文用思源宋體，表單用思源黑體。封面在語意停頓處換行。</p>
    <p class="ww-hant__note">長文以 17 px、1.85 倍行距起排，每行至多約 34 個中文字。按鈕與欄位以手指能按準為先。字形子集只供這份離線校樣。</p>
    <div class="ww-practice__row">${pickLink("surface","看封面")}${pickLink("thought","看反白")}${pickLink("journal","讀長文")}</div>
   </div>
   <section id="buttons" tabindex="-1">${palette}</section>
   <section id="movement" tabindex="-1">${rhythm}</section>
   <section id="hands" tabindex="-1">${runs}</section>${find}
   <div class="ww-practice__row">${button("繼續看頁面",'data-dismiss="guide"')}${next("去填答",'data-fill')}</div>
 </div>
</dialog>`;
function question(q){
 const k=q.id;
 return `<section id="q-${k}" data-question="${k}" hidden>
  <p class="ww-hant__note"><span data-rank></span>　${phases[q.phase]}　／　${q.many?"可複選":"單選"}</p>
  <h3 class="ww-hant__heading" tabindex="-1">${q.title}</h3><p>${q.lead}</p>
  ${["decision","base"].includes(k)?`<div class="ww-practice__row"><span data-preview></span>${button("看三款字與試按","data-try")}</div>`:""}
  <fieldset><legend class="ww-fw__visually">${q.name}</legend>
   ${q.rows.map(([v,label,note])=>`<label class="ww-vote" data-option="${v}"><input type="${q.many?"checkbox":"radio"}" name="${k}" value="${v}" autocomplete="off">
    <span>${label}<small>${note}</small></span></label>`).join("")}
  </fieldset>
  <details data-notes><summary data-note>備註（選填）</summary><div data-held hidden><p>原來的選項或條件有變。這段備註暫不回貼。</p>
    ${button("沿用備註","data-keep")}　${button("刪除備註","data-drop")}</div>
   <label for="note-${k}">${q.name}的備註</label><textarea id="note-${k}" rows="3" autocomplete="off"></textarea>
  </details>
  <div class="ww-practice__row">${button("清除本題勾選","data-clear")}<span data-outcome class="ww-hant__note"></span></div>
 </section>`;
}
const questions=`<dialog class="ww-docket ww-guidebook" id="questions" aria-labelledby="feedback-title">
 <div class="ww-guidebook__head">
  <div class="ww-practice__row"><h2 class="ww-hant__sub" id="feedback-title">繁中與互動　14</h2>${button("回頁面"+icon("close"),'data-dismiss="questions"')}</div>${meter}
  <p id="changes" role="status"></p>
 </div>
 <div class="ww-guidebook__page">
  <div id="flow">
   ${items.map(question).join("")}
   <p class="ww-hant__note">可跳過任何一題。關閉檔案前請複製回覆。瀏覽和試填資料不會送出。</p>
  </div>
  <section id="result" hidden>
   <h3 tabindex="-1" class="ww-hant__heading">回覆與修正</h3>
   <div class="ww-practice__row"><span id="real-count"></span>${button("第一個未答項目",'id="missing"')}</div>
   <nav id="jumps" aria-label="修改回答"></nav>
   <p class="ww-hant__note" id="pending" role="status"></p>
   <label for="reply">回貼文字預覽</label><textarea rows="9" id="reply" readonly></textarea>
   <div class="ww-practice__row">${button("手動全選",'id="select-reply"')}${next("複製回覆",'id="copy-reply"')}</div>
   <p id="copied" role="status" class="ww-reply"></p>
   <p class="ww-hant__note">複製後請貼回原對話。問卷不會自動上傳或儲存。</p>
   <details><summary>清空問卷</summary>${button("取消",'id="cancel-reset"')}　${button("確認清空",'id="reset"')}</details>
  </section>
 </div>
 <footer class="ww-practice__row ww-guidebook__foot">${button("上一題",'id="prev"')}${button("看回覆",'id="summary"')}${next("下一題",'id="advance"')}</footer>
</dialog>`;
export const template=top+deck+questions+`<noscript><details><summary>繁中網頁與共用互動　14</summary><p>請用手機瀏覽器開啟檔案，以切換字體、試按及複製回覆。未啟用指令時，仍可閱讀以下內容。</p>${items.map(q=>`<h3>${q.title}</h3><p>${q.rows.map(r=>r[1]).join("、")}</p>`).join("")}</details></noscript>`;
export const actions="(()=>{"+logic+"\n"+read("review.js")+"\n})();";
