// The questionnaire engine is supplied by the external-questionnaire skill.
// Invoke after build.mjs and export.py --review, from any directory.
import {readFileSync, writeFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {dirname, resolve} from "node:path";
import {runInNewContext} from "node:vm";
import {validate,definedClasses} from "../../../../scripts/validate-output.mjs";

const dir=dirname(fileURLToPath(import.meta.url));
const read=name=>readFileSync(resolve(dir,name),"utf8").replace(/\r\n/g,"\n").trim();
const b64=name=>readFileSync(resolve(dir,name)).toString("base64");
const output=resolve(dir,"../../ww-cis-digital-review-v1.html");
const css=read("../../../../dist/ww.css");
const spec=read("questions.js");
const items=runInNewContext(spec+"\nquestions");
const engine=read("engine.js");
const img=(name,alt)=>`<img src="data:image/jpeg;base64,${b64("proofs/"+name+".jpg")}" alt="${alt}">`;
const launch=(mode,text,cls="ww-btn--secondary")=>`<button class="ww-btn ${cls}" type="button" data-launch="${mode}" data-js hidden>${text}</button>`;
const sample=(key,mode,title,caption)=>`<figure class="ww-figure">
  <button type="button" class="ww-folio__preview" aria-label="開啟${title}" data-launch="${mode}">${img(key,title)}</button>
  <figcaption class="ww-figure__caption"><span>${title}</span>${launch(mode,caption,"ww-btn--secondary ww-btn--sm")}</figcaption></figure>`;
function share(key,name) {
  return `<figure class="ww-figure" data-tile>
  <div class="ww-figure__media">${img(key+"-1200x630",name+"橫圖")}</div>
  <div class="ww-figure__media" hidden>${img(key+"-1080x1080",name+"方圖")}</div>
  <figcaption class="ww-figure__caption"><span>${name}</span><button class="ww-btn ww-btn--secondary ww-btn--sm" data-toggle data-js type="button" aria-pressed="false" hidden>看方圖</button></figcaption>
</figure>`;
}
const pieces={
  impression:sample("open","open","Walking Whale　首頁","打開完整樣稿"),
  ending:`<div class="ww-stack">${sample("open","open","01　鯨首停留","試播 3.8 秒")}${sample("tide","tide","02　收回水線","試播 5.2 秒")}</div>`,
  tempo:`<div class="ww-cluster">${launch("open","01　鯨首停留") }${launch("tide","02　收回水線")}</div>`,
  adjust:sample("collection","work","三個領域的案例","看案例"),
  plates:`<div class="ww-stack ww-stack--sm">
    <div class="ww-folio__swatches">${["晶片","摺紙","線裝書"].map((label,i)=>`<button type="button" class="ww-folio__preview" data-launch="plate${i}" aria-label="開啟${label}圖版">${img("print-"+i,label+"與引線")}</button>`).join("")}</div>
    <div class="ww-cluster ww-cluster--sm">${launch("work","翻閱三張圖版")}${launch("note","看文章圖解")}</div>
  </div>`,
  share:`<div class="ww-stack">${share("walking-whale","珍珠白與鯨首")}${share("waterline","深藍與水面")}
    <details><summary class="ww-ui">另看三個案例與文章的分享圖</summary><div class="ww-stack">
    ${share("ee-source","電子零件")}${share("tisdc","設計競賽")}${share("wucheng-tang","宗族典藏")}${share("a-table-for-six","文章圖解")}
    </div></details></div>`,
  signature:sample("signature","signature","深藍片尾","播放 3 秒"),
  next:`<div class="ww-cluster">${launch("open","重看完整官網")}${launch("note","看互動文章")}</div>`
};
const question=q=>`<section id="q-${q.id}" data-question="${q.id}" aria-labelledby="title-${q.id}">
  <div class="ww-split">
    <div class="ww-stack ww-stack--sm">
      <h2 tabindex="-1" id="title-${q.id}">${q.title}</h2>
      <p class="ww-ui" id="lead-${q.id}">${q.lead}</p>
      ${pieces[q.id]}
    </div>
    <div class="ww-stack ww-stack--sm">
      <fieldset class="ww-fieldset" aria-labelledby="title-${q.id} type-${q.id}" aria-describedby="lead-${q.id}">
        <legend id="type-${q.id}">${q.multi?"可複選":"單選"}</legend>
        <div>${q.options.map(([id,label,hint])=>`<label class="ww-check"><input type="${q.multi?'checkbox':'radio'}" name="${q.id}" value="${id}" autocomplete="off"><span>${label}${hint?' <span class="ww-field__hint">'+hint+'</span>':''}</span></label>`).join("\n        ")}</div>
      </fieldset>
      <details id="details-${q.id}">
        <summary class="ww-ui">補充想法或另寫答案　<span class="ww-sm">選填</span></summary>
        <label class="ww-field">
          <span class="ww-field__label">${q.name}的備註</span>
          <textarea class="ww-textarea" id="memo-${q.id}" autocomplete="off" rows="3" placeholder="可以只寫這裡"></textarea>
        </label>
      </details>
      <div id="restore-${q.id}" hidden>
        <div class="ww-stack ww-stack--xs"><span class="ww-field__hint">原本的選項已收起，先前的備註也暫時保留。請確認內容再放回。</span>
        <div><button type="button" class="ww-btn ww-btn--secondary ww-btn--sm" data-restore="${q.id}">查看先前的備註</button></div>
        <div hidden data-draft><label class="ww-field"><span class="ww-field__label">暫存備註，未列入回覆</span><textarea class="ww-textarea" readonly rows="3"></textarea></label><button type="button" class="ww-btn ww-btn--secondary ww-btn--sm" data-use="${q.id}">確認加入備註</button></div>
        </div>
      </div>
      <details><summary class="ww-sm">這題會影響什麼？</summary><p class="ww-ui">${q.decision}</p></details>
    </div>
  </div>
</section>`;
const content={
  CSS:css,ENGINE:engine,SPEC:spec,CLIENT:read("client.js"),QUESTIONS:items.map(question).join("\n"),
  SITE:b64("../../ww-cis-digital-v1.html"),SIGN:b64("../motion/Walking-Whale-Signature.html")
};
const html=read("template.html").replace(/@@([A-Z]+)@@/g,(_,id)=>content[id])+"\n";
const issues=validate(html,definedClasses(css),css);
if (issues.length) throw new Error(JSON.stringify(issues.slice(0,8)));
if (process.argv.includes("--check")) {
  if (read(output)!==html.trim()) throw Error("Stale review. Rebuild with node review/build.mjs");
} else writeFileSync(output,html);
console.log("Review · "+items.length+" questions · "+Math.round(Buffer.byteLength(html)/1024)+" KiB");
