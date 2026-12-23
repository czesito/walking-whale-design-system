import {readFileSync} from "node:fs";
import {data,logos} from "../../../tools/graphics/offline.mjs";
import {completed} from "../reading-11/home.mjs";
import {stories} from "../home-07/story.mjs";
import {storyTitle} from "../system-08/story.mjs";
import {art,faviconLink} from "../home-06/lib.mjs";
import {sample,mark} from "../system-08/common.mjs";
export {art,faviconLink};
export const file=p=>new URL(p,import.meta.url);
export const read=p=>readFileSync(file(p),"utf8").replaceAll("\r","").trimEnd();
export const raw=p=>readFileSync(file(p));
export const safe=s=>String(s).replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;");
export const local=k=>read("../../../"+k);
export const icon=(name,size=24)=>local(`assets/graphics/actions/${name}-${size}.svg`).replace(/role="img" aria-label="[^"]*"/,'aria-hidden="true"');
export const flag=(size="",ink="abyss")=>`<span class="ww-logo-slot${size?' ww-logo-slot--sm':''}"><img class="ww-logo ww-logo--stacked${size?' ww-logo--sm':''}" src="${logos[ink]}" width="220" height="74" alt="Walking Whale"></span>`;
export const arrow=`<span class="ww-action__lead" aria-hidden="true">${icon("forward")}</span>`;
export const more=(label,href)=>`<a class="ww-action" href="${href}"><span>${label}</span>${arrow}</a>`;
export const next=(label,attrs)=>`<button type="button" class="ww-action" ${attrs}><span>${label}</span>${arrow}</button>`;
export const send=(name,id)=>`<button type="submit" id="${id}" class="ww-dispatch" aria-label="${name}" disabled>${arrow}</button>`;
export const caption=(num,name)=>`<p class="ww-hant__label"><span class="ww-hant__no">${num}</span>${name}</p>`;
const prints=[...completed.matchAll(/<svg [^>]*class="ww-print[^>]*>[^]*?<\/svg>/g)].map(m=>m[0]);
if(prints.length!==16||!prints[0].includes('data-ww-plane'))throw Error("Expected the approved plates");
export const plate=(i,desc)=>prints[i].replace(/aria-label="[^"]*"/,'aria-label="'+desc+'"');
export const names=["理念","服務","初談","案例","手記","聯絡"];
export const sections=["thought","services","conversation","work","journal","contact"];
export function rail(){
 const base=sample("chapter-nav");
 const movement=`<button type="button" class="ww-press" id="motion" aria-pressed="false">
  <svg width="28" height="22" aria-hidden="true" viewBox="0 0 28 22" fill="none" stroke="currentColor" stroke-width="1.4">
  ${[4,8,12,16,20,24].map((x,i)=>`<path d="M${x} ${[9,6,2,5,7,9][i]}V${[13,16,20,17,15,13][i]}"/>`).join("")}
  </svg><span>暫停動態</span></button>`;
 const links=`<nav class="ww-chapters__links" aria-label="頁面章節" data-ww-here="目前位置">
 <a href="#surface" data-ww-surface>回水面</a>
 ${names.map((s,i)=>`<a href="#${sections[i]}">${s}</a>`).join("")}</nav>`;
 return base.replace("data-ww-chapters","data-ww-chapters id=\"mast\"")
  .replace(/<a class="ww-chapters__brand"[^]*?<\/a>/,()=>`<a href="#surface" aria-label="Walking Whale，回水面" class="ww-chapters__brand" id="mark" hidden>
   <img class="ww-chapters__mark" alt="" width="136" height="36" src="${mark("abyss")}">
   <img class="ww-chapters__mark" data-reverse alt="" width="136" height="36" src="${mark("pearl")}"></a>${movement}`)
  .replace(/<nav [^]*?<\/nav>/,()=>links).replace(">Menu ",">選單 ").replace(">Close ",">關閉 ")
  .replace('aria-label="Chapters"','aria-label="頁面章節"').replaceAll('route-en-drawer','chapters');
}
export const hero=`<section class="ww-tide" id="surface" tabindex="-1" aria-labelledby="surface-title">
 <div class="ww-tide__stage" id="stage">
  <canvas id="ocean" tabindex="0" role="slider" aria-label="推動水面，左右方向鍵移動波峰，上下調整高度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="73"></canvas>
  <div class="ww-tide__letter" id="letter">
   <h1 id="surface-title">${flag()}</h1>
   <p class="ww-hant__heading"><span>為想走得長遠的團隊，</span><span>打造客製化 <span lang="en">AI</span> 與軟體系統</span></p>
   <form id="opening" autocomplete="off">
    <label for="first-line" class="ww-fw__visually">想跟我們聊什麼</label>
    <div class="ww-writing ww-writing--cover">
     <input id="first-line" maxlength="150" placeholder="我們還不確定該從哪裡談起" enterkeyhint="send">
     ${send("把這句話帶到對話示意","start-note")}
    </div>
    <div class="ww-tide__under"><span class="ww-hant__note" id="privacy">對話示意，內容只留在這裡</span><a class="ww-reference" href="#contact">直接聯絡</a></div>
   </form>
  </div>
  <svg id="cue" width="100%" height="100%" aria-hidden="true" focusable="false"><path d="" fill="none" stroke="currentColor" stroke-width="1"/><circle r="3.2" fill="currentColor"/><text text-anchor="middle">左右撥動水面</text></svg>
  <a class="ww-tide__down" id="dive" href="#thought">往下潛${icon("forward")}</a>
  <article id="thought" class="ww-tide__thought ww-on-dark" tabindex="-1" aria-labelledby="thought-title">
   <div class="ww-chapter-page__inner">
    ${caption("01","我們的理念")}
    <h2 class="ww-hant__display" id="thought-title"><span>先與人同行，</span><span>再著手系統</span></h2>
    <div class="ww-hant__prose">
     <p>有些事，您花了好幾年才學會，現在一眼就能判斷。</p>
     <p>讓我們陪您看一次。什麼時候，您會停下來，再問同事一句？那一句，往往決定了系統可以怎麼幫忙。</p>
     <p>我們想找願意長期合作的夥伴。工作方式改變時，我們一起調整系統。</p>
    </div>
    ${more("看看我們能做什麼","#services")}
   </div>
  </article>
 </div>
</section>`;
const levels=[
 ["對外的門面","網站、電商與預約","客人傳來一句「週五還有位子嗎？」從 LINE、WhatsApp 或官網進來的詢問，最後都需要一個可信的答覆。","品牌網站、線上預約、台灣金流、客服對話","水面上的入口，讓人問得到、訂得到。"],
 ["對內的系統","團隊每天使用的工具","接電話的人先留了位，下一班同事看得到嗎？一起理清人員的角色、資料的去向，還有那些不能省略的確認。","會員、排程、審核、權限、營運報表","水下的協作，讓交接的人看見同一件事。"],
 ["看不見的資料層","本地 AI、檢索與辨識","同一件作品可能換過好幾次名字。我們把紙本、錄音與影像整理成查得到的線索，讓團隊回到原始紀錄核對。","文字辨識、語音轉寫、內容審查、本地檢索","海床上的資料，讓每個答案都能找到出處。"]
];
export const service=`<section id="services" class="ww-chapter-page ww-on-dark" tabindex="-1" aria-labelledby="service-title"><div class="ww-chapter-page__inner">
 <div class="ww-chapter-page__head">${caption("02","服務")}<h2 class="ww-hant__title" id="service-title">一件事，三層工作</h2></div>
 <div class="ww-strata">
  <figure class="ww-sheets" data-ww-plates id="column">
   <div class="ww-sheets__art">${plate(0,"從海面到海床，依序是帆船、鯨魚和海底地形。按圖層查看服務。")}
    ${levels.map(([name],i)=>`<button type="button" class="ww-strata__pin" data-ww-pick aria-label="${name}" aria-controls="level-${i}" aria-pressed="${!i}">0${i+1}</button>`).join("")}
   </div>
   <div class="ww-sheets__controls" hidden>
    <input type="range" min="0" max="100" value="100" step="1" data-ww-gap aria-label="圖層間距">
    <button type="button" data-ww-stack="合起圖層" data-ww-separate="拆開圖層">合起圖層</button>
   </div>
   <figcaption><span class="ww-sheets__label">圖 01　沿著水深看服務</span>
    <p class="ww-sheets__note" data-ww-note role="status" aria-atomic="true"></p>
    ${levels.map(x=>`<span data-ww-caption>${x[4]}</span>`).join("")}
   </figcaption>
  </figure>
  <div class="ww-strata__levels">
   ${levels.map(([name,headline,desc,list],i)=>`<div class="ww-strata__item">
    <h3 class="ww-hant__sub"><button type="button" data-part="${i}" aria-expanded="true" aria-controls="level-${i}"><span class="ww-hant__no">0${i+1}</span><span>${headline}</span>${icon("add")}</button></h3>
    <div id="level-${i}"><p class="ww-hant__note">${name}　／　${list}</p><p>${desc}</p></div>
   </div>`).join("")}
   ${more("從一次初談開始","#conversation")}
  </div>
 </div>
</div></section>`;
const voices=[
 ["典藏","同一件作品，展出的時候換過名字。有人只記得舊名，查不到就以為我們沒收。","上一次有人用舊名字來問，您是從哪一份資料認出它的？","如果這些名字各有出處，能不能從任何一個名字找到同一件作品？"],
 ["音樂教室","系統看起來還有一個位置，可是櫃台的人都知道，要先問過老師。","您會怎麼跟明天代班的人交代這一格？","看見剩餘名額時，能不能也知道誰在等回覆？"],
 ["餐飲","客人說要八個位子。兩張四人桌都空著，我們卻不一定能接。","您剛才看了一眼座位圖，是在確認哪件事？","除了剩幾個位子，還要讓接電話的人看見哪些桌子能併？"]
];
export const meeting=`<section class="ww-chapter-page" id="conversation" tabindex="-1" aria-labelledby="meeting-title"><div class="ww-chapter-page__inner">
 <div class="ww-chapter-page__head">${caption("03","初談")}<h2 id="meeting-title" class="ww-hant__title">不知道從哪裡談起？</h2></div>
 <div class="ww-stories ww-quotes" id="voices" data-ww-stories data-ww-index data-ww-rotate="9000">
  <div class="ww-stories__tabs" aria-label="換一段初談">
   ${stories.map((x,i)=>`<button type="button" id="voice-${i}" class="ww-stories__tab" aria-controls="talk-${i}">${storyTitle({...x,title:voices[i][0]})}</button>`).join("")}
  </div>
  <div data-ww-pages aria-live="polite" aria-atomic="true">
  ${voices.map(([name,you,we,ask],i)=>`<article class="ww-stories__panel" id="talk-${i}">
    <h3 class="ww-stories__fallback">${name}</h3>
    <div class="ww-quotes__spread">
     <div><p class="ww-hant__label">夥伴說</p><blockquote>「${you}」</blockquote></div>
     <div><p class="ww-hant__label">我們問</p><blockquote>「${we}」</blockquote></div>
    </div>
    <div data-ww-seam>${plate(1,"兩條線在一個問題上會合")}</div>
    <p class="ww-hant__note">值得一起釐清的問題</p><p class="ww-hant__sub">${ask}</p>
   </article>`).join("")}
  </div>
  <div class="ww-quotes__control"><span>情境示例，可切換閱讀</span><button class="ww-press" type="button" data-ww-cycle data-ww-start="繼續輪播" data-ww-pause="暫停輪播" hidden>暫停輪播</button></div>
 </div>
</div></section>`;
