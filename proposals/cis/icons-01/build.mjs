import {writeFileSync,readFileSync} from "node:fs";
import {model,logic,read} from "./model.mjs";
import {logos} from "../language-01/catalog.mjs";
import {collect,collection} from "../../../tools/graphics/display.mjs";
import {checked,sheet,browse,allData} from "../../../tools/graphics/atlas.mjs";
import {definitions,examples,staticReview} from "./samples.mjs";
const advice={
 seeds:"我會先修 K2。定稿裡最特別的是那一步，腳比尾巴更能說出 Walking Whale。K3 是我給 16 px 留的另一條路，空間太小時讓弧顎來辨識。K1 和既有捲尾最接近，但縮小後有機會被看成其他有殼動物。",
 tab:"我會先比較 K2 與 K3。K2 保留步姿，K3 的圓形邊界和下顎在小尺寸更穩。若覺得兩者相差太多，可以把頭像與分頁都選成 K2。",
 contexts:"我會先把水線用在觀點轉變的一刻。文章開頭可以留一件完整物件。摘要並排時，先讓人分得出每一件是什麼。沒有必要的時候，整篇都能不用水線。"
};
function question(q){
 const {id}=q,isFirst=id==="seeds";
 const choices=q.rows.filter(([k])=>!(isFirst&&model.codes.includes(k)));
 const radios=collect(choices,([key,text,sub])=>`<label class="ww-check" data-option="${key}">
      <input type="${q.many?"checkbox":"radio"}" name="${id}" autocomplete="off" value="${key}">
      <span><strong>${text}</strong>${sub?`<span class="ww-field__hint">${sub}</span>`:""}</span>
   </label>`);
 const links=`<div class="ww-plates__controls"><span class="ww-plates__index">${q.name}　·　${q.many?"可複選":"單選"}</span>
    ${isFirst?'<button type="button" class="ww-btn ww-btn--ghost ww-btn--sm" data-library="all">看本輪圖庫</button>':'<button type="button" class="ww-btn ww-btn--ghost ww-btn--sm" data-prev>上一題</button>'}
   </div>`;
 return `<section class="ww-stack" data-question="${id}" aria-labelledby="title-${id}" id="q-${id}"${isFirst?"":" hidden"}>
  <div class="ww-stack ww-stack--xs">
    ${links}
    <h1 id="title-${id}" tabindex="-1">${q.title}</h1><p>${q.lead}</p>
  </div>
  <div class="ww-columns">
   <div class="ww-columns__first">${examples[id]()}</div>
   <div class="ww-columns__second ww-stack ww-stack--sm">
    ${isFirst?`<div class="ww-stack ww-stack--xs">
      <h2>從鯨骨到一個字母</h2>
      <p class="ww-plates__caption">K1 留住尾椎的旋轉，K2 保留腳步，K3 放大弧顎。K4 只取英文首字母，K5 回到一條鯨躍出水面的姿勢。</p>
    </div>`:""}
    <fieldset class="ww-fieldset"><legend>${isFirst?"也可以選以下其中一項":q.many?"可複選，或先留白":"單選，可先留白"}</legend>${radios}</fieldset>
    ${advice[id]?`<details><summary>設計建議與理由</summary><p>${advice[id]}</p></details>`:""}
    <details id="memo-panel-${id}">
      <summary data-title>加一句備註（選填）</summary>
      <div class="ww-stack ww-stack--sm">
        <div data-held hidden class="ww-stack ww-stack--xs">
          <p>選項改了，原先的備註暫不回貼。若仍適用，可沿用後再修改。</p>
          <div class="ww-cluster"><button type="button" class="ww-btn ww-btn--secondary" data-use>沿用備註</button>
          <button type="button" class="ww-btn ww-btn--ghost" data-drop>刪除備註</button></div>
        </div>
        <label class="ww-field"><span class="ww-field__label">${q.name}的備註</span><textarea autocomplete="off" rows="3" id="memo-${id}" class="ww-textarea"></textarea></label>
        <p class="ww-plates__caption">${q.effect}</p>
      </div>
    </details>
    <div class="ww-plates__controls ww-plates__aside">
     <button type="button" class="ww-btn ww-btn--ghost ww-btn--sm" data-clear>清除本題勾選</button>
     <span data-status class="ww-plates__caption"></span>
    </div>
    <div class="ww-plates__controls">
     ${isFirst?'<button type="button" class="ww-btn ww-btn--secondary" data-results>查看回覆</button>':'<button type="button" class="ww-btn ww-btn--secondary" data-prev>上一題</button>'}
     <button type="button" class="ww-btn ww-btn--primary" data-next>下一題</button>
    </div>
   </div>
  </div>
 </section>`;
}
const chunks={DEFS:definitions(),LOGO:logos.abyss,LIBRARY:collection(),STATIC:staticReview(),QUESTIONS:collect(model.items,question),
 CODE:[logic,browse,"const info="+allData+";",read("review.js")].join("\n")};
const file=new URL("../ww-cis-icons-01.html",import.meta.url);
const body=read("form.html").replace(/@@([A-Z]+)@@/g,(_,name)=>{
 if(!Object.hasOwn(chunks,name))throw Error(name);
 return chunks[name];
});
const html=checked(sheet("Walking Whale　圖示與品牌小圖 01",body),"ww-cis-icons-01.html");
if(process.argv.includes("--check")){
 if(readFileSync(file,"utf8").replace(/\r\n/g,"\n")!==html)throw Error("Regenerate the review");
}else writeFileSync(file,html);
console.log("Offline review",model.items.length,"questions",Buffer.byteLength(html),"bytes");
