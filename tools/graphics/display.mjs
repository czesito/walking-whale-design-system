import {svg,catalog,groups,dimensions,spec,plate,frames,images} from "./library.mjs";
import {data} from "./offline.mjs";
export const collect=(list,fn)=>list.map(fn).join("");
export const pad=n=>String(n).padStart(2,"0");
export function keys(label,id,items,on){
  return `<div class="ww-plates__keys" role="group" aria-label="${label}">${collect(items,([k,v])=>
    `<button type="button" class="ww-plates__key" data-select="${id}" data-val="${k}" aria-pressed="${k===on}">${v}</button>`)}</div>`;
}
export const mast=(src,label,vol)=>`<div class="ww-plates__mast" lang="en">
 <span class="ww-plates__index">Walking Whale<br>Design system</span>
 <img class="ww-logo ww-logo--stacked" width="220" height="74" alt="Walking Whale" src="${src}">
 <span class="ww-plates__index">${label}<br>${vol}</span></div>`;
export const toggle=(id,label,on=false)=>`<label class="ww-check"><input type="checkbox" autocomplete="off" id="${id}"${on?" checked":""}><span class="ww-field__label">${label}</span></label>`;
export const sizeMenu=()=>keys("畫板原寸","scale",dimensions.map(n=>[n,n+" px"]),24);
const subjects={camera:"相機",pen:"鋼筆",pear:"梨"};
export const scenes=[
  {id:"whole",zh:"辨認物件",name:"全貌",en:"Object index",head:"The whole object",text:"Leave the outline intact so a reader can compare one object with the next.",
   use:"比較不同物件、交付清單或對照產品外形時，先讓讀者看清全貌。輪廓有判讀價值時，就保留完整邊緣。"},
  {id:"waterline",zh:"轉換視角",name:"水線",en:"Field notes",head:"A change of view",text:"The grower turned the pear. The photographer moved the light. A small bruise came into view.",
   use:"同一件事換個角度看，才發現原本沒注意的部分。這種轉折可以用水線，放在內頁也成立。沒有這層意思時，讓紙白留給文字。"},
  {id:"detail",zh:"查看接點",name:"局部",en:"Close reading",head:"Where parts meet",text:"Move closer until the detail that changes the reading is the first thing in view.",
   use:"說明鏡片、筆尖或果核時，可以把局部放大。尺寸圖、技術圖或需要核對數量的內容，應讓證據保持完整。"}
];
const replacements={
 camera:[
  ["A camera on the shelf","The finder sits above the lens. Both strap lugs are visible, one on each side."],
  ["The second look","The grower turned the pear. The photographer moved the light. A small bruise came into view."],
  ["Inside the lens","Seven blades meet around the opening. Follow the edges toward the center."]],
 pen:[
  ["The posted cap","The cap sits on the back of the pen. The clip points toward the nib."],
  ["From page to record","The book had a title in print. A name in ink told the librarian who had owned this copy."],
  ["At the tip","A narrow slit runs from the small round hole to the tip of the nib."]],
 pear:[
  ["Half a pear","One cut exposes the core. The stem, leaf and base help us place the cut."],
  ["Beneath the skin","The photograph showed a bruise. The grower cut the pear open to see how far it went."],
  ["At the core","Two seeds sit on either side of a pale seam. The cut gives us a clear view of both."]]
};
const headings={whole:"全貌",waterline:"水線",detail:"局部"};
export const example={scenes,replacements,subjects,headings};
export function illustrationDemo(){
 return `<div class="ww-stack">
  <div class="ww-plates__controls">
    ${keys("這次要說明什麼","scene",scenes.map(s=>[s.id,s.zh]),"whole")}
    ${keys("圖版題材","subject",images.map(k=>[k,subjects[k]]),"camera")}
  </div>
  <div class="ww-columns ww-columns--plate ww-columns--center">
   <div class="ww-columns__first ww-stack">
    <div class="ww-reading" lang="en">
      <p class="ww-kicker"><span class="ww-kicker__no" id="scene-no">No. 01</span><span id="scene-kicker">Object index</span></p>
      <h2 id="scene-heading">A camera on the shelf</h2>
      <div class="ww-prose"><p id="scene-copy">${replacements.camera[0][1]}</p></div>
    </div>
    <div class="ww-plates__aside ww-stack ww-stack--xs">
     <strong id="scene-use">全貌</strong><p id="scene-reason">${scenes[0].use}</p>
    </div>
   </div>
   <figure class="ww-columns__second ww-illustration">
     <div class="ww-illustration__field">
      <img class="ww-engraving" id="artwork" src="${data('image/svg+xml',plate("camera","whole","pearl"))}" alt="相機全貌" width="960" height="600">
     </div>
     <figcaption class="ww-illustration__caption" lang="en"><span id="art-name">Fig. 01 / Camera</span><span id="art-credit">Study in open seams</span></figcaption>
   </figure>
  </div>
  <div class="ww-plates__controls">
    ${keys("自由比較取景","frame",Object.entries(headings),"whole")}
    ${toggle("art-dark","反白")}
    <a id="plate-download" class="ww-btn ww-btn--secondary" download="camera-whole-pearl.svg">下載這張 SVG</a>
  </div>
  <p class="ww-plates__caption" role="status" id="scene-note">比較時可自由換取景。上方文字和圖像為虛構範例。</p>
 </div>`;
}
export const inventory={
  spec,example,
  vectors:Object.fromEntries(catalog.map(e=>[e.id,dimensions.map(n=>svg(e.id,n,true))])),
  plates:Object.fromEntries(spec.illustrations.map(e=>[e.file,plate(e.id,e.frame,e.ground)]))
};
export function collection(){
 return `<div class="ww-stack" id="library">
  <div class="ww-plates__controls">
    ${keys("圖庫範圍","shelf",[["all","全部"],["U2","操作"],["M2","分類"],["P2","圖版"]],"all")}
    <span class="ww-plates__index" id="library-count" role="status">30 款</span>
  </div>
  <section class="ww-stack" id="vectors" aria-label="圖示原寸圖庫">
    <div class="ww-columns ww-columns--pair ww-columns--center">
      <div class="ww-columns__first ww-plates__controls">
        ${sizeMenu()}${toggle("lib-dark","反白")}
      </div>
      <label for="lookup" class="ww-field ww-columns__second">
        <span class="ww-field__label">依名稱查找</span>
        <input id="lookup" class="ww-input" type="search" maxlength="42" placeholder="試試「分享」或 Copy" autocomplete="off">
      </label>
    </div>
    <p class="ww-plates__caption" id="lib-tip">點選圖示看三種原寸、複製或下載 SVG。深淺底只改變預覽，原稿會跟隨文字顏色。</p>
    <div class="ww-columns ww-columns--pair ww-plates__pair" id="icon-rows">
      ${collect(groups,([g,en,zh,items],i)=>`<section class="ww-stack ww-stack--sm" data-group="${g}" aria-label="${zh}">
        <div class="ww-plates__controls"><span class="ww-plates__index" lang="en">${pad(i+1)} / ${en}</span><span class="ww-plates__caption">${zh}</span></div>
        <div class="ww-folio__swatches">
         ${collect(items,([id,name,title])=>`<button type="button" data-symbol="${id}" class="ww-folio__preview" aria-label="${title} · ${name}">
          <span class="ww-stack ww-stack--xs ww-reading" lang="en" data-paper><span class="ww-plates__specimen">
           <span data-render="${id}">${svg(id,24,true)}</span>
           <span class="ww-sm" lang="en">${name}</span>
          </span></span></button>`)}
        </div></section>`)}
    </div>
    <button type="button" id="no-results" class="ww-btn ww-btn--secondary" hidden>查無此圖，顯示全部</button>
    <div id="inspect" class="ww-stack" hidden>
      <div class="ww-plates__controls">
        <h2 id="detail-label" tabindex="-1">Search</h2>
        <button class="ww-btn ww-btn--secondary" type="button" id="return-grid">回到圖庫</button>
      </div>
      <div class="ww-columns ww-columns--pair">
        <div class="ww-columns__first ww-stack">
          <div class="ww-plates__native" data-paper>
            ${collect(dimensions,n=>`<div class="ww-plates__specimen"><span data-native="${n}"></span><span class="ww-sm">${n} px</span></div>`)}
          </div>
          <div class="ww-plates__board">
            <div data-study="24" id="large-mark"></div>
          </div>
          <p class="ww-plates__caption">上方為原寸，可以切換反白。下方用紙白方格放大檢視筆畫，細框標示安全邊界。</p>
        </div>
        <div class="ww-columns__second ww-stack ww-stack--sm">
          <strong id="optical-notes"></strong>
          <span class="ww-plates__caption" id="symbol-origin"></span>
          <p id="symbol-info"></p>
          <details id="compare-symbols">
            <summary id="compare-title">並排看原寸</summary>
            <div class="ww-plates__native" data-paper>
              <span class="ww-plates__specimen"><span class="ww-sm" id="pair-scale"></span><span class="ww-sm">原寸</span></span>
              ${collect(["this","next"],side=>`<div class="ww-plates__specimen">
                <span id="symbol-${side}"></span><span class="ww-sm" id="name-${side}"></span>
              </div>`)}
            </div>
          </details>
          <label for="inline-source" class="ww-field">
           <span class="ww-field__label">可放在文字旁的行內 SVG</span>
           <textarea rows="5" class="ww-textarea" readonly id="inline-source"></textarea>
          </label>
          <div class="ww-cluster">
           <button type="button" class="ww-btn ww-btn--secondary" id="copy-svg">複製 SVG</button>
           <a download="icon.svg" class="ww-btn ww-btn--secondary" id="icon-download">下載 SVG</a>
          </div>
          <p id="svg-status" role="status" class="ww-plates__caption"></p>
          <p class="ww-plates__caption">行內版適合與文字並列。若按鈕只放圖示，請在按鈕加上可讀名稱，並至少留 44 × 44 px 的操作區。沿用 SVG 指定的寬高與線寬。</p>
        </div>
      </div>
    </div>
  </section>
  <section hidden id="plates" class="ww-stack" aria-label="取景與用途">
    ${illustrationDemo()}
  </section>
 </div>`;
}
