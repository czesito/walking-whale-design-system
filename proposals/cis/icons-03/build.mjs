import {writeFileSync,readFileSync} from "node:fs";
import {model,logic,read} from "./model.mjs";
import {families,studies} from "./catalog.mjs";
import {checked,sheet} from "../../../tools/graphics/atlas.mjs";
import {logos,collect,examples,notesFor,definitions,staticReview,inspectLink} from "./display.mjs";
import {comparison} from "./compare.mjs";

const advice={
 stance:["我會先看 B04","把前腳和尾圈一起拉長，讓前腳下方留出一小段地面。和原稿比，B04 保留了頭骨與椎節，步伐卻更明顯。再跟 B05 的小步比一比。","b04","b05"],
 weight:["我會留下 B08","B08 把背脊收成六節，還看得見每節突出的稜角。再看 B11，連成弧線後縮小更清楚，但我會想念骨節。","b08","b11"],
 mix:["一個試法","以 B04 為起點，只把「原骨」換成「疏骨」。頭、腳和尾圈都不動，就能看明白肋骨由八根減到六根的差別。原骨有十三節背脊，疏骨有九節。"],
 letter:["先看 W，再看一步","我會留 P02 和 P05。P02 把腳跟藏在字的兩個低點。P05 則讓第二個 W 只剩往前踏的一筆，還可以讀成 with。","sl3","p05"],
 trace:["我會把 P11 留下來","P10 和 P11 的差別只在腳趾。P11 讓脊椎一路繞到前掌，像在地面印出一條捲起來的鯨。縮小後也可能只看到一圈骨節。","p10","p11"],
 role:["我會怎麼用","如果喜歡腳步卻不想看見人腳，我會先借 P11 的腳跟，把捲起來的尾端壓得稍平，讓 K0B 更像在地上走。","k0b","p11"],
 choice:["我的排序","我會先修 B08，再看 B04。前者縮小時還有清楚的弧顎和尾圈，後者更接近定稿的骨架。若想讓足跡成為第一眼看到的形狀，我會選 P11。","b04","b08"],
 finish:["我會保住什麼","我會先保住鯨嘴的白隙、尾圈內的空間和前腳下方的留白。字母稿則優先保住 W 的中峰，以及斜線和末筆之間的縫。"]
};
function question(q){
 const {id}=q;
 const [title,idea,left,right]=advice[id];
 const choices=q.rows.filter(([k])=>!model.codes.includes(k)&&!model.mixKeys.includes(k));
 const radios=collect(choices,([key,text])=>`<label class="ww-check" data-option="${key}">
   <input type="${q.many?"checkbox":"radio"}" name="${id}" autocomplete="off" value="${key}">
   <span><strong>${text}</strong></span>
 </label>`);
 const links=`<div class="ww-plates__controls">
   <span class="ww-plates__index">${q.name}　·　${q.many?"可複選":"單選"}</span>
   ${id==="stance"?`<button type="button" class="ww-btn ww-btn--ghost ww-btn--sm" id="open-lab">試拼一款</button>`:'<button type="button" class="ww-btn ww-btn--ghost ww-btn--sm" data-prev>上一題</button>'}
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
      <fieldset class="ww-fieldset"><legend>${(families[id]||id==="choice"||id==="mix")?"也可以選以下其中一項":q.many?"可複選，也可以先留白":"單選，也可以先留白"}</legend>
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
        ${id==="stance"?'<button type="button" class="ww-btn ww-btn--secondary" data-results>查看回覆</button>':'<button type="button" class="ww-btn ww-btn--secondary" data-prev>上一題</button>'}
        <button type="button" class="ww-btn ww-btn--primary" data-next>下一題</button>
      </div>
    </div>
  </div>
 </section>`;
}
const chunks={
 DEFS:definitions(),LOGO:logos.abyss,COMPARISON:comparison(),QUESTIONS:collect(model.items,question),
 STATIC:staticReview()+collect(model.items,q=>`<h2>${q.title}</h2><p>${q.id==="mix"?"可把頭骨、步姿、尾圈與骨節各挑一種，依序寫下。"+model.menu.controls.map(r=>r[1].join("／")).join("，"):q.rows.map(r=>r[1]).join("、")}</p>`),
 CODE:[logic,read("proof.js"),read("studio.js"),read("review.js")].join("\n")
};
const file=new URL("../ww-cis-icons-03.html",import.meta.url);
const body=read("form.html").replace(/@@([A-Z]+)@@/g,(_,name)=>{
 if(!Object.hasOwn(chunks,name))throw Error(name);
 return chunks[name];
});
const html=checked(sheet("Walking Whale　踏地與腳印 03",body),"ww-cis-icons-03.html");
if(process.argv.includes("--check")){
 if(readFileSync(file,"utf8").replace(/\r\n/g,"\n")!==html)throw Error("Regenerate the review");
}else writeFileSync(file,html);
console.log("Brand review 03",model.items.length,"questions,",studies.length,"directions,",Buffer.byteLength(html),"bytes");
