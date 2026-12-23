import {icon,arrow,flag,caption,next,more,plate,send,rail,hero,service,meeting,read} from "./art.mjs";
const snippets=[
 [4,"教育與預約","最後一個名額，能答應嗎？","課表上剩一個位置。櫃台剛接過一通電話，答應替家長保留十分鐘。現在，另一位家長也來了。","看一次櫃台操作"],
 [5,"典藏與檢索","同一件作品，有幾個名字？","研究者記得展覽名稱，典藏人員記得的是作者。兩種查法都得回到同一筆有出處的紀錄。","看兩種查法"],
 [6,"餐飲與營運","八個位子，能坐在一起嗎？","店裡還空著兩張四人桌。訂位時，客人想知道的還有一家人能不能坐在一起。","試排一桌八位"]
];
const trial=[["20","10:00","小提琴","0"],["21","14:00","鋼琴","3"],["22","17:00","合奏","1"]];
export const register=`<div class="ww-trial" id="register" data-ww-single>
 <div class="ww-practice__row">
  <h3 class="ww-hant__heading" id="register-title">今天的課表</h3>
  <button class="ww-press" type="button" id="refresh">${icon("redo") }更新名額</button>
 </div>
 <div class="ww-trial__search">
  <div class="ww-entry"><label for="search">找課程或時段</label><div class="ww-writing">${icon("search")}<input type="search" id="search" autocomplete="off" placeholder="輸入課名或時間"></div></div>
  <button class="ww-press" id="conditions" type="button" aria-controls="condition-list" aria-expanded="false">${icon("filter")}篩選</button>
 </div>
 <fieldset class="ww-choices" id="condition-list" hidden><legend>顯示時段</legend>
  ${[["all","全部"],["open","有名額"],["last","剩一位"]].map(([k,t],i)=>`<label><input type="radio" name="time" value="${k}" ${i?"":"checked"}>${t}</label>`).join("")}
 </fieldset>
 <p class="ww-hant__note" id="result-total" role="status">3 個時段</p>
 <div id="places">
 ${trial.map(([code,at,s,v],i)=>`<button type="button" data-slot="${i}" aria-haspopup="dialog" class="ww-trial__slot">
   <span class="ww-hant__no">${at}</span><span>${s}</span><span class="ww-trial__scale"><span aria-hidden="true">${Array.from({length:8},(_,n)=>`<i data-place="${n>=8-v?'open':'full'}"></i>`).join("")}</span><span data-capacity>${v==='0'?'額滿':'剩 '+v+' 位'}</span></span>${icon("forward")}
 </button>`).join("")}
 </div>
 <div id="no-slots" hidden class="ww-trial__empty"><p>沒有符合的課程，原本的條件還留著。</p>
 <button class="ww-press" id="drop-phrase" type="button">移除搜尋文字</button>
 <button class="ww-press" id="drop-filter" type="button">顯示所有時段</button>
 ${next("看下午的鋼琴課",'id="nearby"')}
 </div>
 <p class="ww-hant__note">實心代表已訂，斜線代表暫留，空格代表可訂。共 8 個位置。</p>
 <div id="register-state" role="status" class="ww-reply"></div>
 <div class="ww-practice__row">
  ${next("查這一筆暫留",'id="lookup-hold" hidden')}
  <button id="undo" type="button" class="ww-press" hidden>${icon("undo")}復原暫留</button>
  <button id="restart" type="button" class="ww-press">重設示例</button>
 </div>
 <details class="ww-trial__conditions"><summary>試試中斷和名額衝突</summary>
  <fieldset class="ww-choices"><legend>下一次按下確認時</legend>
   <label><input name="exception" type="radio" value="normal" checked>正常暫留</label>
   <label><input name="exception" type="radio" value="lost">收不到回覆</label>
   <label><input name="exception" type="radio" value="taken">名額剛被訂走</label>
  </fieldset>
  <p class="ww-hant__note">這些是示意資料。按「重設示例」可以再試一次。</p>
 </details>
</div>`;
const editor=`<dialog class="ww-docket" id="booking" aria-labelledby="reservation-title" aria-describedby="reservation-info">
  <div class="ww-docket__inside">
   <div class="ww-practice__row"><span class="ww-hant__label">操作示意</span><button class="ww-press" type="button" data-dismiss="booking" aria-label="關閉課程明細">關閉${icon("close")}</button></div>
   <h2 id="reservation-title" class="ww-hant__heading"></h2><p class="ww-hant__note" id="reservation-info"></p>
   <form id="reservation" novalidate>
    <div class="ww-entry ww-entry--step">
     <label for="quantity">暫留人數</label>
     <div class="ww-writing">
      <button type="button" data-ww-step-by="-1" aria-label="減少一位">${icon("remove")}</button>
      <input id="quantity" inputmode="numeric" type="text" data-ww-quantity data-ww-min="1" value="1" required autocomplete="off" aria-describedby="count-help">
      <button type="button" data-ww-step-by="1" aria-label="增加一位">${icon("add")}</button>
     </div>
     <p class="ww-entry__help" id="count-help" aria-live="polite"></p>
    </div>
    <button class="ww-confirm" type="submit" id="commit"><span>確認暫留</span><span class="ww-confirm__end" aria-hidden="true">${icon("confirm")}</span></button>
   </form>
   <div id="booking-notice" role="status" tabindex="-1" class="ww-reply"></div>
   <div id="reconcile" hidden>
    ${next("查原紀錄",'id="check-original"')}
    <details><summary>依時間核對</summary><p class="ww-hant__note">送出暫留 → 回覆中斷 → 等待查證。這段時間不再送出相同的要求。</p></details>
   </div>
   ${next("回課表",'id="back-register" data-dismiss="booking" hidden')}
  </div>
 </dialog>`;
