import {logos} from "../../../tools/graphics/offline.mjs";
import {collect,keys,mast} from "../../../tools/graphics/display.mjs";
export const signature=mast(logos.abyss,"Key visual","Study 02");
export const routes=[["A","A 水面"],["AD","A＋D 下潛"]];
export const stops=[["0","水面"],[".46","途中"],["1","主張"]];
const lights=[["veil","D1 透光"],["vault","D2 線拱"],["shoal","D3 淺水"]];
const hints=[["hand","H1 箭頭"],["pull","H2 引線"],["type","H3 文字"]];
const energy=[["tide","M1 收斂"],["surge","M2 慢游"],["drift","M3 微動"]];
const c=[["0","待命"],["1","收到訊息"],["2","回覆中"]];
const groups={route:routes,under:lights,hint:hints,life:energy,friction:stops,presence:c};
export const names=JSON.stringify(groups);
export const routeKeys=keys("試走哪條路","track",routes,"AD");
export const stepKeys=keys("直接到這一段","depth",stops,"0");
const button=(label,props,kind="ghost")=>`<button type="button" class="ww-btn ww-btn--${kind} ww-btn--sm" ${props}>${label}</button>`;
const tips={
 route:["我會先精修 A＋D","海面上的變化是人親手造成的。當讀者潛過自己剛推過的浪，亮處仍在那個位置。這個細節把互動和主張連在一起。A 較快讀到重點，適合篇幅短的場合。"],
 under:["我偏好 D1 的光","D1 的光束跟著浪峰，最容易察覺剛才的手勢還在。D2 比較像一張刻版，保留的線最多。D3 回到亮紙上，和日常文件最接近。這三張都從同一片水面延伸下去。"],
 hint:["我會把提示放在浪上","H1 讓人看見可以推動的地方。H2 借用自然史圖版的引線。H3 先把兩個動作講明白，代價是第一眼多讀一句話。"],
 life:["把慣性留給水","M1 是我的首選。手先移動，浪跟著靠近，慢慢停在新的位置。開始讀字以後，起伏的幅度約減半。標題和內文的起線一直留在原處。"],
 friction:["水面、閱讀與日常靜稿","這一輪只試從互動到主張的距離。A 的遠近依內容調整，圖版、標誌和字體維持原規格。快速回訪時可以直接按「主張」，無須先推動浪。"],
 presence:["讓 C 在對話時轉向人","平時看得出尾鰭。訊息一到，整圈肋線轉向對方。回覆時略微展開。三個狀態共用同一件線雕，也各自有文字說明。這件作品留在這一頁，沒有放進首頁。"]
};
function artPane(id){
 const first=groups[id][0][0],isC=id==="presence";
 const label=isC?"對話形象練習":"移動浪峰";
 const buttons=keys("只切換試看，不會填答",id,groups[id],id==="route"?"AD":first);
 const direction=id==="route"||id==="under"||id==="life";
 const touch=isC?'role="img"':`role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="72"`;
 return `<div class="ww-stack ww-stack--sm" id="sample-${id}">
  <div class="ww-plates__controls">${buttons}${button("暫停","data-pause")}</div>
  <canvas id="art-${id}" class="ww-engraving" width="800" height="500" ${touch} aria-label="${label}" aria-describedby="caption-${id}"></canvas>
  <div class="ww-plates__controls">
    ${direction?keys("在同一畫面換段落","step-"+id,stops,"1"):isC?keys("觀看底色","colour",[["paper","珍珠白"],["ink","深藍"]],"paper"):'<span class="ww-plates__index">Walking Whale　/　02</span>'}
    ${isC?button("看一次轉身","id='perform'","secondary"):button("到全幅試","data-open","secondary")}
  </div>
  ${isC?`<div class="ww-plates__test ww-plates__aside" lang="en">
    <div><canvas class="ww-engraving" id="small-c" aria-hidden="true" width="96" height="72"></canvas></div>
    <span id="small-label">Waiting for a message</span>
  </div>`:""}
  <p class="ww-plates__caption" id="caption-${id}" ${isC?'aria-live="polite"':""}></p>
  ${id==="life"?'<p class="ww-plates__caption" id="life-notice" hidden>目前已暫停。按「播放」可比較持續的動態，或用上方按鈕逐款試看。</p>':""}
  <details>
   <summary>${tips[id][0]}</summary>
   <p>${tips[id][1]}</p>
  </details>
  ${id==="route"?`<details id="prints">
    <summary>日常靜稿仍用 A，看看遠近</summary>
    <div class="ww-stack ww-stack--sm">
     <canvas class="ww-engraving" id="quiet" role="img" aria-label="長標題與導言，A 拉遠"></canvas>
     <p class="ww-plates__caption">長標題和一段導言，讓水面退遠。</p>
     <canvas class="ww-engraving" id="close" role="img" aria-label="短標題，A 靠近"></canvas>
     <p class="ww-plates__caption">只有一行短標，讓浪靠近。兩張都沿用 A，這一項已確定。</p>
    </div>
  </details>`:""}
  ${isC?'<p class="ww-plates__caption">小樣示範放在狀態文字旁的尺寸。這裡不收發訊息。品牌頭像與分頁小圖沿用定稿。</p>':`<details data-plate>
    <summary>留下這一刻</summary>
    <div class="ww-stack ww-stack--xs">
      <p class="ww-plates__caption">把位置與試看設定記到本題備註，或存下不含回答的 PNG。手機也可以長按下面的圖片。</p>
      <div class="ww-cluster">${button("加入備註","data-attach","secondary")}${button("下載圖片","data-save")}</div>
      <p role="status" class="ww-plates__caption" data-pin-note></p>
      <img class="ww-engraving" data-still alt="本題目前畫面" hidden>
    </div>
   </details>`}
 </div>`;
}
export function question(q){
 const {id}=q;
 const rows=collect(q.rows,([k,text])=>`<label class="ww-check" data-option="${k}">
  <input autocomplete="off" type="${q.many?"checkbox":"radio"}" name="${id}" value="${k}"><span><strong>${text}</strong></span>
 </label>`);
 return `<section class="ww-stack" data-question="${id}" id="q-${id}" aria-labelledby="title-${id}" hidden>
  <div class="ww-stack ww-stack--xs">
    <div class="ww-plates__controls">
     <span class="ww-plates__index">${q.name}　·　${q.many?"可複選":"單選"}</span>
     ${id==="route"?'<span class="ww-plates__caption">切換試看不會代填答案</span>':button("上一題","data-prev")}
    </div>
    <h1 id="title-${id}" tabindex="-1">${q.title}</h1>
    <p>${q.lead}</p>
  </div>
  <div class="ww-columns">
   <div class="ww-columns__first">${artPane(id)}</div>
   <div class="ww-columns__second ww-stack ww-stack--sm">
     <fieldset class="ww-fieldset"><legend>${q.many?"可複選，也可以先留白":"單選，也可以先留白"}</legend>
      ${rows}
     </fieldset>
      <details id="memo-panel-${id}">
        <summary data-title>加一句備註（選填）</summary>
        <div class="ww-stack ww-stack--sm">
          <div data-held hidden class="ww-stack ww-stack--xs">
            <p>選項已改，舊備註暫時不回貼。若仍適用，請先沿用再修改。</p>
            <div class="ww-cluster">
             <button type="button" class="ww-btn ww-btn--secondary" data-use>沿用備註</button>
             <button type="button" class="ww-btn ww-btn--ghost" data-drop>刪除備註</button>
            </div>
          </div>
          <label class="ww-field"><span class="ww-field__label">${q.name}的備註</span><textarea autocomplete="off" rows="3" id="memo-${id}" class="ww-textarea"></textarea></label>
          <p class="ww-plates__caption">${q.effect}</p>
        </div>
      </details>
      <div class="ww-plates__controls ww-plates__aside">
       <button class="ww-btn ww-btn--ghost ww-btn--sm" type="button" data-clear>清除本題勾選</button>
       <span class="ww-plates__caption" data-status></span>
      </div>
      <div class="ww-plates__controls">
        ${id==="route"?'<button type="button" class="ww-btn ww-btn--secondary" data-results>查看回覆</button>':'<button type="button" class="ww-btn ww-btn--secondary" data-prev>上一題</button>'}
        <button type="button" class="ww-btn ww-btn--primary" data-next>下一題</button>
      </div>

   </div>
  </div>
 </section>`;
}
