import {readFileSync,writeFileSync} from "node:fs";
import {dirname,resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {runInNewContext} from "node:vm";
import {validate,definedClasses} from "../../../scripts/validate-output.mjs";

const here=dirname(fileURLToPath(import.meta.url));
const read=name=>readFileSync(resolve(here,name),"utf8").replace(/\r\n/g,"\n").trim();
const root="../../../", old="../foundation-01/", shared="../digital-01/";
const css=read(root+"dist/ww.css");
const definitions=read("questions.js"), plates=read("plates.js");
const items=runInNewContext(definitions+"\nitems");
const choice=JSON.parse(read("choices.json"));
const selected=runInNewContext(read(old+"questions.js")+"\nitems");
const evaluate=runInNewContext(read(shared+"review/engine.js")+"\ncreateQuestionnaire")(
  selected.map(q=>({...q,options:q.options.map(([id])=>id)})));
const applied=evaluate(Object.fromEntries(selected.map(q=>[q.id,choice[q.id].option])));
if(applied.answered.length!==9)throw new Error("Check inherited survey choices");
const source=read(root+"assets/wordmark/walking-whale-wordmark-stacked.svg");
const box=source.match(/viewBox="([^"]+)"/)[1];
const groups=source.slice(source.indexOf("<g "),source.lastIndexOf("</svg>"));
const split=groups.lastIndexOf("<path ");
if(split<0 || box!=="-2 14 1524.52 610.84")throw new Error("Inspect the current mark before making a comparison");
const {trial,outlines,samples,detail}=JSON.parse(read("outlines.json"));
const trialMark=groups.slice(0,split)+'<path fill-rule="evenodd" d="'+trial+'"/></g>';
const vectors=`<svg class="ww-visually-hidden" width="0" height="0" aria-hidden="true" focusable="false"><defs>
<symbol id="mark-A" viewBox="${box}">${groups}</symbol>
<symbol id="mark-B" viewBox="${box}">${trialMark}</symbol>
${Object.entries(outlines).map(([id,d])=>'<path id="'+id+'" d="'+d+'"/>').join("")}
</defs></svg>`;
const specimens={samples,detail,inkIds:Object.keys(outlines)};
const data="const specimens="+JSON.stringify(specimens)+", choice="+JSON.stringify(choice)+";";
const colors=["pearl","abyss","tidal","bone"].map(k=>css.match(new RegExp("--ww-color-"+k+": (#[a-fA-F0-9]+);"))[1].toUpperCase());
const specs=[
 ["留白","四周各留半個骨架高。標誌寬 160 px 時，每邊 22 px。"],
 ["色彩",`珍珠白 ${colors[0]} 為底。深藍 ${colors[1]} 用於文字與引線，潮藍 ${colors[2]} 用於次要文字，骨色 ${colors[3]} 只畫裝飾細線。`],
 ["綠色","只標示狀態，並附上文字。這張校樣沒有狀態訊息。"],
 ["標題","Marcellus 400，正體。"],
 ["強調","淺底只將 people 換成潮藍。"],
 ["內文","Libre Baskerville 400。"],
 ["行距","1.62 倍。17 px 正文的行高為 27.54 px。"],
 ["註記","IBM Plex Mono 排編號、日期。Inter 排圖說。"],
 ["對齊","短標題、編號、內文和圖說起線齊左。"]
];
const table=`<div class="ww-table-wrap"><table class="ww-table"><caption>基礎識別校樣 01　／　排印條件</caption>
<thead><tr><th scope="col">項目</th><th scope="col">校樣用法</th></tr></thead>
<tbody>${specs.map(([a,b])=>'<tr><th scope="row">'+a+'</th><td>'+b+'</td></tr>').join("\n")}</tbody></table></div>`;
function question(q){
  return `<section aria-labelledby="title-${q.id}" data-question="${q.id}" id="q-${q.id}" hidden>
  <div class="ww-stack ww-stack--sm">
    <h2 id="title-${q.id}" tabindex="-1">${q.title}</h2>
    ${q.id==="focus"?'<p class="ww-sm">'+q.lead+'</p>':""}
    <fieldset class="ww-fieldset" aria-labelledby="title-${q.id} legend-${q.id}">
      <legend id="legend-${q.id}">單選　可只填備註</legend>
      <div>
        ${q.options.map(([id,title,tip])=>`<label class="ww-check" data-item="${id}" for="${q.id}-${id}">
          <input id="${q.id}-${id}" name="${q.id}" type="radio" autocomplete="off" value="${id}">
          <span><strong>${title}</strong>${tip?'<span class="ww-field__hint">'+tip+'</span>':""}</span></label>`).join("\n")}
      </div>
    </fieldset>
    <details id="note-${q.id}">
      <summary class="ww-ui">寫下想法　<span class="ww-field__hint">選填</span></summary>
      <label class="ww-field"><span class="ww-field__label">${q.name}的備註</span><textarea id="memo-${q.id}" class="ww-textarea" rows="3" autocomplete="off"></textarea></label>
    </details>
    <div data-cache hidden><div class="ww-stack ww-stack--sm">
      <label class="ww-field"><span class="ww-field__label">原選項已收起，這段備註尚未加入回覆</span><textarea class="ww-textarea" readonly rows="2"></textarea></label>
      <div class="ww-cluster"><button type="button" data-restore="${q.id}" class="ww-btn ww-btn--secondary ww-btn--sm">確認加入備註</button>
      <button type="button" data-drop="${q.id}" class="ww-btn ww-btn--ghost ww-btn--sm">捨棄暫存</button></div>
    </div></div>
  </div>
</section>`;
}
const buttons=(key,choices)=>choices.map(([id,name],i)=>`<button type="button" class="ww-btn ww-btn--sm ${key==="version"?"ww-btn--secondary":"ww-chip"}" data-${key}="${id}" aria-pressed="${!i}"><span${i?"":' class="ww-waterline__paper"'}>${name}</span></button>`).join("\n");
const manual=runInNewContext(plates+"\nmakePlates")(specimens,choice,"day",true);
const list=q=>'<h2>'+q.title+'</h2><ul>'+q.options.map(([,title,tip])=>'<li>'+title+(tip?'。'+tip:'')+'</li>').join("")+'</ul>';
const fallback=`<div class="ww-split">
  <div class="ww-stack">${manual.pair(340).art}${manual.enlarged(340)}</div>
  <div class="ww-stack">${manual.together(340,"A",220)}${list(items[0])}<p>選 A 保留原稿，答到這裡即可。選 B 可再比較 W 或字距。若想調標題，可再比較距離或大小。也可以直接寫下想法。</p>${list(items[1])}</div>
</div>
<details><summary>上一輪的九項選擇</summary>${table}</details>`;
const parts={
  CSS:css,VECTORS:vectors,LEAD:items[0].lead,STATIC:fallback,QUESTIONS:items.map(question).join("\n"),SPECS:table,
  VIEWS:buttons("view",[["pair","兩版並看"],["detail","放大字形"],["small","160 px"]]),
  VERSIONS:buttons("version",[["A","A　原字標"],["B","B　試排"]]),
  TONES:buttons("tone",[["day","淺底"],["night","反白"],["black","單黑"]]),
  DATA:data,PLATES:plates,DEFINITIONS:definitions,FLOW:read("flow.js"),ENGINE:read(shared+"review/engine.js")
};
const html=read("form.html").replace(/@@([A-Z]+)@@/g,(_,name)=>parts[name]??(()=>{throw Error(name)})()).replace(/[ \t]+$/gm,"")+"\n";
const errors=validate(html,definedClasses(css),css);
if(errors.length)throw Error(JSON.stringify(errors.slice(0,12)));
const out="../ww-cis-foundations-02.html";
if(process.argv.includes("--check")){
 if(read(out)!==html.trim())throw new Error("Rebuild "+out);
}else writeFileSync(resolve(here,out),html);
console.log("Lettering comparison ·",items.length,"questions ·",Math.round(Buffer.byteLength(html)/1024),"KiB");
