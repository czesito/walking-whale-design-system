import {readFileSync,writeFileSync} from "node:fs";
import {dirname,resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {runInNewContext} from "node:vm";
import {validate,definedClasses} from "../../../scripts/validate-output.mjs";
import {study} from "./spacing.mjs";
import {lower} from "./tail.mjs";

const here=dirname(fileURLToPath(import.meta.url));
const read=name=>readFileSync(resolve(here,name),"utf8").replace(/\r\n/g,"\n").trim();
const root="../../../", prev="../foundation-02/", shared="../digital-01/";
const css=read(root+"dist/ww.css");
const definitions=read("questions.js"), art=read("plates.js");
const items=runInNewContext(definitions+"\nitems");
const choice=JSON.parse(read(prev+"choices.json"));
const source=read(root+"assets/wordmark/walking-whale-wordmark-stacked.svg");
const whale=source.match(/<g transform="[^"]+"><path fill-rule="evenodd" d="[^"]+"\s*\/><\/g>/)?.[0];
if(!whale)throw Error("Check current skeleton");
const {trial,outlines,samples}=JSON.parse(read(prev+"outlines.json"));
const beforeD=whale.match(/ d="([^"]+)"/)[1];
const {raw,stats}=lower(beforeD);
const {vectors:letters,sets,magnification}=study(trial,stats.width);
const center=+(stats.left+stats.width/2).toFixed(6);
const revised=whale.replace(beforeD,raw);
const frame=1820;
const box=`${center-frame/2} -15 ${frame} ${frame*610.84/1524.52}`;
const resize=`translate(${center} 515.3263) scale(${magnification}) translate(-760.26 -515.3263)`;
const groups=Object.entries(sets).map(([code,s])=>{
  const line=s.dx.map((x,i)=>`<use href="#letter-${i}" x="${x}"/>`).join("");
  return `<g id="row-${code}" transform="${resize}">${line}</g>
<symbol id="mark-${code}" viewBox="${box}"><g fill="currentColor"><use href="#whale"/><use href="#row-${code}"/></g></symbol>`;
}).join("\n");
const vectors=`<svg class="ww-visually-hidden" width="0" height="0" aria-hidden="true" focusable="false"><defs>
<g id="whale" fill="currentColor">${revised}</g>
<g id="old-whale" fill="currentColor">${whale}</g>
<path id="row-before" fill-rule="evenodd" d="${trial}"/>
<symbol id="mark-before" viewBox="${box}"><g fill="currentColor"><use href="#old-whale"/><use href="#row-before"/></g></symbol>
${letters}
${groups}
${Object.entries(outlines).map(([id,d])=>'<path id="'+id+'" d="'+d+'"/>').join("")}
</defs></svg>`;
const specimens={samples,inkIds:Object.keys(outlines)};
const model={sets,stats,center,magnification,frame};
const data="const specimens="+JSON.stringify(specimens)+", choices="+JSON.stringify(choice)+", model="+JSON.stringify(model)+";";
const plates=runInNewContext(art+"\nspacingArt")(model);
const isVisual=k=>/^[BG][1-5]$/.test(k);
function question(q){
 const graphic=([id,name,tip])=>{
   const visual=isVisual(id);
   const detail=visual?`<span lang="en" class="ww-folio__media" aria-hidden="true" data-print="${id}"></span>`:"";
   return `<label class="ww-check" data-item="${id}" for="${q.id}-${id}">
      <input id="${q.id}-${id}" name="${q.id}" type="radio" autocomplete="off" value="${id}">
      <span class="ww-folio__media">
        <span class="ww-cluster ww-cluster--between ww-cluster--sm"><strong>${name}</strong>
        ${visual?'<span class="ww-field__hint" data-measure="'+id+'"></span>':""}</span>
        ${detail}
        ${tip?'<span class="'+(visual?"ww-visually-hidden":"ww-field__hint")+'">'+tip+'</span>':""}
      </span></label>`;
 };
 return `<section aria-labelledby="title-${q.id}" data-question="${q.id}" id="q-${q.id}" hidden>
  <div class="ww-stack ww-stack--sm">
    <h2 id="title-${q.id}" tabindex="-1">${q.title}</h2>
    <p class="ww-sm" data-basis></p>
    <div class="ww-cluster ww-cluster--sm" role="group" aria-label="比較方式">
      ${buttons("view",[["words","看字標"],["logo","配鯨骨"],["close","看局部"]])}
    </div>
    <fieldset class="ww-fieldset" aria-labelledby="title-${q.id} legend-${q.id}">
      <legend id="legend-${q.id}">單選　可直接點圖或只填備註</legend>
      <div>${q.options.map(graphic).join("\n")}</div>
    </fieldset>
    <details id="note-${q.id}">
      <summary class="ww-ui">寫下想法　<span class="ww-field__hint">選填</span></summary>
      <label class="ww-field"><span class="ww-field__label">${q.name}的備註</span><textarea id="memo-${q.id}" class="ww-textarea" rows="3" autocomplete="off" placeholder="${q.id==="track"?"例如想看 B2 和 B3 之間":"例如想看 G2 再近一點"}"></textarea></label>
    </details>
  </div>
</section>`;
}
function buttons(key,choices){
  return choices.map(([id,name],i)=>`<button type="button" class="ww-btn ww-btn--sm ww-chip" data-${key}="${id}" aria-pressed="${!i}"><span${i?"":' class="ww-waterline__paper"'}>${name}</span></button>`).join("\n");
}
function fixed(q){
 const track=q.id==="track";
 return `<div class="ww-stack ww-stack--sm"><h2>${q.title}</h2>
 <p class="ww-sm">${track?"固定 G3，比較五種字母間距。":"以 B2 為例，只移動兩個詞。"}</p>
 ${q.options.map(([k,name])=>{
    if(!isVisual(k))return '<p class="ww-ui">'+name+'</p>';
    const code=track?k+"G3":"B2"+k;
    return '<hr class="ww-divider"><p class="ww-field__label">'+name+'</p>'+plates.words(code,340);
 }).join("\n")}</div>`;
}
const fallback=`<div class="ww-split"><div><p class="ww-ui">建議 B3 × G2　平尾與放大字標</p>${plates.logo("B3G2",340,true)}</div>
<div><p class="ww-ui">上輪 B　原尾勢與原字高</p>${plates.logo("before",340,true)}</div></div>
<div class="ww-split">${items.map(fixed).join("\n")}</div>`;
const parts={
  CSS:css,VECTORS:vectors,STATIC:fallback,QUESTIONS:items.map(question).join("\n"),
  VERSIONS:buttons("version",[["mine","目前搭配"],["prior","上輪 B"],["rec","看建議"]]),
  TONES:buttons("tone",[["day","淺底"],["night","反白"],["black","單黑"]]),
  DATA:data,ART:art,COMBO:read(prev+"plates.js"),DEFINITIONS:definitions,FLOW:read("flow.js"),
  ENGINE:read(shared+"review/engine.js")
};
const html=read("form.html").replace(/@@([A-Z]+)@@/g,(_,name)=>parts[name]??(()=>{throw Error(name)})()).replace(/[ \t]+$/gm,"")+"\n";
const errors=validate(html,definedClasses(css),css);
if(errors.length)throw Error(JSON.stringify(errors.slice(0,12)));
const out="../ww-cis-foundations-03.html";
if(process.argv.includes("--check")){
 if(read(out)!==html.trim())throw new Error("Rebuild "+out);
}else writeFileSync(resolve(here,out),html);
console.log("Spacing comparison ·",items.length,"questions ·",Object.keys(sets).length,"pairs ·",Math.round(Buffer.byteLength(html)/1024),"KiB");
