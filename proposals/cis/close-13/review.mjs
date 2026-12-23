import {sheet,checked} from "../../../tools/graphics/atlas.mjs";
import {data} from "../../../tools/graphics/offline.mjs";
import {faviconLink} from "../home-06/lib.mjs";
import {key,each,logo,icon,rule} from "../first-meeting-04/ui.mjs";
import {system} from "../system-08/common.mjs";
import {bar,result} from "../transfer-12/form.mjs";
import {writeFileSync,readFileSync} from "node:fs";
import {logic,model} from "./model.mjs";
import {report,openAudit,sampleType,sampleMark,ruler} from "./ledger.mjs";
import {read} from "./inventory.mjs";
const {items,phases,reviewTitle}=model;
const taskbar=bar.replace("側欄、轉介與共用系統","CIS 結案盤點").replace("　/　12","　/　13")
 .replace(/id="count">[^<]*/,'id="count">0 / '+items.length)
 .replace('<div class="ww-fw__group ww-fw__group--end">',`<div class="ww-fw__group ww-fw__group--end">${key("回去填答",'data-audit-close id="from-audit" hidden',"nav ww-fw__nav--key")}`);
const slidePlates=[
 ["base","原稿","原稿使用 Cormorant Garamond，標題一行。"],
 ["both","換字","維持原句，標題在 Marcellus 下變兩行。紅框是引擎的警告，內容區比可用高度多出 17 到 18 px。"],
 ["fit","修短","保留新字體，把標題寫短。兩個瀏覽器都通過，沒有縮小內容。"]
];
const slideComparison=`<div class="ww-fw__stack ww-fw__stack--tight"><div class="ww-fw__flow" role="group" aria-label="簡報排版試驗">
${each(slidePlates,([id,title])=>key(title,`data-proof="${id}" aria-controls="compare-${id}" aria-pressed="${id==="both"}"`,"nav"))}</div>
${each(slidePlates,([id,title,caption])=>`<figure class="ww-fw__stack ww-fw__stack--tight" id="compare-${id}" ${id==="both"?"":"hidden"}>
<img src="${data("image/png",readFileSync(new URL("slide-"+id+".png",import.meta.url)))}" width="610" alt="英文簡報第 11 頁，${title}的版面">
<figcaption class="ww-fw__aside">${caption}</figcaption></figure>`)}
<p class="ww-fw__aside">實測英文簡報第 11 頁。比較只在瀏覽器中進行，原稿未改。</p></div>`;
const plates={
 route:ruler,clients:sampleMark,type:sampleType,
 slides:slideComparison,
 papers:`<div class="ww-fw__stack ww-fw__stack--tight"><span class="ww-fw__cap" lang="en">PAPERS　 /　 A4</span><p>公司介紹、初談、提案封面、合作章節、決議、報價、表頭、簽署。</p><p class="ww-fw__aside">英文合樣的 Papers 可逐頁翻看。到 Proposal 切換封面。</p></div>`,
 channels:`<div class="ww-fw__stack ww-fw__stack--tight"><span class="ww-fw__cap" lang="en">SOURCE　 /　 COPY</span><p>目前分支有 33 個元件和 11 個版型。本次看得到的技能副本仍有 30 個元件和 8 個版型。</p></div>`
};
function question(q,i){
 const id=q.id;
 return `<section hidden id="q-${id}" class="ww-fw__question ww-fw__frame" data-question="${id}" aria-labelledby="title-${id}">
   <div class="ww-fw__intro ww-fw__stack">
    <div class="ww-fw__axis">
     <span class="ww-fw__aside"><strong data-at></strong>　${phases[q.phase]}　·　${q.many?"可複選":"單選"}</span>
     ${i?key(icon("back")+" 上一題","data-prev","plain"):openAudit("打開盤點報告")}
    </div>
    ${i?"":`<div class="ww-rv__title">${logo(true)}<span>CIS 結案盤點　13</span></div>`}
    <h1 id="title-${id}" tabindex="-1">${q.title}</h1>
    <p>${q.lead}</p>
   </div>
   ${rule}
   <div class="ww-fw__answers">
    <div class="ww-fw__stack">
     ${plates[id]||""}
     <aside class="ww-fw__stack ww-fw__stack--tight"><strong>我的建議</strong><p>${q.note}</p></aside>
     ${i?openAudit("查核對照與清單"):""}
     ${i?"":'<p class="ww-fw__aside">可跳答。離線填寫，關閉前請複製回覆。</p>'}
    </div>
    <div class="ww-fw__stack">
     <fieldset><legend>${q.name}　·　${q.many?"可複選":"單選"}</legend>
     ${each(q.rows,([k,name,desc])=>`<div data-row="${k}"><label class="ww-fw__option" data-option="${k}">
      <input type="${q.many?"checkbox":"radio"}" name="${id}" value="${k}" autocomplete="off">
      <span class="ww-pick09">${name}<small>${desc}</small></span>
      </label></div>`)}
     </fieldset>
     <details id="memo-panel-${id}">
      <summary data-title>加一句備註（選填）</summary>
      <div data-held hidden><p>選項或適用條件有變。這段話暫不回貼，請確認是否沿用。</p>
       <div class="ww-fw__flow">${key("沿用備註","data-use","link")}${key("刪除備註","data-drop","link")}</div>
      </div>
      <label class="ww-fw__field">${q.name}的備註<textarea rows="4" id="memo-${id}" autocomplete="off"></textarea></label>
     </details>
     <div class="ww-fw__axis">${key("清除本題勾選","data-clear","plain")}<span data-status class="ww-fw__aside" aria-live="polite"></span></div>
     ${rule}
     <div class="ww-fw__axis">${i?key(icon("back")+" 上一題","data-prev","plain"):key("查看回覆","data-results","link")}
      ${key("下一題","data-question-next","button")}
     </div>
    </div>
   </div>
 </section>`;
}
const flow=read("../transfer-12/flow.js")
 .replace('if(mode==="flow")displayTrial();else{tests.hidden=true;}','')
 .replace(/if\(variants\[id\]\)syncChip\(id,null\);else if\(id==="scope"\)arrange\(\);/g,"")
 .replace(/^  if\((variants\[id\]|id==="scope")\).*$/gm,"");
