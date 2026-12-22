import {logos} from "../../../tools/graphics/offline.mjs";
import {collect,keys,mast} from "../../../tools/graphics/display.mjs";
import {art as prior} from "../icons-02/display.mjs";
import {elements,axes,assemblies} from "./parts.mjs";
import {relief} from "./relief.mjs";
import {prints} from "./prints.mjs";
import {families,studies,captions,mixes,controls,fit,past} from "./catalog.mjs";
export {logos,collect,keys,mast};
export const byKey=Object.fromEntries(studies.map(r=>[r[0],r]));
export const code=k=>k.toUpperCase();
export const name=k=>code(k)+"　"+byKey[k][1];
const use=k=>`<use href="#${k}"/>`;
const place=(key,[cx,cy,scale],inside)=>`<g id="drawing-${key}" transform="translate(50 50) scale(${scale}) translate(-${cx} -${cy})">${inside}</g>`;
export const art={...relief,...prints,...Object.fromEntries(past.slice(1).map(([k])=>[k,prior[k](64)]))};
export function definitions(){
 // Only proposals B01–06 and K0B are assembled from the four interchangeable
 // parts. There is exactly one drawing per candidate, including at 16 px.
 const pieces=collect(axes,key=>collect(elements[key],(s,i)=>`<g id="piece-${key}-${i}">${s}</g>`));
 const recipes=collect(mixes,m=>place("m"+m,fit(m),collect([0,3,1,2],i=>use("piece-"+axes[i]+"-"+m[i]))));
 const fixed=collect(studies,([k,,,,...box])=>assemblies[k]?
  `<g id="drawing-${k}">${use("drawing-m"+assemblies[k])}</g>`:place(k,box,art[k]));
 const views=collect([...studies.map(r=>r[0]),...mixes.map(m=>"m"+m)],k=>`<g id="round-${k}">
 <circle cx="50" cy="50" r="49.1" fill="currentColor" fill-opacity=".065" stroke="currentColor" stroke-opacity=".25" stroke-width="1.3"/>
 ${use("drawing-"+k)}</g><g id="pixel-${k}">${use("drawing-"+k)}</g>`);
 return pieces+recipes+fixed+views;
}
export const mark=(k,n,round=false,tag="")=>`<svg ${tag} aria-hidden="true" focusable="false" width="${n}" height="${n}" viewBox="0 0 100 100">${use((round?"round-":"drawing-")+k)}</svg>`;
export const big=(k,tag="")=>`<svg class="ww-engraving" viewBox="-6 -6 112 112" aria-hidden="true" focusable="false"><use ${tag} href="#drawing-${k}"/></svg>`;
export const night=()=>`<label class="ww-check"><input type="checkbox" autocomplete="off" data-night><span class="ww-field__label">反白</span></label>`;
export const inspectLink=(k,ref="k0b",label="並排看")=>`<button class="ww-btn ww-btn--secondary ww-btn--sm" type="button" data-compare="${k}" data-ref="${ref}" aria-label="${label}，左圖 ${name(ref)}，右圖 ${name(k)}">${label}</button>`;
export const contextTab=(k,tag="")=>`<span class="ww-plates__control" lang="en">${mark(k,16,false,tag)}<span class="ww-sm">Walking Whale</span></span>`;
const input=(id,k,kind)=>`<input type="${kind}" name="${id}" aria-label="${name(k)}" value="${k}" autocomplete="off">`;
const sizeControls=()=>`<div class="ww-plates__controls">
 ${keys("小圖檢視","lens",[["large","放大"],["round","頭像"],["tab","16 px"]],"large")}${night()}
</div>`;
const ballot=(id,k)=>`<label class="ww-folio__preview" data-option="${k}">
 <span class="ww-plates__specimen">
  <span class="ww-btn--block" data-ground>
   <span class="ww-stack ww-btn--block" data-size="large">${big(k)}</span>
   <span class="ww-stack ww-opener--center" data-size="round" hidden>
    <svg width="64" height="116" viewBox="0 0 64 116" aria-hidden="true">
     ${mark(k,64,true,'x="0" y="6"')}${mark(k,32,true,'x="16" y="78"')}
    </svg>
   </span>
   <span class="ww-stack" data-size="tab" hidden>${mark(k,16)}</span>
  </span>
  <span class="ww-check">${input(id,k,"checkbox")}<span class="ww-field__label"><strong>${code(k)}</strong>${byKey[k][1]}</span></span>
 </span>
</label>`;
const tileGrid=q=>`<div class="ww-stack ww-stack--xs">
 ${sizeControls()}
 <div class="ww-folio__swatches" role="group" aria-label="${q.name}候選">${collect(families[q.id],([k])=>ballot(q.id,k))}</div>
 <p data-size-note class="ww-plates__caption">點圖可複選，切換檢視不會改答。</p>
 ${["stance","weight"].includes(q.id)?`<div class="ww-plates__controls ww-plates__aside">
  <span class="ww-plates__control"><span data-ground>${mark("k0b",64)}</span><strong class="ww-sm">K0B　原稿</strong></span>
  ${inspectLink(q.id==="stance"?"b04":"b08","k0b",q.id==="stance"?"對照 B04":"對照 B08")}</div>`:""}
</div>`;
const peers={b01:"k0b",b02:"b04",b03:"b01",b04:"k0b",b05:"b04",b06:"b04",b07:"b01",b08:"b04",b09:"b08",b10:"b07",b11:"b08",b12:"b11",
 p01:"k4a",p02:"p01",p03:"p02",p04:"sl2",p05:"sl3",p06:"p05",p07:"p08",p08:"p09",p09:"p11",p10:"p11",p11:"k0b",p12:"p11"};
