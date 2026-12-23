import {chapters,situations,line,wish} from "./chapters.mjs";
import {model} from "./model.mjs";
import {flag,arrow,icon,plate,safe} from "../interactions-14/art.mjs";
const {items,phases,catalog}=model;
const n=i=>String(i).padStart(2,"0");
const textButton=(s,attrs="")=>`<button type="button" class="ww-press" ${attrs}>${s}</button>`;
const go=(s,attrs="")=>`<button type="button" class="ww-action" ${attrs}><span>${s}</span>${arrow}</button>`;
const meter=`<div class="ww-reading-meter" data-meter-box>
 <div class="ww-reading-meter__row"><span>填答進度 <strong data-q-percent>0%</strong>　<span data-real>0 / 3</span></span><span data-q-savings role="status" aria-atomic="true">依回答自動精簡</span></div>
 <div class="ww-reading-meter__bar" role="progressbar" aria-label="填答進度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" data-q-meter>
  <svg width="100%" height="8" aria-hidden="true"><rect width="100%" height="8" fill="currentColor" opacity=".14"/><rect width="0%" height="8" data-q-fill fill="currentColor"/></svg>
 </div>
</div>`;
const rail=`<aside class="ww-guide" id="rail" aria-label="品牌核對" hidden>
 <div class="ww-guide__row">
  <a href="#start" class="ww-leaf__back"><span class="ww-hant__no">15</span> 品牌共識</a>
  ${meter}
  <div class="ww-guide__actions">${textButton("目錄",'id="directory" aria-haspopup="dialog" aria-controls="index"')}${textButton('填答','id="answer" data-fill aria-controls="questions" aria-haspopup="dialog"')}</div>
 </div>
 <p role="status" id="changes" class="ww-fw__visually"></p>
</aside>`;
const nav=`<dialog class="ww-docket ww-guidebook" aria-labelledby="index-heading" id="index">
 <div class="ww-guidebook__head">
  <div class="ww-practice__row"><h2 class="ww-hant__sub" id="index-heading">閱讀目錄</h2>${textButton("關閉"+icon("close"),"data-dismiss")}</div>
  ${meter}
 </div>
 <nav class="ww-guidebook__page" aria-label="目錄">
  ${catalog.map(([key,name],i)=>`<a class="ww-contents__link" data-target="${key}" href="#part-${key}"><span>${i>7?n(i+1)+"　":""}${name}</span><small hidden>已圈選</small><span class="ww-hant__note">${catalog[i][2]}</span></a>`).join("")}
 </nav>
 <div class="ww-guidebook__foot ww-practice__row"><span class="ww-hant__note" data-total></span>${go("去填答","data-fill")}</div>
</dialog>`;
const cover=`<div class="ww-leaf__open">
 <div class="ww-leaf__signature">${flag("")}<p class="ww-hant__label"><span class="ww-hant__no">CIS　15</span>　合併前的品牌核對</p></div>
 <div class="ww-leaf__spread">
  <div class="ww-leaf__opening">
   <h1 class="ww-hant__display" id="heading"><span>先與人<em>同行</em>，</span><span>再著手系統</span></h1>
   <p class="ww-hant__lead">我理解，您創立 <span lang="en">Walking Whale</span>，是想遇見值得深交的人，也讓他們有機會遇見彼此。兩邊坐下來，才可能一起做出誰都沒想過的東西。</p>
  </div>
  <figure class="ww-leaf__plate">
    ${plate(15,"藍鯨的側身。細線勾出下顎與腹面的褶紋。")}
    <figcaption class="ww-hant__note"><span class="ww-hant__no">圖 01</span>　藍鯨</figcaption>
  </figure>
 </div>
 <div class="ww-leaf__instructions" data-app hidden>
  <p>以下是我從訪談整理的八段理解。整份相符，只需答一題。想改哪一段，直接按「圈選修正」加註，就會選好「修正圈選處」。</p>
  ${go("從名字讀起",'id="start-reading"')}
 </div>
 <noscript><p>本頁可直接閱讀。請用支援 JavaScript 的瀏覽器開啟原始 HTML，才能圈選、填答與複製。</p></noscript>
</div>`;
function remark(k,location){
 const text=catalog.find(r=>r[0]===k)[1];
 const uid="memo-"+location+"-"+k;
 return `<div class="ww-annotation" data-remark="${k}" hidden>
   <div data-parked hidden>
    <p>這段曾被取消或略過。舊備註經您確認後才會列入回覆。</p>
    ${textButton("沿用備註","data-admit")}　${textButton("刪除備註","data-erase")}
   </div>
   <label for="${uid}">${text}的備註（選填）</label>
   <textarea id="${uid}" rows="3" autocomplete="off" placeholder="哪一句讓您停了一下？"></textarea>
  </div>`;
}
function pencil(key){
 const label=catalog.find(r=>r[0]===key)[1];
 return `<div class="ww-marginal" data-app hidden>
  <div class="ww-practice__row">
   <button type="button" class="ww-press" data-mark="${key}" aria-pressed="false" aria-label="圈選修正，${label}">${icon("edit")}<span>圈選修正</span></button>
   <span class="ww-hant__note" data-flag></span>
  </div>
  ${remark(key,"reading")}
 </div>`;
}
const entries=chapters.map((c,i)=>`<section tabindex="-1" id="part-${c.id}" aria-labelledby="title-${c.id}" class="ww-leaf__entry">
  <header>
   <p class="ww-hant__label"><span class="ww-hant__no">${n(i+1)}</span>　${c.name}</p>
   <h2 id="title-${c.id}" class="ww-hant__heading">${c.id==="expression"?c.title.split("，").map((s,i)=>`<span>${s}${i<2?"，":""}</span>`).join(""):c.title}</h2>
   <p class="ww-hant__note">${c.kind}</p>
  </header>
  <div class="ww-leaf__margin">
   <div class="ww-hant__prose">${c.body.map(s=>"<p>"+s+"</p>").join("\n")}</div>
   <details class="ww-side-note"><summary>${c.more}</summary><p>${c.detail}</p></details>
   ${pencil(c.id)}
  </div>
 </section>`);
