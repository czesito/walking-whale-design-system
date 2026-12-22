import {writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {validate,definedClasses} from "../../../scripts/validate-output.mjs";
import {lintText} from "../../../scripts/copy-lint.mjs";
import {names,ids,styles} from "../../../tools/graphics/reference/drawing.mjs";
import {descriptions,actions,sizes} from "../../../tools/graphics/reference/marks.mjs";
import {model,logic,read,file,css,license,faces,logos} from "./catalog.mjs";
import {art,stories,deck,letter,classes,join,shelf,samples,combined,keyset,code,studiesForPrint,nine,preferred} from "./proofs.mjs";

const {items,byId}=model;
const specimens=samples(logos);
function inputs(q){
 return join(q.rows,([val,title,hint])=>
  `<label class="ww-check" data-option="${val}">
    <input type="${q.many?'checkbox':'radio'}" autocomplete="off" name="${q.id}" value="${val}">
    <span><strong>${title}</strong>${hint?' <span class="ww-field__hint">'+hint+'</span>':""}</span>
  </label>`);
}
function form(q){
 const id=q.id,first=id==="route";
 const head=first?`<div class="ww-stack ww-stack--xs">
   <p class="ww-plates__index">Walking Whale　/　共用視覺語言 01</p>
   <h1 id="title-route" tabindex="-1">從圖版到按鈕</h1>
   <p>我建議把接合處的留白用在圖版和分類，操作圖示用連續的線。水線只在篇章開頭出現。先看這份搭配，想換哪一部分就挑那一組。</p>
  </div>`:
  `<div class="ww-stack ww-stack--xs">
    <div class="ww-plates__controls"><span class="ww-plates__index">${q.code}　/　${q.name}</span>
    <button type="button" class="ww-btn ww-btn--ghost ww-btn--sm" data-prev>上一題</button></div>
    <h1 id="title-${id}" tabindex="-1">${q.title}</h1><p>${q.lead}</p>
  </div>`;
 return `<section data-question="${id}" id="q-${id}" class="ww-stack" aria-labelledby="title-${id}"${first?'':' hidden'}>
  ${head}
  <div class="ww-columns">
    <div class="ww-columns__first ww-stack">
      ${specimens[id]}
    </div>
    <div class="ww-columns__second ww-stack ww-stack--sm">
      ${first?`<h2>${q.title}</h2><p class="ww-plates__caption">${q.lead}</p>`:""}
      <fieldset class="ww-fieldset">
        <legend>${q.many?"可複選":"單選"}　${first?"選擇想看的組別，或選一項整體決定":"可跳過，稍後從回覆頁補答"}</legend>
        ${inputs(q)}
      </fieldset>
      ${q.advice?`<details data-advice>
        <summary>看設計建議與理由</summary><p>${q.advice}</p>
        <button type="button" class="ww-btn ww-btn--secondary" data-adopt="${id}">採用 ${code(id,model.proposed[id])}</button>
      </details>`:""}
      <details id="memo-panel-${id}">
        <summary data-note-title>加一句備註（選填）</summary>
        <div class="ww-stack ww-stack--sm">
          <div data-held hidden class="ww-stack ww-stack--xs">
            <p class="ww-ui">選項已改變，這段備註暫時不列入回覆。若仍適用，可按「沿用」再編輯。</p>
            <div class="ww-cluster">
              <button class="ww-btn ww-btn--secondary" type="button" data-keep="${id}">沿用這段備註</button>
              <button class="ww-btn ww-btn--ghost" type="button" data-discard="${id}">刪除舊備註</button>
            </div>
          </div>
          <label for="memo-${id}" class="ww-field"><span class="ww-field__label">${q.name}的備註</span>
            <textarea rows="3" autocomplete="off" class="ww-textarea" id="memo-${id}" data-memo="${id}"></textarea>
          </label>
          <p class="ww-plates__caption">${q.change}</p>
        </div>
      </details>
      <div class="ww-plates__controls ww-plates__aside">
        <button type="button" class="ww-btn ww-btn--ghost ww-btn--sm" data-clear="${id}">取消本題勾選</button>
        <span class="ww-plates__caption" data-status></span>
      </div>
      <div class="ww-plates__controls">
        ${first?'<button type="button" class="ww-btn ww-btn--secondary" data-results>回覆摘要</button>':'<button type="button" class="ww-btn ww-btn--secondary" data-prev>上一題</button>'}
        <button type="button" class="ww-btn ww-btn--primary" data-next>下一題</button>
      </div>
    </div>
  </div>
</section>`;
}
const fallback=`<article class="ww-stack">
  <h1>從圖版到按鈕</h1>
  <p>提案採用 P2 留隙、F2 水線、M2 接面與 U1 連線。以下是靜態樣稿，圖版與紀錄均為虛構範例。</p>
  ${preferred()}
  <h2>圖版畫法</h2>
  ${nine()}
  ${["frame"].map(id=>`<h2>${byId[id].name}</h2>
    <div class="ww-grid ww-grid--3">${styles.map(v=>`<figure class="ww-illustration">${art("camera",id==="plate"?v:"b",id==="frame"?v:"a")}<figcaption>${model.label(id,v)}</figcaption></figure>`).join("")}</div>`).join("")}
  ${studiesForPrint()}
  ${join(items,q=>`<h2>${q.title}</h2><p>${q.rows.map(r=>r[1]).join("、")}</p>`)}
</article>`;
const intro={names,ids,stories,styles,sizes,deck,letter,actions,descriptions,classes};
const pieces={CSS:css,LOGO:logos.abyss,FONTS:faces,LICENSES:license,DEFS:shelf(),QUESTIONS:join(items,form),STATIC:fallback,
 REPORT_KEYS:keyset("basis","合看版本",[["draft","目前選擇"],["design","設計建議"]],"draft"),REPORT:combined(),
 CODE:[logic,`const info=${JSON.stringify(intro)};`,read("viewer.js"),read("trial.js"),read("form.js")].join("\n")};
const out=read("report.html").replace(/@@([A-Z_]+)@@/g,(_,k)=>{
  if(!Object.hasOwn(pieces,k))throw Error(k);
  return pieces[k];
}).replace(/[ \t]+$/gm,"")+"\n";
assert.ok(!/@@[A-Z_]+@@/.test(out));
assert.equal(out.match(/<style\b/g).length,1);
const target="../ww-cis-language-01.html";
const errors=[...validate(out,definedClasses(css),css),...lintText(target,out)];
if(errors.length){console.log(errors.slice(0,18));throw Error("Check the language proposal");}
if(process.argv.includes("--check"))assert.ok(read(target)===out.trim(),"Rebuild the proposal");
else writeFileSync(file(target),out);
console.log(items.length,"decisions,",ids.length*styles.length,"plates,",Buffer.byteLength(out),"bytes");
