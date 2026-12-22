// Reproducible one-file proof. The form uses the existing design-system CSS.
// New typographic choices are confined to the embedded English specimens.
import {readFileSync,writeFileSync} from "node:fs";
import {validate,definedClasses} from "../../../scripts/validate-output.mjs";
import {read,tools,logo,root,engine,modules,glyphs,data} from "./catalog.mjs";
const {items,sections,evaluate,makeChoices,detail,example,combined}=tools;
const css=read(root+"dist/ww.css"), old="../foundation-01/fonts/", prior="../digital-01/fonts/";
const fileName="ww-en-typography-01.html";
const url=path=>new URL(path,import.meta.url);
const faceFiles=[
  ["Marcellus","400","normal",old+"Marcellus.ttf"],
  ["Libre Baskerville","400 700","normal",old+"Libre.ttf"],
  ["Libre Baskerville","400 700","italic",old+"LibreItalic.ttf"],
  ["Inter","400","normal",prior+"inter-400.woff2"],
  ["Inter","600","normal",prior+"inter-600.woff2"],
  ["IBM Plex Mono","400","normal",prior+"plex-400.woff2"]
].map(([family,weight,style,path])=>[family,weight,style,
  "data:font/"+path.split(".").at(-1)+";base64,"+readFileSync(url(path)).toString("base64")]);