const pull=`<figure class="ww-leaf__quote">
 <figcaption class="ww-hant__label">您希望夥伴有一天會這樣轉述</figcaption>
 <p class="ww-hant__title">「${wish}」</p>
 ${plate(1,"兩道不同方向的線條，在同一點交會。")}
</figure>`;
const examples=`<section class="ww-leaf__entry" id="part-scenes" tabindex="-1" aria-labelledby="situations">
  <header>
   <p class="ww-hant__label"><span class="ww-hant__no">09</span>　情境中的判斷</p>
   <h2 class="ww-hant__heading" id="situations">真的遇上了，我會怎麼做</h2>
   <p class="ww-hant__note">三個假設，供核對理念</p>
  </header>
  <div class="ww-leaf__margin">
   <p class="ww-hant__note">展開一個情境，看我會先問什麼、先做哪件事。</p>
   ${situations.map((c,i)=>`<details class="ww-case-note"${i===0?' open':''}>
    <summary><span class="ww-hant__no">${"ABC"[i]}</span>${c.name}</summary>
    <p>${c.case}</p>
    <p>${c.act}</p>
    <p class="ww-hant__note">${c.why}</p>
   </details>`).join("")}
   ${pencil("scenes")}
  </div>
</section>`;
const edges=`<section class="ww-leaf__entry" id="part-edge" tabindex="-1" aria-labelledby="distinction">
 <header>
  <p class="ww-hant__label"><span class="ww-hant__no">10</span>　對內與對外</p>
  <h2 class="ww-hant__heading" id="distinction">每句話各有用途</h2>
  <p class="ww-hant__note">這幾句沿用已確認的分工</p>
 </header>
 <div class="ww-leaf__margin">
  <dl class="ww-leaf__terms">
   <dt>對外主張</dt>
   <dd>${line}<span lang="en">We work with people before we work on systems.</span></dd>
   <dt>對自己的定位</dt>
   <dd>慎選合作對象的系統夥伴<span lang="en">Walking Whale is a selective systems partner.</span>選擇是雙向的。先讓人知道有什麼值得一起做的事。</dd>
   <dt>工作內容</dt>
   <dd><span lang="en">Bespoke AI systems and software.</span>讓人先知道可以找我們做什麼。實際文案留到合併後逐段討論。</dd>
   <dt>品牌簽名</dt>
   <dd>理性為骨，人性為聲，生命為動<span lang="en">Scientific in structure. Human in voice. Alive in motion.</span></dd>
   <dt>內部工作原則</dt>
   <dd>先聽懂，才做得準<span lang="en">Precision begins with listening.</span></dd>
   <dt>關係與承諾</dt>
   <dd>對外稱夥伴。鯨群留在內部談信任。長期是合作意願，實際分工與承諾要經雙方同意。</dd>
  </dl>
  ${pencil("edge")}
 </div>
</section>`;
const close=`<footer class="ww-leaf__close">
  <p class="ww-hant__label">讀到這裡</p>
  <h2 class="ww-hant__title">我會把「同行」放在最前面</h2>
  <p class="ww-hant__prose">我最在意的是，兩邊都有機會改變對方原先的想法。技術要夠深，才做得出那個新做法。關係要夠好，才有人願意一起把它做下去。</p>
  <div class="ww-practice__row" data-app hidden>${go("核對這份理解",'data-fill')}<span class="ww-hant__note" data-total></span></div>
  <p class="ww-hant__note">繁中排印與互動已定。這份回覆只核對品牌理解，合併另行決定。</p>
  <a href="#start" class="ww-reference">回到篇首</a>
</footer>`;
function field(q){
 const id=q.id;
 return `<section id="q-${id}" data-question="${id}" hidden>
  <p class="ww-hant__note"><span data-rank></span>　${phases[q.phase]}　／　${q.many?"可複選":"單選"}</p>
  <h3 class="ww-hant__heading" tabindex="-1">${q.title}</h3><p>${q.lead}</p>
  ${id==="decision"?'<p class="ww-hant__note" data-total></p>':""}
  <fieldset><legend class="ww-fw__visually">${q.name}</legend>
   ${q.rows.map(([k,text,note])=>`<div data-row>
    <label class="ww-vote" data-option="${k}"><input type="${q.many?"checkbox":"radio"}" name="${id}" value="${k}" autocomplete="off">
    <span>${text}<small>${note}</small></span></label>
    ${id==="stock"&&catalog.some(r=>r[0]===k)?remark(k,"dialog"):""}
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
  <div class="ww-practice__row"><h2 class="ww-hant__sub" id="feedback-title">品牌共識　15</h2>${textButton("回原文"+icon("close"),"data-dismiss")}</div>
  ${meter}
  <p id="revision" role="status"></p>
 </div>
 <div class="ww-guidebook__page">
  <div id="flow">${items.map(field).join("")}
   <p class="ww-hant__note">可跳過任何一題。內容只留在這次開啟的頁面。請在關閉前複製回覆。</p>
  </div>
  <section id="result" hidden>
   <h3 tabindex="-1" class="ww-hant__heading">回覆與修正</h3>
   <div class="ww-practice__row"><span id="real-count"></span>${textButton("第一個未答項目",'id="missing"')}</div>
   <nav id="jumps" aria-label="修改回答"></nav>
   <p class="ww-hant__note" id="pending" role="status"></p>
   <label for="reply">回貼文字預覽</label><textarea rows="9" id="reply" readonly></textarea>
   <div class="ww-practice__row">${textButton("手動全選",'id="select-reply"')}<p id="copied" role="status" class="ww-reply"></p></div>
   <p class="ww-hant__note">請將回覆貼回原對話。問卷不會自動上傳或儲存。</p>
   <details><summary>清空問卷</summary>${textButton("取消",'id="cancel-reset"')}　${textButton("確認清空",'id="reset"')}</details>
  </section>
 </div>
 <footer class="ww-practice__row ww-guidebook__foot">${textButton("上一題",'id="prev"')}${textButton("看回覆",'id="summary"')}${go("下一題",'id="advance"')}${go("複製回覆",'id="copy-reply" hidden')}</footer>
</dialog>`;
export const page=`${rail}${nav}${answer}
<main class="ww-leaf" id="start" tabindex="-1" aria-labelledby="heading">
 ${cover}
 ${entries.slice(0,2).join("\n")}
 ${pull}
 ${entries.slice(2).join("\n")}
 ${examples}
 ${edges}
 ${close}
</main>`;
