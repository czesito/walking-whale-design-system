import {readFileSync,writeFileSync} from "node:fs";
import {validate,definedClasses} from "../../../scripts/validate-output.mjs";
import {groups,plate,geometry} from "./selected.mjs";
const read=path=>readFileSync(new URL(path,import.meta.url),"utf8").replace(/\r\n/g,"\n").trim();
const first="../foundation-02/", css=read("../../../dist/ww.css");
const {outlines,samples}=JSON.parse(read(first+"outlines.json"));
const glyphs=Object.entries(outlines).map(([id,d])=>'<path id="'+id+'" d="'+d+'"/>').join("");
const vectors=`<svg class="ww-visually-hidden" width="0" height="0" aria-hidden="true" focusable="false">
<defs>${groups}
${glyphs}</defs></svg>`;
const selections=[
  ["adopt","可以，就用 B5 × G3 定稿","以這款完整組合更新英文主標誌。"],
  ["refine","還想微調","在備註寫下想調整的地方。"],
  ["hold","還沒決定","先保留這款校樣。"]
];
const answers=selections.map(([id,t,d])=>`<label class="ww-check" for="answer-${id}">
  <input type="radio" name="decision" id="answer-${id}" value="${id}" autocomplete="off">
  <span><strong>${t}</strong><span class="ww-field__hint">${d}</span></span></label>`).join("\n");
const buttons=(key,rows)=>rows.map(([k,t],i)=>`<button class="ww-btn ww-btn--sm ww-chip" type="button" aria-pressed="${i===0}" data-${key}="${k}"><span class="${i?"ww-waterline__abyss":"ww-waterline__paper"}">${t}</span></button>`).join("\n");
const data={...geometry,choices:JSON.parse(read(first+"choices.json")),specimens:{samples,inkIds:Object.keys(outlines)},
  options:Object.fromEntries(selections.map(([id,t])=>[id,t]))};
const parts={CSS:css,VECTORS:vectors,ANSWERS:answers,
  ENGINE:read("../digital-01/review/engine.js"),DATA:"const {width,height,origin,choices,specimens,options}="+JSON.stringify(data)+";",
  PLATE:plate.toString().replace("${title}","Walking Whale · B5 × G3"),
  TYPES:read(first+"plates.js"),FLOW:read("flow.js"),
  STATIC:plate(420,336,"day",false,true)+plate(420,336,"night",false,true),
  TONES:buttons("tone",[["day","淺底"],["night","反白"],["black","單黑"]]),
  SIZES:buttons("size",[["full","完整標誌"],["small","160 px"],["types","排印合看"]])
};
const html=read("form.html").replace(/@@([A-Z]+)@@/g,(_,k)=>parts[k]??(()=>{throw Error(k)})()).replace(/[ \t]+$/gm,"")+"\n";
const errors=validate(html,definedClasses(css),css);
if(errors.length)throw Error(JSON.stringify(errors.slice(0,12)));
const file="../ww-cis-foundations-04.html";
if(process.argv.includes("--check")){
  if(read(file)!==html.trim())throw Error("Rebuild the proof");
}else writeFileSync(new URL(file,import.meta.url),html);
console.log("B5 × G3 ·",Buffer.byteLength(html),"bytes");
