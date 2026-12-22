import {writeFileSync,readFileSync} from "node:fs";
import {model,logic,read} from "./model.mjs";
import {codes,poses,details} from "./drawings.mjs";
import {checked,sheet} from "../../../tools/graphics/atlas.mjs";
import {logos,collect,examples,notesFor,definitions,staticReview,compareBtn} from "./display.mjs";
import {comparison} from "./compare.mjs";

const guidance={
 pose:`<div class="ww-stack ww-stack--xs">
  <h2>先看前腳下的白</h2>
  <p class="ww-plates__caption">K0B 的腳收得近，尾巴在下方捲成一圈。我會把它和 B13 並排看。B13 把腳往前送了半步，頭也跟著輕輕往下。</p>
  <div class="ww-cluster">${compareBtn("k0b-d13","b13-d13","K0B 與 B13")}</div>
  <p class="ww-plates__caption">上輪的 M0111 在這裡是 B04 的姿勢配 D09 的骨節。</p>
  ${notesFor("pose")}
 </div>`,
 detail:`<div class="ww-stack ww-stack--xs">
  <h2>看每一節的凹口</h2>
  <p class="ww-plates__caption">我會先試 D10。它拉開了骨節，還保有主標誌的刻痕。D08 只借 B07 的疏密，沒有帶進仰首和短捲尾。</p>
  ${notesFor("detail")}
 </div>`,
 proof:`<p class="ww-plates__caption">這個決定只涵蓋本頁的小圖形。英文主標誌與共用圖庫維持原樣。選好後，請複製回覆貼回對話。</p>`,
 focus:`<p class="ww-plates__caption">按「對照」可以任選兩款。想讓我知道是哪兩款，可以把代號加到本題備註。</p>`
};
function question(q){
 const {id}=q;
 const gallery=id==="pose"||id==="detail";
 const choices=q.rows.filter(([k])=>!poses.includes(k)&&!details.includes(k));
 const radios=collect(choices,([key,text])=>`<label class="ww-check" data-option="${key}">
   <input type="${q.many?"checkbox":"radio"}" name="${id}" autocomplete="off" value="${key}">
   <span><strong>${text}</strong></span>
 </label>`);
 const links=`<div class="ww-plates__controls">
   <span class="ww-plates__index">${q.name}　·　${q.many?"可複選":"單選"}</span>
   ${id==="pose"?`<button type="button" class="ww-btn ww-btn--ghost ww-btn--sm" data-ref="k0b-d13" data-compare="b04-d09">回看 M0111</button>`:'<button type="button" class="ww-btn ww-btn--ghost ww-btn--sm" data-prev>上一題</button>'}
 </div>`;
 return `<section class="ww-stack" data-question="${id}" id="q-${id}" aria-labelledby="title-${id}" hidden>
  <div class="ww-stack ww-stack--xs">
    ${links}
    <h1 id="title-${id}" tabindex="-1">${q.title}</h1><p>${q.lead}</p>
  </div>
  <div class="ww-columns">
    <div class="ww-columns__first">${examples[id]()}</div>
    <div class="ww-columns__second ww-stack ww-stack--sm">
      <fieldset class="ww-fieldset"><legend>${gallery?"也可以選以下其中一項":q.many?"可複選，也可以先留白":"單選，也可以先留白"}</legend>
        ${radios}
      </fieldset>
      ${guidance[id]}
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
        ${id==="pose"?'<button type="button" class="ww-btn ww-btn--secondary" data-results>查看回覆</button>':'<button type="button" class="ww-btn ww-btn--secondary" data-prev>上一題</button>'}
        <button type="button" class="ww-btn ww-btn--primary" data-next>下一題</button>
      </div>
    </div>
  </div>
 </section>`;
}
const chunks={
 DEFS:definitions(),LOGO:logos.abyss,COMPARISON:comparison(),QUESTIONS:collect(model.items,question),
 STATIC:staticReview()+collect(model.items,q=>`<h2>${q.title}</h2><p>${q.rows.map(r=>r[1]).join("、")}</p>`),
 CODE:[logic,read("proof.js"),read("review.js")].join("\n")
};
const file=new URL("../ww-cis-icons-04.html",import.meta.url);
const body=read("form.html").replace(/@@([A-Z]+)@@/g,(_,name)=>{
 if(!Object.hasOwn(chunks,name))throw Error(name);
 return chunks[name];
});
const html=checked(sheet("Walking Whale　踏地定稿校樣 04",body),"ww-cis-icons-04.html");
if(process.argv.includes("--check")){
 if(readFileSync(file,"utf8").replace(/\r\n/g,"\n")!==html)throw Error("Regenerate the review");
}else writeFileSync(file,html);
console.log("Footfall review 04",model.items.length,"questions,",codes.length,"combinations,",Buffer.byteLength(html),"bytes");