if(/displayTrial|syncChip|arrange\(/.test(flow))throw Error("Unexpected flow dependency");
const staticQuestions=`<noscript><div class="ww-fw__frame ww-fw__intro ww-fw__stack"><h1>CIS 結案盤點</h1>
<p>您可以直接閱讀下方報告與題目。在瀏覽器開啟檔案可以勾選和複製回答。</p>
${each(items,q=>`<details><summary>${q.title}</summary><p>${q.lead}</p><ul>${each(q.rows,r=>`<li>${r[1]}。${r[2]}</li>`)}</ul></details>`)}
</div></noscript>`;
const body=`${taskbar}
<main id="main" tabindex="-1">${staticQuestions}
 <div id="flow" hidden>${each(items,question)}</div>
 ${report()}
 ${result}
</main>
<script>${system}</script>
<script>
(()=>{"use strict";
${logic}
${flow}
${read("view.js")}
})();
</script>`;
// Both comparison fonts are local subsets already shipped in the early proof.
const basePath="../digital-01/fonts/";
const comparisonFonts=data("text/css",[
 ["Cormorant Garamond",500,"cormorant-500"],["Source Serif 4",400,"source-400"]
].map(([family,weight,name])=>`@font-face{font-family:"${family}";src:url("${data("font/woff2",readFileSync(new URL(basePath+name+".woff2",import.meta.url)))}") format("woff2");font-weight:${weight};font-style:normal;font-display:swap}`).join("\n"));
const licenses=["Garamond","Source"].map(n=>read(basePath+n+"-OFL.txt")).join("\n");
const content=sheet(reviewTitle,body,"ww-fieldwork ww-entrance ww-revisit ww-impressions ww-controls09 ww-controls ww-review11 ww-review12","zh-Hant")
 .replace("</head>",()=>`<link rel="stylesheet" href="${comparisonFonts}">\n${faviconLink}\n</head>`)
 .replace('<script type="text/plain" id="notices">',()=>'<script type="text/plain" id="notices">\n'+licenses+"\n");
const name="ww-cis-review-13.html";
const html=checked(content,name);
const path=new URL("../"+name,import.meta.url);
if(process.argv.includes("--check")){
 if(readFileSync(path,"utf8").replaceAll("\r","")!==html)throw Error("Rebuild "+name);
}else writeFileSync(path,html);
console.log(name,Buffer.byteLength(html),"bytes");