const archive=`<div id="archive-preview" class="ww-trial">
 <h3 class="ww-hant__heading">從不同的名字找回同一筆</h3>
 <div class="ww-practice__row" data-ww-single role="group" aria-label="查閱方式">
  <button type="button" data-ww-toggle data-archive="exhibition" class="ww-press" aria-pressed="true">依展覽名稱</button>
  <button type="button" data-ww-toggle data-archive="artist" class="ww-press" aria-pressed="false">依創作者</button>
 </div>
 <p class="ww-trial__line" id="path" role="status">《山與海之間》　／　第 7 件展品</p>
 <p class="ww-hant__label">典藏編號　<span class="ww-hant__no">P–017</span></p>
 <p>《清晨的港口》</p><p class="ww-hant__note">舊名《渡口》，作品名稱與展覽資料皆為示意。</p></div>`;
const restaurant=`<div id="table-preview" class="ww-trial">
  <h3 class="ww-hant__heading">同樣剩下八個位子</h3>
  <div class="ww-practice__row" data-ww-single role="group" aria-label="桌位">
    <button type="button" class="ww-press" data-ww-toggle data-layout="near" aria-pressed="true">兩桌相鄰</button>
    <button type="button" class="ww-press" data-ww-toggle data-layout="apart" aria-pressed="false">隔著走道</button>
  </div>
  <div class="ww-trial__tables" id="seating" aria-hidden="true"><span>4</span><span>4</span></div>
  <p id="table-say" role="status">兩張桌子可以併起來。這一家人能坐在一起。</p></div>`;
