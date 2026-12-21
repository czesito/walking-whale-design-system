// Build one self-contained questionnaire with the existing Walking Whale styles.
import {readFileSync,writeFileSync} from "node:fs";
import {dirname,resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {runInNewContext} from "node:vm";
import {validate,definedClasses} from "../../../scripts/validate-output.mjs";
import {manual} from "./manual.mjs";
const here=dirname(fileURLToPath(import.meta.url));
const read=name=>readFileSync(resolve(here,name),"utf8").replace(/\r\n/g,"\n").trim();
const b64=name=>readFileSync(resolve(here,name)).toString("base64");
const root="../../../",base="../digital-01/",prior=base+"fonts/";
const css=read(root+"dist/ww.css"),definitions=read("questions.js");
const items=runInNewContext(definitions+"\nitems");
const mark=read(root+"assets/wordmark/walking-whale-wordmark-stacked.svg");
const box=mark.match(/viewBox="([^"]+)"/)[1];
const logo=`<svg class="ww-visually-hidden" width="0" height="0" aria-hidden="true" focusable="false"><defs>
<symbol id="master" viewBox="${box}">${mark.slice(mark.indexOf("<g "),mark.lastIndexOf("</svg>"))}</symbol>
</defs></svg>`;
const faces=[
 ["Cormorant Garamond",500,"normal",prior+"cormorant-500.woff2"],
 ["Cormorant Garamond",500,"italic",prior+"cormorant-500i.woff2"],
 ["Cormorant Garamond",600,"normal",prior+"cormorant-600.woff2"],
 ["Source Serif 4",400,"normal",prior+"source-400.woff2"],
 ["Inter",400,"normal",prior+"inter-400.woff2"],
 ["Inter",600,"normal",prior+"inter-600.woff2"],
 ["IBM Plex Mono",400,"normal",prior+"plex-400.woff2"],
 ["Libre Baskerville","400 700","normal","fonts/Libre.ttf"],
 ["Libre Baskerville","400 700","italic","fonts/LibreItalic.ttf"],
 ["Marcellus",400,"normal","fonts/Marcellus.ttf"],
].map(([name,wt,style,file])=>[name,String(wt),style,"data:font/"+file.split(".").pop()+";base64,"+b64(file)]);
const licenses=[prior+"Garamond",prior+"Source",prior+"Inter",prior+"Mono","fonts/Marcellus","fonts/Libre"].map(k=>read(k+"-OFL.txt")).join("\n\n");
const fonts=`<script type="text/plain" id="font-licenses">\n${licenses}\n</script>
<script>
window.sampleFonts=Promise.all(${JSON.stringify(faces)}.map(async([name,weight,style,url])=>{
  try {
    const f=new FontFace(name,'url('+url+')',{weight,style});
    document.fonts.add(f);
    await f.load();
    return null;
  } catch {return name;}
}));
</script>`;
function schemes(group){
 return `<div class="ww-cluster ww-cluster--sm" role="group" aria-label="校樣底色">
  ${[["day","淺底"],["night","反白"],["black","單黑"]].map(([key,title],i)=>`<button type="button" class="ww-btn ww-btn--sm ww-chip" data-tone="${key}" data-group="${group}" aria-pressed="${i===0}">${title}</button>`).join("\n  ")}
</div>`;
}
const logoControl=`<div class="ww-stack ww-stack--sm">
  ${schemes("logo")}
  <div class="ww-figure__media"><div class="ww-stack" id="mark-test" lang="en"></div></div>
  <div class="ww-cluster ww-cluster--between ww-cluster--sm">
    <span id="measure" class="ww-sm" aria-live="polite">試看 B，尚未選擇</span>
    <label class="ww-check"><input id="guides" type="checkbox" checked autocomplete="off"><span>看基準線</span></label>
  </div>
</div>`;
const measurement=`<details>
    <summary class="ww-sm">H 怎麼量？</summary>
    <p class="ww-sm">H 從鯨骨最高點量到腳尖，不含英文。標誌寬 160 px 時，H 約 42.5 px。每一側的留白都向上取整，從原始圖稿邊界往外量。單黑只供螢幕比較，紙本要另做實印。</p>
  </details>`;
