import {writeFileSync,readFileSync} from "node:fs";
import {model,logic,read} from "./model.mjs";
import {families,studies} from "./catalog.mjs";
import {checked,sheet} from "../../../tools/graphics/atlas.mjs";
import {logos,collect,examples,notesFor,definitions,staticReview,inspectLink} from "./display.mjs";
import {comparison} from "./compare.mjs";

const advice={
 slash:["斜線能不能單獨讀出來","我會先拿 SL1 和 SL7 比。SL1 最容易直接讀成 W/，SL7 在下端收尖，跟主標誌的弧顎有一點呼應。想看更大膽的變化，再比較 SL6 和 SL8。","sl1","sl7"],
 roman:["兩個字母的距離","我會先修 WW3。第一個 W 寫到一半，筆就走到下一行，兩個字用同一筆交代了步伐。WW6 則保住單 W 的輪廓，像在右上角藏了一個小字。","ww3","ww6"],
 sea:["讓人晚一點看見鯨","WW8 把第二個字的兩端拉成尾鰭。我會讓它跟直筆的 WW4 並排。若喜歡 K4 的穩定，可先看 K4A 的斜切口和 K4B 的尾椎。","ww4","ww8"],
 curl:["從下顎開始","K0A 延續原版的弧度，最能保住熟悉感。K0B 把腳放回來，讓「走路」更明確。K0C 抬起頭後很有動勢，但也比較容易讓人聯想到其他海洋生物。","k0","k0a"],
 avatar:["先看輪廓","把畫面稍微拿遠。圓形裡最容易被削掉的是抬高的斜線或 W 的外角。這裡已分別調整位置，讓筆尖留在圓內。","k4","sl7"],
 tab:["小字的判斷","我會先拿 K4 和 SL1 比。在正常閱讀距離下，斜線要跟 W 分得開。若它們黏成一筆，頭像和分頁可以選不同版本。","k4","sl1"],
 meaning:["可能的讀法","有些字母組合先讓人認出寫法，後來才有意義。這裡不預設斜線一定要代表某個詞。"],
 finish:["關於下一次校樣","如果頭像和分頁選了不同款，可以先比對兩個 W 的中峰、左右筆畫的粗細和最後一筆的角度。這三處接近，大小兩款就比較容易被認成同一家。"]
};
function question(q){
 const {id}=q;
 const [title,idea,left,right]=advice[id];
 const choices=q.rows.filter(([k])=>!model.codes.includes(k));
 const radios=collect(choices,([key,text])=>`<label class="ww-check" data-option="${key}">
   <input type="${q.many?"checkbox":"radio"}" name="${id}" autocomplete="off" value="${key}">
   <span><strong>${text}</strong></span>
 </label>`);
 const links=`<div class="ww-plates__controls">
   <span class="ww-plates__index">${q.name}　·　${q.many?"可複選":"單選"}</span>
   ${id==="slash"?`<button type="button" class="ww-btn ww-btn--ghost ww-btn--sm" data-compare="sl1" data-ref="k4">跟 K4 比較</button>`:'<button type="button" class="ww-btn ww-btn--ghost ww-btn--sm" data-prev>上一題</button>'}
 </div>`;
 return `<section class="ww-stack" data-question="${id}" id="q-${id}" aria-labelledby="title-${id}" hidden>
  <div class="ww-stack ww-stack--xs">
    ${links}
    <h1 id="title-${id}" tabindex="-1">${q.title}</h1><p>${q.lead}</p>
  </div>
  <div class="ww-columns">
    <div class="ww-columns__first">${examples[id](q)}</div>
    <div class="ww-columns__second ww-stack ww-stack--sm">
      ${families[id]?`<div class="ww-stack ww-stack--xs"><h2>${title}</h2>
       <p class="ww-plates__caption">${idea}</p>
       <div class="ww-cluster">${inspectLink(right,left,left.toUpperCase()+" 與 "+right.toUpperCase()+" 對照")}</div>
       ${notesFor(id)}</div>`:""}
      <fieldset class="ww-fieldset"><legend>${(families[id]||id==="avatar"||id==="tab")?"也可以選以下其中一項":q.many?"可複選，也可以先留白":"單選，也可以先留白"}</legend>
        ${radios}
      </fieldset>
      ${families[id]?"":`<details><summary>${title}</summary><p>${idea}</p>${left?inspectLink(right,left,left.toUpperCase()+" 與 "+right.toUpperCase()+" 對照"):""}</details>`}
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
        ${id==="slash"?'<button type="button" class="ww-btn ww-btn--secondary" data-results>查看回覆</button>':'<button type="button" class="ww-btn ww-btn--secondary" data-prev>上一題</button>'}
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
const file=new URL("../ww-cis-icons-02.html",import.meta.url);
const body=read("form.html").replace(/@@([A-Z]+)@@/g,(_,name)=>{
 if(!Object.hasOwn(chunks,name))throw Error(name);
 return chunks[name];
});
const html=checked(sheet("Walking Whale　W/、雙 W 與捲尾 02",body),"ww-cis-icons-02.html");
if(process.argv.includes("--check")){
 if(readFileSync(file,"utf8").replace(/\r\n/g,"\n")!==html)throw Error("Regenerate the review");
}else writeFileSync(file,html);
console.log("Brand review 02",model.items.length,"questions,",studies.length,"directions,",Buffer.byteLength(html),"bytes");