export const notesFor=id=>`<details>
 <summary>逐款看設計思路</summary>
 <div class="ww-stack">
  ${collect(families[id],([k,zh,en,idea])=>`<div class="ww-stack ww-stack--xs ww-plates__aside">
    <div class="ww-plates__controls"><strong>${name(k)}</strong>${inspectLink(k,peers[k],"與 "+code(peers[k])+" 比較")}</div><p>${idea}</p>
  </div>`)}
 </div>
</details>`;
const parts=()=>`<div class="ww-stack ww-stack--sm">
 <div class="ww-plates__controls">
  <label class="ww-plates__control"><span class="ww-field__label">起點</span>
   <select class="ww-select" id="start" autocomplete="off">${collect(Object.keys(assemblies),k=>`<option value="${k}">${name(k)}</option>`)}</select>
  </label>${night()}
 </div>
 <div class="ww-stack ww-stack--xs" data-ground>
  <svg class="ww-engraving" viewBox="0 0 480 216" id="lab-art" role="img" aria-label="起點與目前的組合">
   <path d="M240 8V208" stroke="currentColor" stroke-opacity=".23" fill="none"/>
   <g transform="translate(20 8) scale(2)"><use id="from" href="#drawing-k0b"/></g>
   <g transform="translate(260 8) scale(2)"><use id="live" href="#drawing-m0000"/></g>
  </svg>
  <div class="ww-plates__controls ww-container">
   <span class="ww-sm" id="from-name">K0B　原稿</span>
   <span class="ww-plates__control"><strong class="ww-sm" id="live-id"></strong>${mark("k0b",32,true,'id="live-32"')}${mark("k0b",16,false,'id="live-16"')}</span>
  </div>
 </div>
 <div class="ww-stack ww-stack--xs">
  ${collect(controls,([label,opts],i)=>`<div class="ww-plates__controls">
   <strong class="ww-sm">${label}</strong>${keys(label,"axis"+i,opts.map((v,j)=>[String(j),v]),"0")}
  </div>`)}
 </div>
 <p id="live-caption" role="status" class="ww-plates__caption"></p>
 <div class="ww-cluster">
  <button class="ww-btn ww-btn--secondary" type="button" id="keep-mix">加入候選</button>
  <button class="ww-btn ww-btn--secondary" type="button" id="look-mix">放大對照</button>
  <button class="ww-btn ww-btn--ghost" type="button" id="from-reset">回到起點</button>
 </div>
 <div id="mix-saved" class="ww-stack ww-stack--sm" hidden>
  <h2>已留的組合</h2><div class="ww-stack ww-stack--xs" id="saved-mixes"></div>
 </div>
</div>`;
const poolLine=k=>`<label class="ww-folio__preview" data-option="${k}">
 <span class="ww-container ww-plates__controls">
  <span class="ww-check">${input("choice",k,"radio")}<span class="ww-field__label"><strong>${code(k)}</strong>${byKey[k][1]}</span></span>
  <span class="ww-plates__control" data-ground>${mark(k,16)}${collect([32,64],n=>mark(k,n,true,`data-crop="${k}"`).replace(`height="${n}" viewBox="0 0 100 100"`,`height="${n*1.25}" viewBox="0 -12.5 100 125"`))}</span>
 </span>
</label>`;
const choice=()=>`<div class="ww-stack ww-stack--sm">
 <div class="ww-plates__controls">${keys("頭像範圍","crop",[["circle","圓形"],["square","方形"]],"circle")}${night()}</div>
 <div class="ww-stack ww-stack--xs" id="favourites">${collect(studies.slice(0,-5),([k])=>poolLine(k))}</div>
 <details id="past"><summary>再看 W/ 四款與 K4A 斷鋒</summary>
  <div class="ww-stack ww-stack--xs">${collect(past.slice(1),([k])=>poolLine(k))}</div>
 </details>
 <p class="ww-plates__caption">淡圈只標示裁切範圍。上方「對照」可以任選兩款細看。</p>
</div>`;
const role=()=>`<div class="ww-stack ww-stack--sm">
 <div class="ww-plates__controls"><span class="ww-plates__index">腳印與踏地</span>${night()}</div>
 <div class="ww-plates__native">${collect([0,1,2],i=>`<div class="ww-stack ww-stack--xs">
   <span data-ground class="ww-stack">${big("k0b",`data-role-view="${i}"`)}</span>
   <strong class="ww-sm" data-role-name="${i}"></strong>
 </div>`)}</div>
 <div class="ww-stack ww-stack--xs" id="role-links"></div>
 <p class="ww-plates__caption" id="role-guide"></p>
</div>`;
const finish=()=>`<div class="ww-stack ww-stack--sm">
 <div class="ww-plates__controls"><strong id="your-head"></strong>${night()}</div>
 <div id="chosen-mark" class="ww-plates__family ww-stack ww-stack--sm" data-ground>
  <div class="ww-container ww-stack ww-stack--sm">
   <div class="ww-cluster ww-cluster--lg">
    ${mark("k0b",64,true,'id="head-sample"')}
    <div class="ww-stack ww-stack--xs" lang="en"><strong>Walking Whale</strong><span class="ww-sm">Design system</span></div>
   </div>
   <div class="ww-plates__aside ww-plates__controls">${contextTab("k0b",'id="tab-sample"')}${mark("k0b",32,false,'id="small-sample"')}</div>
   <svg class="ww-engraving" viewBox="0 0 480 216" role="img" aria-label="左為原稿放大，右為十六像素模擬">
    <path d="M240 8V208" stroke="currentColor" stroke-opacity=".23" fill="none"/>
    <g transform="translate(20 8) scale(2)"><use id="final-form" href="#drawing-k0b"/></g>
    <g transform="translate(260 8) scale(2)"><use id="final-pixel" href="#pixel-k0b"/></g>
   </svg>
  </div>
 </div>
 <p class="ww-plates__caption" id="your-pair"></p>
 <button class="ww-btn ww-btn--secondary" type="button" id="see-pair">與 K0B 對照</button>
</div>`;
export const examples={stance:tileGrid,weight:tileGrid,letter:tileGrid,trace:tileGrid,mix:parts,choice,role,finish};
export const staticReview=()=>collect([...Object.entries(families),["past",past]],([id,rows])=>`<section class="ww-stack">
 <h2>${captions[id]||"上一輪保留"}</h2><div class="ww-plates__native">${collect(rows,([k])=>`<div class="ww-stack ww-stack--xs">${big(k)}<strong>${name(k)}</strong></div>`)}</div>
 ${collect(rows,([k,,,idea])=>`<div class="ww-stack ww-plates__aside ww-stack--xs">
 <div class="ww-plates__controls"><strong>${name(k)}</strong>${mark(k,32,true)}${contextTab(k)}</div>
 <p>${idea}</p></div>`)}
</section>`);
