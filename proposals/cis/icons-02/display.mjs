import {readFileSync} from "node:fs";
import {data,logos} from "../../../tools/graphics/offline.mjs";
import {collect,keys,mast} from "../../../tools/graphics/display.mjs";
import {letters} from "./letters.mjs";
import {slash} from "./slash.mjs";
import {whales} from "./whales.mjs";
import {sizes} from "./drawing.mjs";
import {families,studies,captions} from "./catalog.mjs";
export {logos,collect,keys,mast};
export const art={...slash,...letters,...whales};
const legacy=data("image/png",readFileSync(new URL("../icons-01/reference/walking-whale-favicon-16.png",import.meta.url)));
export const byKey=Object.fromEntries(studies.map(r=>[r[0],r]));
export const code=k=>k.toUpperCase();
export const name=k=>code(k)+"　"+byKey[k][1];
export function definitions(){
 return collect(studies,([k,,,,cx,cy,scale])=>{
   const drawings=collect(sizes,n=>`<g id="drawing-${k}-${n}">${art[k](n)}</g>`);
   const crops=collect([32,64],n=>`<g id="round-${k}-${n}">
    <circle cx="50" cy="50" r="49.1" fill="currentColor" fill-opacity=".065" stroke="currentColor" stroke-opacity=".25" stroke-width="1.3"/>
    <g transform="translate(50 50) scale(${scale}) translate(-${cx} -${cy})"><use href="#drawing-${k}-${n}"/></g>
   </g>`);
   return drawings+crops+`<g id="pixel-${k}"><use href="#drawing-${k}-16"/></g>`;
 });
}
export const mark=(k,n,w=n,round=false,tag="")=>`<svg ${tag} aria-hidden="true" focusable="false" width="${w}" height="${w}" viewBox="0 0 100 100"><use href="#${round?"round":"drawing"}-${k}-${n}"/></svg>`;
export const big=(k,n=64,tag="")=>`<svg class="ww-engraving" viewBox="-14 -14 128 128" aria-hidden="true" focusable="false"><use ${tag} href="#drawing-${k}-${n}"/></svg>`;
const round=(k)=>`<span class="ww-stack ww-opener--center" data-circles hidden>
  <svg width="64" height="116" viewBox="0 0 64 116" aria-hidden="true">
   ${mark(k,64,64,true,'x="0" y="6"')}${mark(k,32,32,true,'x="16" y="78"')}
  </svg></span>`;
export const night=()=>`<label class="ww-check"><input type="checkbox" autocomplete="off" data-night><span class="ww-field__label">反白</span></label>`;
const input=(id,k,kind)=>`<input type="${kind}" name="${id}" aria-label="${name(k)}" value="${k}" autocomplete="off">`;
const sizeControls=()=>`<div class="ww-plates__controls">
 ${keys("原稿和頭像","lens",[[64,"64 px"],[32,"32 px"],[16,"16 px"],["round","頭像"]],64)}${night()}
</div>`;
const ballot=(id,k)=>`<label class="ww-folio__preview" data-option="${k}">
 <span class="ww-plates__specimen">
  <span class="ww-btn--block" data-ground>
   <span class="ww-stack ww-btn--block" data-raw>${big(k,64,`data-lens="${k}"`)}</span>${round(k)}
  </span>
  <span class="ww-check">${input(id,k,"checkbox")}<span class="ww-field__label"><strong>${code(k)}</strong>${byKey[k][1]}</span></span>
 </span>
</label>`;
export const tileGrid=(q)=>{
 const {id}=q,entries=families[id];
 return `<div class="ww-stack ww-stack--xs">
  ${sizeControls()}
  <div class="ww-folio__swatches" role="group" aria-label="${q.name}候選">
    ${collect(id==="curl"?entries.slice(1):entries,([k])=>ballot(id,k))}
  </div>
  ${id==="curl"?`<label class="ww-folio__preview" data-option="k0">
    <span class="ww-plates__controls ww-container">
     <span class="ww-check">${input(id,"k0","checkbox")}<span class="ww-field__label"><strong>K0　原版</strong>沿用現行圖形</span></span>
     <span data-ground><span data-raw>${mark("k0",64,96,false,'data-original')}</span>${round("k0")}</span>
    </span>
  </label>`:""}
  <p data-size-note class="ww-plates__caption">放大檢視 64 px 稿。點圖可複選，切換檢視不會改答。</p>
 </div>`;
};
export function contextTab(k,tag=""){
 return `<span class="ww-plates__control" lang="en">
  ${k==="k0"?`<img width="16" height="16" data-old-png alt="" src="${legacy}"><span data-old-ink hidden>${mark(k,16)}</span>`:mark(k,16,16,false,tag)}
  <span class="ww-sm">Walking Whale</span>
 </span>`;
}
export const inspectLink=(k,ref="k4",label="並排看")=>`<button class="ww-btn ww-btn--secondary ww-btn--sm" type="button" data-compare="${k}" data-ref="${ref}" aria-label="${label}，左圖 ${name(ref)}，右圖 ${name(k)}">${label}</button>`;
const peers={sl1:"k4",sl2:"sl1",sl3:"sl4",sl4:"sl3",sl5:"sl2",sl6:"ww5",sl7:"sl1",sl8:"sl7",sl9:"k4b",
 ww1:"ww2",ww2:"ww1",ww3:"ww6",ww4:"ww8",ww5:"sl6",ww6:"ww3",ww7:"ww4",ww8:"ww4",ww9:"sl9",
 k4:"sl1",k4a:"k4",k4b:"k4",k0a:"k0",k0b:"k0",k0c:"k0",k0:"k0a"};