export const work=`<section id="work" class="ww-chapter-page" tabindex="-1" aria-labelledby="cases-title">
 <div class="ww-chapter-page__inner">
  <div class="ww-chapter-page__head">${caption("04","案例片段")}<h2 id="cases-title" class="ww-hant__title">試試看，換您來判斷</h2></div>
  <p class="ww-hant__note">三個日常情境。圖與資料皆為操作示意，沒有連到任何人的系統。</p>
  <div class="ww-cuts">
   ${snippets.map(([p,source,title,detail,act],i)=>`<article class="ww-cuts__entry">
    <div class="ww-cuts__image">${plate(p,["一天的預約時段和名額刻度","兩筆待核對的紀錄","兩張相鄰的四人桌"][i])}</div>
    <p class="ww-hant__note">${source}</p><h3 class="ww-hant__sub">${title}</h3>
    <p>${detail}</p>${next(act,`data-scene="${i}" aria-expanded="false" aria-controls="experiment"`)}
   </article>`).join("")}
  </div>
  <div id="experiment" hidden tabindex="-1" class="ww-practice">
   <div class="ww-practice__row"><span class="ww-hant__label">操作示意</span><button id="close-experiment" class="ww-press" type="button">收起${icon("collapse")}</button></div>
   ${register}${archive}${restaurant}
  </div>
 </div>
</section>`;
const journal=`<section id="journal" class="ww-chapter-page" tabindex="-1" aria-labelledby="title-note"><div class="ww-chapter-page__inner">
 <div class="ww-chapter-page__head">${caption("05","工作手記")}<h2 class="ww-hant__title" id="title-note">按下確認之前</h2></div>
 <div class="ww-essay">
  <aside>
   <figure>${plate(15,"藍鯨的側面圖版")}<figcaption class="ww-hant__note">圖 02　藍鯨</figcaption></figure>
   <div class="ww-index"><div class="ww-layers" aria-hidden="true" data-ww-progress="note-text" data-ww-progress-label="position">${'<i></i>'.repeat(20)}</div><span class="ww-index__count" id="position">0%</span></div>
   <nav aria-label="手記段落"><a href="#note-text">同一份名單</a><a href="#note-two">把那句話留下</a><a href="#note-three">下次再來看</a></nav>
  </aside>
  <article class="ww-hant__prose" id="note-text" tabindex="-1">
   <p class="ww-hant__lead">試想，您正要關上店門，手機裡來了一句：「明天晚上，還有位子嗎？」</p>
   <p>您看了看明天的名單，沒有立刻回覆。下午接電話的同事在其中一列旁邊畫了一個圈。那個圈是什麼意思？</p>
   <p>您撥了一通電話。原來那位客人還要問家人幾點能到，同事答應替他留到今晚八點。</p>
   <h3 class="ww-hant__heading" id="note-two" tabindex="-1">把那句話留下</h3>
   <p>客人從 <span lang="en">LINE</span> 或 <span lang="en">WhatsApp</span> 找到您，出現在畫面上的或許只有七個字。您要回答他，卻得先知道下午的同事答應了什麼。</p>
   <blockquote>「這個位子，<em>我們已經答應誰了？</em>」</blockquote>
   <p>如果系統只記得「剩 1 位」，接班的人就得再打一通電話。把暫留的時間和原因也寫進去，同一份名單便能交到下一個人手裡。</p>
   <details class="ww-essay__note"><summary>補註　暫留和預約有什麼差別？</summary><p>在這個例子裡，暫留有截止時間。客人確認後，才把這一筆改成預約。不同團隊的做法，我們會另行核對。</p></details>
   <h3 class="ww-hant__heading" id="note-three" tabindex="-1">下次再來看</h3>
   <p>我們會想再回到櫃台，看看那個圈還在不在。要是同事依舊習慣畫它，或許還有一句話，我們沒有聽懂。</p>
   <p>可以從<a class="ww-reference" href="#work">剛才的三個情境</a>開始，或帶一件您熟悉的事來聊。</p>
   <div class="ww-practice__row"><button type="button" id="take-note" class="ww-press">${icon("copy")}複製摘要與問題</button></div>
   <p class="ww-reply" id="note-reply" role="status"></p>
   <label class="ww-entry" id="copy-note" hidden>可直接選取複製<textarea rows="4" readonly></textarea></label>
  </article>
 </div>
</div></section>`;
const contact=`<footer id="contact" class="ww-chapter-page ww-on-dark" tabindex="-1" aria-labelledby="say-title">
 <div class="ww-chapter-page__inner">
  ${caption("06","聯絡")}<h2 class="ww-hant__title" id="say-title">就從那一通電話說起</h2>
  <p class="ww-hant__lead">想不到要談什麼也沒關係。讓我們從您最近的一天開始問。</p>
  <a class="ww-reference" href="mailto:agiblida@gmail.com">agiblida@gmail.com</a>
  <div class="ww-colophon">
   <div>${flag("sm","pearl")}<p class="ww-hant__note">走路鯨魚</p></div>
   <div><span class="ww-hant__label">理性為骨，人性為聲，生命為動</span>${more("回到水面","#surface")}</div>
  </div>
 </div>
</footer>`;
const assistant=`<button type="button" class="ww-float" id="orb" aria-label="打開對話示意" aria-haspopup="dialog" aria-controls="companion" hidden><canvas aria-hidden="true" id="ball"></canvas></button>
<dialog class="ww-docket ww-docket--small" id="companion" aria-labelledby="welcome">
 <div class="ww-docket__inside">
  <div class="ww-practice__row"><canvas id="fluke" aria-hidden="true"></canvas><span class="ww-hant__label" id="welcome">對話示意</span><button class="ww-press" type="button" data-dismiss="companion" aria-label="收起對話">收起${icon("close")}</button></div>
  <div id="thread" aria-live="polite" aria-relevant="additions"><p>想聊聊工作中哪一件小事？</p></div>
  <form id="chat" autocomplete="off">
   <div class="ww-entry"><label for="message">寫下想法</label><div class="ww-writing">
    <input id="message" maxlength="150" placeholder="例如，交接時常常漏了訊息" enterkeyhint="send">${send("補上一句","send-more")}
   </div></div>
   <div class="ww-practice__row"><span class="ww-hant__note">示例只在本頁顯示</span><a class="ww-reference" id="human" href="#contact">直接找我們聊</a></div>
  </form>
 </div>
</dialog>`;
export const page=`<a class="ww-skip-link" href="#surface">跳到主要內容</a>
${rail()}
<main id="main">${hero}${service}${meeting}${work}${journal}</main>
${contact}${editor}${assistant}`;
