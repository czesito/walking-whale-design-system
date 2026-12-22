import {families} from "./catalog.mjs";
import {collect,keys,night,name,mark,contextTab} from "./display.mjs";

const picker=(side,title,initial)=>`<label for="pick-${side}" class="ww-plates__control">
  <span class="ww-field__label">${title}</span>
  <select class="ww-select" id="pick-${side}">
   ${collect(Object.keys(families),id=>`<optgroup label="${({slash:"W/",roman:"WW",sea:"海",curl:"K0"})[id]}">${collect(families[id],([k])=>`<option value="${k}"${k===initial?" selected":""}>${name(k).replace("　"," ")}</option>`)}</optgroup>`)}
  </select>
 </label>`;
const reading=(label,n,round)=>`<div class="ww-plates__native">
 <span class="ww-plates__specimen"><span class="ww-sm">${label}</span></span>
 ${collect(["left","right"],s=>`<span class="ww-plates__specimen"><span>${mark("k4",n,n,round,`data-native="${s}" data-shape="${round?"round":"drawing"}"`)}</span></span>`)}
</div>`;
export const comparison=()=>`<div class="ww-columns ww-columns--pair">
 <div class="ww-columns__first ww-stack ww-stack--sm">
  <div class="ww-plates__controls">
    ${picker("left","左","k4")}${picker("right","右","sl7")}
  </div>
  <div class="ww-plates__controls">
    ${keys("對照的原稿","compare",[[64,"64 px"],[32,"32 px"],[16,"16 px"],["pixels","像素"]],64)}${night()}
  </div>
  <div class="ww-stack ww-stack--sm" data-ground>
   <svg class="ww-engraving" viewBox="0 0 480 240" id="compare-art" role="img" aria-label="兩款放大對照">
    <path d="M240 12V228" stroke="currentColor" stroke-opacity=".23" fill="none"/>
    <g transform="translate(20 20) scale(2)"><use id="zoom-left" href="#drawing-k4-64"/></g>
    <g transform="translate(260 20) scale(2)"><use id="zoom-right" href="#drawing-sl7-64"/></g>
   </svg>
   <div class="ww-container ww-plates__controls"><strong class="ww-sm" id="code-left"></strong><strong class="ww-sm" id="code-right"></strong></div>
  </div>
  <div class="ww-plates__controls">
    <button type="button" class="ww-btn ww-btn--secondary" id="switch-pair">左右互換</button>
    <button type="button" class="ww-btn ww-btn--ghost" id="origin-left">左邊換回 K4</button>
  </div>
  <p id="compare-caption" role="status" class="ww-plates__caption"></p>
  <div class="ww-stack ww-stack--xs">
   <span class="ww-plates__index">設計筆記</span>
   ${collect(["left","right"],s=>`<div class="ww-stack ww-stack--xs ww-plates__aside"><strong id="label-${s}"></strong><p id="note-${s}"></p></div>`)}
  </div>
 </div>
 <div class="ww-columns__second ww-stack ww-stack--sm">
  <div class="ww-plates__controls">
   <h2>原寸對照</h2>
   <span class="ww-plates__index">64　/　32　/　16 px</span>
  </div>
  <div class="ww-plates__family ww-stack ww-stack--xs" data-ground>
    <div class="ww-container ww-stack ww-stack--xs">
     <div class="ww-plates__native">
     ${collect(["位置","left","right"],(s,i)=>`<span class="ww-plates__specimen"><span class="ww-sm" ${i?`id="slot-${s}"`:""}>${i?"":s}</span></span>`)}
     </div>
     ${reading("頭像 64",64,true)}${reading("頭像 32",32,true)}${reading("方形 32",32,false)}
     ${collect(["left","right"],s=>`<div class="ww-plates__controls ww-plates__aside"><span class="ww-sm" id="tab-${s}"></span>${contextTab("k4",`data-native="${s}" data-shape="drawing"`)}</div>`)}
    </div>
  </div>
  <p class="ww-plates__caption">淡圈表示頭像裁切範圍。反白可切換整份檢視。左、右分頁分別排在最後兩行。</p>
  <details>
    <summary>試放到這個分頁</summary>
    <div class="ww-stack ww-stack--sm">
      <p class="ww-plates__caption">這項試看只改變此檔案在瀏覽器分頁列的小圖。部分手機預覽器不顯示分頁圖示，仍可看上方原寸。</p>
      <div class="ww-cluster">
        <button type="button" class="ww-btn ww-btn--secondary" data-try="left">用左款</button>
        <button type="button" class="ww-btn ww-btn--secondary" data-try="right">用右款</button>
        <button type="button" class="ww-btn ww-btn--ghost" data-try="clear">取消試看</button>
      </div>
      <p id="tried" class="ww-plates__caption" role="status"></p>
    </div>
  </details>
  <details>
   <summary>選一組直接比較</summary>
   <div class="ww-stack ww-stack--xs">
    ${collect([["sl1","sl2","分開寫或同高"],["sl1","sl7","直線或收鋒"],["sl8","sl9","肋骨或尾椎"],["ww3","ww6","錯步或上標"],["ww4","ww8","疊字或尾鰭"],["k4","k4b","單 W 的收尾"],["k0","k0a","保留捲尾，調整弧顎"],["k0b","k0c","踏地或仰游"]],([a,b,t])=>`<button type="button" class="ww-btn ww-btn--secondary" data-compare="${b}" data-ref="${a}">${t}</button>`)}
   </div>
  </details>
 </div>
</div>`;