const licenses=[old+"Marcellus",old+"Libre",prior+"Inter",prior+"Mono"].map(p=>read(p+"-OFL.txt")).join("\n\n");
const fonts=`<script id="font-licenses" type="text/plain">
${licenses}
</script>
<script>
window.typeFaces=Promise.all(${JSON.stringify(faceFiles)}.map(async([name,weight,style,src])=>{
  try{
    const f=new FontFace(name,"url("+src+")",{weight,style});
    document.fonts.add(f);
    await f.load();
    return null;
  }catch{return name;}
}));
</script>`;
function buttons(key,data){
 return data.map(([code,label],i)=>`<button type="button" class="ww-btn ww-btn--sm ww-chip" data-${key}="${code}" aria-pressed="${i===0}"><span class="${i?"ww-waterline__abyss":"ww-waterline__paper"}">${label}</span></button>`).join("\n");
}
function zoom(id){
 return `<div id="${id}-zoom" hidden>
 <div class="ww-stack ww-stack--xs">
  <div class="ww-cluster ww-cluster--between ww-cluster--sm">
    <span class="ww-field__hint" id="${id}-zoom-info"></span>
    <label class="ww-check"><input type="checkbox" id="${id}-actual" autocomplete="off"><span class="ww-sm">原寸</span></label>
  </div>
  <div class="ww-stack ww-stack--xs" id="${id}-pan" hidden>
    <label for="${id}-position" class="ww-field__label">原寸檢視　左右移動對照位置</label>
    <input type="range" id="${id}-position" min="0" max="100" value="0" step="1" autocomplete="off">
  </div>
 </div>
</div>`;
}
const n=i=>String(i).padStart(2,"0");
function option(q,opt){
 const uid=q.id+"-"+opt.id;
 return `<label for="${uid}" class="ww-stack ww-stack--xs" data-item="${opt.id}">
  <span class="ww-divider" aria-hidden="true"></span>
  <span class="ww-cluster ww-cluster--between ww-cluster--sm">
    <span class="ww-check">
      <input type="radio" name="${q.id}" value="${opt.id}" id="${uid}" autocomplete="off">
      <strong>${opt.code}　${opt.title}</strong>
    </span>
    <span class="ww-field__hint" data-value></span>
  </span>
  <span lang="en" class="ww-stack ww-stack--xs" data-sample></span>
  <span class="ww-field__hint" data-comment hidden></span>
</label>`;
}
function question(q){
 return `<section data-question="${q.id}" hidden id="q-${q.id}" aria-labelledby="qtitle">
 <div class="ww-stack ww-stack--sm">
  <fieldset class="ww-fieldset" aria-labelledby="qtitle legend-${q.id}" aria-describedby="lead">
    <legend id="legend-${q.id}">單選　可點樣字選擇</legend>
    <div data-gallery class="ww-stack ww-stack--sm">${q.options.map(o=>option(q,o)).join("\n")}</div>
    <div>
      <hr class="ww-divider">
      <label class="ww-check" data-item="other"><input type="radio" name="${q.id}" value="other" id="${q.id}-other" autocomplete="off"><span>都不合適，想另試</span></label>
      <label class="ww-check" data-item="unknown"><input type="radio" name="${q.id}" value="unknown" id="${q.id}-unknown" autocomplete="off"><span>還沒決定</span></label>
    </div>
  </fieldset>
  <details id="note-${q.id}">
   <summary class="ww-ui">寫下想法　<span class="ww-field__hint">選填，也可以只寫文字</span></summary>
   <label class="ww-field"><span class="ww-field__label">${q.name}的備註</span>
     <textarea class="ww-textarea" id="memo-${q.id}" rows="3" autocomplete="off" placeholder="例如想試兩款之間，或只保留其中一部分"></textarea>
   </label>
  </details>
  <div data-cache hidden>
    <div class="ww-stack ww-stack--xs">
    <label class="ww-field"><span class="ww-field__label">先前曾收起原選項。這段舊備註尚未列入回覆，請確認是否適用。</span>
        <textarea class="ww-textarea" readonly rows="2"></textarea></label>
      <div class="ww-cluster ww-cluster--sm"><button type="button" data-restore class="ww-btn ww-btn--secondary ww-btn--sm">確認加入備註</button>
        <button type="button" data-drop class="ww-btn ww-btn--ghost ww-btn--sm">捨棄舊備註</button></div>
    </div>
  </div>
 </div>
</section>`;
}
// The manual edition remains usable in iOS file previews and script-free readers.
// Branch-specific variations are annotated rather than treated as answers.
const defaults=makeChoices(evaluate).cfg;
const gates={
 displayTrack:"若扉頁沿用篇名，請略過本題。",displayLine:"若扉頁沿用篇名，請略過本題。",
 leadLine:"若第一段就是正文，請略過本題。",quoteLine:"若引句放在正文裡，請略過本題。",
 kickerTrack:"省去題前行時請略過。只有編號時請比較 A 與 B。",
 index:"若圖說選 13 px，請比較 B 與 C。"
};
function paper(q,i){
 const wide=!!q.wideOnly;
 const options=q.options.map(o=>{
   const v=makeChoices(evaluate,{}, {[q.id]:o.id}).cfg;
   const d=detail(q,v,wide),sample=example(q.id,v,wide?920:344,wide,"paths");
   return `<div class="ww-stack ww-stack--xs"><hr class="ww-divider">
     <strong class="ww-ui">${o.code}　${o.title}</strong><span class="ww-sm">${d}</span>
     ${sample.svg}</div>`;
 }).join("\n");
 return `<details><summary class="ww-ui">${n(i+1)}　${q.name}</summary>
 <div class="ww-stack ww-stack--sm">
  <h2>${q.title}</h2><p class="ww-sm">${gates[q.id]||""}${q.lead}</p>
  <div class="${wide?"ww-stack":"ww-grid ww-grid--3"}">${options}</div>
  <p class="ww-sm">${q.advice}</p>
 </div></details>`;
}
const fallback=`<p class="ww-sm">以下以建議值搭配，另有「都不合適」和「還沒決定」。每題單選，可另加備註。虛構故事僅供試讀。</p>
<div class="ww-split">
 <div class="ww-stack ww-stack--xs"><h2>閱讀校樣</h2>
   ${combined(defaults,354,false,"paths").svg}
 </div>
 <div class="ww-stack ww-stack--xs">${items.map(paper).join("\n")}</div>
</div>`;
const widths=[["narrow","窄版"],["wide","寬版"]];
const parts={
 CSS:css,FONTS:fonts,ENGINE:engine,MODULES:modules,DATA:data,FLOW:read("flow.js")+"\n"+read("actions.js"),
 DEFS:`<svg class="ww-visually-hidden" width="0" height="0" aria-hidden="true" focusable="false"><defs>${logo}${glyphs}</defs></svg>`,
 MANUAL:fallback,QUESTIONS:items.map(question).join("\n"),
 WIDTHS:buttons("width",widths),PROOFWIDTHS:buttons("proofwidth",widths),ZOOM:zoom("q"),PROOFZOOM:zoom("p"),
 VERSIONS:buttons("version",[["choice","我的選擇"],["default","設計建議"]])
};
const html=read("form.html").replace(/@@([A-Z]+)@@/g,(_,k)=>parts[k]??(()=>{throw Error(k)})()).replace(/[ \t]+$/gm,"")+"\n";
const errors=validate(html,definedClasses(css),css);
if(errors.length)throw Error(JSON.stringify(errors.slice(0,20)));
const target=url("../"+fileName);
if(process.argv.includes("--check")){
 if(read("../"+fileName)!==html.trim())throw Error("Rebuild "+fileName);
}else writeFileSync(target,html);
console.log("English typography ·",items.length,"decisions,",sections.length,"groups,",Buffer.byteLength(html),"bytes");