export const notesFor=id=>`<details>
  <summary>逐款看設計思路</summary>
  <div class="ww-stack">
    ${collect(families[id],([k,zh,en,idea])=>`<div class="ww-stack ww-stack--xs ww-plates__aside">
      <div class="ww-plates__controls"><strong>${name(k)}</strong>${inspectLink(k,peers[k],"與 "+code(peers[k])+" 比較")}</div><p>${idea}</p>
    </div>`)}
  </div>
 </details>`;
const avatar=()=>`<div class="ww-stack ww-stack--sm">
  <div class="ww-plates__controls">${keys("頭像範圍","crop",[["circle","圓形"],["square","方形"]],"circle")}${night()}</div>
  <div class="ww-stack ww-stack--xs">${collect(studies,([k])=>`<label class="ww-folio__preview" data-option="${k}">
   <span class="ww-container ww-plates__controls">
    <span class="ww-check">${input("avatar",k,"radio")}<span class="ww-field__label"><strong>${code(k)}</strong>${byKey[k][1]}</span></span>
    <span class="ww-cluster ww-cluster--lg" data-ground>${collect([32,64],n=>mark(k,n,n,true,`data-crop="${k}"`).replace(`height="${n}" viewBox="0 0 100 100"`,`height="${n*1.25}" viewBox="0 -12.5 100 125"`))}</span>
   </span>
  </label>`)}</div>
  <p class="ww-plates__caption">左圖 32 px，右圖 64 px。淡圈只標示裁切範圍。頭像全按 CSS 像素排印。</p>
 </div>`;
export const tabChoice=k=>`<label class="ww-folio__preview" data-option="${k}">
 <span class="ww-plates__controls ww-container">
  <span class="ww-check">${input("tab",k,"radio")}<span class="ww-field__label">${code(k)}</span></span>
  <span class="ww-plates__control" data-ground>${contextTab(k)}
   <span class="ww-stack">${mark(k,16,48,false,`data-zoom="${k}"`)}</span>
  </span>
 </span>
</label>`;
const tab=()=>`<div class="ww-stack ww-stack--sm">
 <div class="ww-plates__controls">${keys("右側放大檢視","detail",[["vector","向量"],["pixels","1 倍像素"]],"vector")}${night()}</div>
 <p class="ww-plates__caption" data-detail-guide></p>
 <div class="ww-stack ww-stack--xs" id="tab-favourites">${collect(["k4",...studies.map(r=>r[0]).filter(k=>k!=="k4")],tabChoice)}</div>
 <details id="tab-rest"><summary id="rest-title">其餘分頁稿</summary><div class="ww-stack ww-stack--xs" id="tab-more"></div></details>
 <p class="ww-plates__caption">K0 的淺底原寸和像素檢視用現行 PNG，其餘向量用各款的 16 px 原稿。上方「對照」可以任選兩款細看。</p>
</div>`;
const meaning=()=>`<div class="ww-stack">
 <figure class="ww-illustration">
   <div class="ww-plates__native">${collect(["sl1","sl2","sl8"],k=>`<div class="ww-stack ww-stack--xs">${big(k)}<span class="ww-plates__index">${name(k)}</span></div>`)}</div>
   <figcaption class="ww-illustration__caption">同一道斜線，分別像標點、平行的一筆和一根肋骨。</figcaption>
 </figure>
 <div class="ww-plates__aside ww-stack ww-stack--sm">
   <span class="ww-plates__index">英文寫法範例</span>
   <div lang="en" class="ww-reading ww-stack ww-stack--sm"><h2>W/</h2><div class="ww-prose"><p>Field notes <em>w/</em> sketches</p></div></div>
   <p class="ww-plates__caption">小寫的 w/ 可以讀成 with。這是一種可能的聯想，是否採用由您決定。</p>
 </div>
</div>`;
const finish=()=>`<div class="ww-stack ww-stack--sm">
  <div class="ww-plates__controls"><span class="ww-plates__index">本輪搭配　·　範例</span>${night()}</div>
  <div class="ww-plates__family ww-stack ww-stack--sm" data-ground>
    <div class="ww-container ww-stack ww-stack--sm">
      <div class="ww-cluster ww-cluster--lg" id="final-head">
        ${mark("k4",64,64,true,'id="head-sample"')}
        <div class="ww-stack ww-stack--xs" lang="en"><strong>Walking Whale</strong><span class="ww-sm">Design system</span></div>
      </div>
      <div class="ww-plates__aside ww-plates__controls" id="final-tab">
        ${contextTab("k4",'id="tab-sample"')}${mark("k4",16,48,false,'id="tab-close"')}
      </div>
      <div id="final-empty" class="ww-sm" hidden>目前還沒有指定款式。可以回前面圈選，也能直接留備註。</div>
    </div>
  </div>
  <div class="ww-stack ww-stack--xs">
    <strong id="your-head"></strong><strong id="your-tab"></strong><p class="ww-plates__caption" id="your-pair"></p>
  </div>
  <button class="ww-btn ww-btn--secondary" type="button" id="see-pair">放大這組搭配</button>
 </div>`;
export const examples={slash:tileGrid,roman:tileGrid,sea:tileGrid,curl:tileGrid,avatar,tab,meaning,finish};
export const staticReview=()=>collect(Object.keys(families),id=>`<section class="ww-stack">
 <h2>${captions[id]}</h2><div class="ww-plates__native">${collect(families[id],([k])=>`<div class="ww-stack ww-stack--xs">${big(k)}<strong>${name(k)}</strong></div>`)}</div>
 ${collect(families[id],([k,,,idea])=>`<div class="ww-stack ww-plates__aside ww-stack--xs">
 <div class="ww-plates__controls"><strong>${name(k)}</strong>${mark(k,32,32,true)}${contextTab(k)}</div>
 <p>${idea}</p></div>`)}
 </section>`);