const extra={
  palette:`<details><summary class="ww-ui">查看色碼和文字對比</summary>
  <div class="ww-stack ww-stack--sm">
    <div class="ww-stack" id="palette-key" lang="en"></div>
    <div class="ww-sm" id="contrast"></div>
    <p class="ww-sm">骨色用於裝飾。淺藍、沉積米色和骨色都不在珍珠白上單獨承載文字或必要資訊。</p>
  </div></details>`,
  green:`<details><summary class="ww-ui">查看綠色色碼和使用界線</summary><div class="ww-stack" id="green-key" lang="en"></div>
    <div class="ww-sm" id="green-contrast"></div></details>`
};
const description=(q,id,label,tip,plate)=>`<label class="${plate?"ww-card ww-card--plain":"ww-check"}" for="${q.id}-${id}" data-item="${id}">
  ${plate?' <span class="ww-stack" data-study="'+id+'" lang="en" aria-hidden="true"></span><span class="ww-check">':''}
  <input type="radio" id="${q.id}-${id}" name="${q.id}" value="${id}" autocomplete="off">
  <span><strong>${label}</strong>${tip?'<span class="ww-field__hint">'+tip+'</span>':''}</span>
  ${plate?'</span>':''}
</label>`;
function choices(q){
 const plate=q.id!=="clear", wide=["axis","palette","stress"].includes(q.id);
 return `<fieldset class="ww-fieldset" aria-labelledby="title-${q.id} select-${q.id}" aria-describedby="lead-${q.id}">
   <legend id="select-${q.id}">單選　可只填備註</legend>
   <div ${plate?'class="ww-grid ww-grid--'+(wide?2:3)+'"':''} data-options>
     ${q.options.map(([id,label,tip])=>description(q,id,label,tip,plate)).join("\n     ")}
   </div>
   <div>
     ${q.other?description(q,"other",q.other,"",false):""}
     ${description(q,"unknown","還沒決定","",false)}
   </div>
 </fieldset>`;
}
function question(q){
 const head=`<div class="ww-stack ww-stack--sm">
  <h2 id="title-${q.id}" tabindex="-1">${q.title}</h2>
  <p class="ww-ui" id="lead-${q.id}">${q.lead}</p>
  <p class="ww-field__hint" data-basis hidden></p>
  ${extra[q.id]||""}
 </div>`;
 const content=q.id==="clear"?`<div class="ww-split">
 <div class="ww-stack">${head}${logoControl}</div>
 <div class="ww-stack ww-stack--sm">${choices(q)}${measurement}</div>
 </div>`:head+choices(q);
 return `<section id="q-${q.id}" data-question="${q.id}" aria-labelledby="title-${q.id}" hidden>
 <div class="ww-stack">
  ${content}
  <div class="ww-stack ww-stack--sm">
    <details id="note-${q.id}">
      <summary class="ww-ui">另寫想法　<span class="ww-field__hint">選填</span></summary>
      <label class="ww-field"><span class="ww-field__label">${q.name}的備註</span><textarea class="ww-textarea" id="memo-${q.id}" autocomplete="off" rows="3" placeholder="可以只填這裡"></textarea></label>
    </details>
    <div data-cache hidden><div class="ww-stack ww-stack--sm">
      <label class="ww-field"><span class="ww-field__label">原選項已收起，這段備註尚未加入回覆</span><textarea class="ww-textarea" readonly rows="2"></textarea></label>
      <div class="ww-cluster"><button type="button" data-restore="${q.id}" class="ww-btn ww-btn--secondary ww-btn--sm">確認加入備註</button>
      <button type="button" data-drop="${q.id}" class="ww-btn ww-btn--ghost ww-btn--sm">捨棄暫存</button></div>
    </div></div>
    <details><summary class="ww-sm">設計師建議與判斷依據</summary><div class="ww-stack ww-stack--sm">
      <p class="ww-ui" data-advice>${q.tip}</p>
      <p class="ww-sm">${q.intent}</p></div>
    </details>
  </div>
 </div>
</section>`;
}
const link=(url,label)=>`<a class="ww-link" href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const sources=`<p>${link("https://www.wiley.com/en-us/shop/graphic-design/designing-brand-identity-a-comprehensive-guide-to-the-world-of-brands-and-branding-6th-edition-p-9781119984818","Wheeler 與 Meyerson《Designing Brand Identity》第六版")}把識別設計、初步試樣和接觸點開發分階段處理。${link("https://www.afa.gov.tw/cht/index.php?act=download&amp;ids=30144","農糧署的品牌手冊規劃（PDF，第 2 頁）")}也區分基本規範與應用規範。</p>
<p>${link("https://brand.mit.edu/logos-marks/mit-logo","MIT 的標誌使用規範")}示範以標誌自身的尺度說明留白。這份校樣採用 Walking Whale 自己的骨架高度和既有最小值。</p>
<p>${link("https://identity.stanford.edu/design-elements/color/","Stanford 的色彩指引")}區分主色和輔助色，並示範顏色面積如何改變調性。${link("https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html","W3C 的文字對比說明")}用於檢查一般尺寸的螢幕文字。校樣中的色碼和計算結果取自 Walking Whale 原色盤。</p>
<p>${link("https://brand.berkeley.edu/visual-identity/typography/","UC Berkeley 的字體指引")}說明襯線和無襯線的分工。${link("https://www.pentagram.com/work/mit-technology-review","Pentagram 的 MIT Technology Review 案例")}把正文與技術性註記分開處理。</p>
<p>新增比較字款可查閱 ${link("https://github.com/google/fonts/tree/main/ofl/librebaskerville","Libre Baskerville")} 與 ${link("https://github.com/google/fonts/tree/main/ofl/marcellus","Marcellus")} 的原始資料。前者有正斜體，後者只有正體。</p>`;
const fallback=manual(items,JSON.parse(read("letters.json")),css);
const parts={CSS:css,LOGO:logo,FONTS:fonts,DEFINITIONS:definitions,ART:read('studies.js'),CLIENT:read('flow.js'),ENGINE:read(base+'review/engine.js'),QUESTIONS:items.map(question).join("\n"),PROOFMODES:schemes("combo"),SOURCES:sources,STATIC:fallback};
const html=read('form.html').replace(/@@([A-Z]+)@@/g,(_,name)=>parts[name]??(()=>{throw new Error(name)})()).replace(/[ \t]+$/gm,"")+"\n";
const errors=validate(html,definedClasses(css),css);
if(errors.length)throw Error(JSON.stringify(errors.slice(0,12)));
const to="../ww-cis-foundations-01.html";
if(process.argv.includes("--check")){
 if(read(to)!==html.trim())throw new Error("Rebuild "+to);
}else writeFileSync(resolve(here,to),html);
console.log("Foundation proof ·",items.length,"questions ·",Math.round(Buffer.byteLength(html)/1024),"KiB");
