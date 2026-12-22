import {logos} from "../../../tools/graphics/offline.mjs";
import {collect,keys,mast} from "../../../tools/graphics/display.mjs";
import {details,poses,codes,pieces,partsFor,placed} from "./drawings.mjs";
import {stances,counts} from "./catalog.mjs";
export {logos,collect,keys,mast};
export const upper=s=>s.toUpperCase();
export const short=k=>k.split("-").map(upper).join(" × ");
const link=id=>`<use href="#${id}"/>`;
const piece=(part,i)=>link("piece-"+part+i);
const ink=(key,svg)=>`<g id="${key}">${svg}</g>`;
export function definitions(){
 // The four parts are shared, including in the isolated and registered views.
 // A reference to drawing-* always means the exact same normalized mark.
 return collect(Object.entries(pieces),([part,art])=>collect(art,(v,i)=>ink("piece-"+part+i,v)))+
  collect(codes,k=>{
    const layers=partsFor(k);
    const layer=only=>collect(layers,([part,i])=>{
      const content=piece(part,i);
      const faint=(only==="detail"&&part!=="body")||(only==="pose"&&part==="body");
      return faint?`<g opacity=".135">${content}</g>`:content;
    });
    return ink("raw-"+k,layer())+
     ink("drawing-"+k,placed(k,link("raw-"+k)))+
     ink("pixel-"+k,link("drawing-"+k))+
     ink("round-"+k,`<circle cx="50" cy="50" r="49.1" fill="currentColor" fill-opacity=".065" stroke="currentColor" stroke-opacity=".25" stroke-width="1.3"/>${link("drawing-"+k)}`)+
     ink("detail-"+k,layer("detail"))+
     (k.endsWith("-d13")?ink("pose-"+k,layer("pose")):"");
  });
}
export const mark=(k,n,round=false,tag="")=>`<svg ${tag} aria-hidden="true" focusable="false" width="${n}" height="${n}" viewBox="0 0 100 100">${link((round?"round-":"drawing-")+k)}</svg>`;
export const big=(k,tag="",box="-9 -12 116 116",mode="raw")=>`<svg class="ww-engraving" viewBox="${box}" aria-hidden="true" focusable="false"><use ${tag} href="#${mode}-${k}"/></svg>`;
export const night=()=>`<label class="ww-check"><input type="checkbox" autocomplete="off" data-night><span class="ww-field__label">反白</span></label>`;
export const contextTab=(k,tag="")=>`<span class="ww-plates__control" lang="en">${mark(k,16,false,tag)}<span class="ww-sm">Walking Whale</span></span>`;
const radio=(id,k,label)=>`<input type="radio" name="${id}" aria-label="${label}" value="${k}" autocomplete="off">`;
export const compareBtn=(left,right,title)=>`<button type="button" class="ww-btn ww-btn--secondary ww-btn--sm" data-compare="${right}" data-ref="${left}">${title}</button>`;
const dynamicBtn=(k,group,title)=>`<button type="button" class="ww-btn ww-btn--secondary ww-btn--sm" data-test="${group}" data-candidate="${k}">${title}</button>`;
const gallery=(id,list,tag)=>`<div class="ww-stack ww-stack--xs">
 <div class="ww-plates__controls">
  ${keys("圖形檢視",id+"View",[["full","全形"],["cut",id==="pose"?"淡化骨節":"突出骨節"],["native","頭像"]],"full")}${night()}
 </div>
 ${id==="detail"?'<p class="ww-plates__caption" id="base-label"></p>':""}
 <div class="${id==="pose"?"ww-folio__swatches":"ww-folio__switch"}" role="group" aria-label="${tag}">
  ${collect(list,k=>{
    const isPose=id==="pose",code=isPose?k+"-d13":"k0b-"+k;
    const name=isPose?stances[k][0]:counts[k][0]+" 節 · "+counts[k][1]+" 肋";
    return `<label class="ww-folio__preview" data-option="${k}">
      <span class="ww-plates__specimen">
       <span class="ww-btn--block" data-ground>
        <span class="ww-stack ww-btn--block" data-plate>${big(code,`data-figure="${k}"`)}</span>
        <span class="ww-stack ww-stack--xs" data-actual hidden>${mark(code,64,true,`data-native-k="${k}"`)}</span>
       </span>
       <span class="ww-check">${radio(id,k,upper(k)+" "+name)}
        <span class="ww-field__label"><strong>${upper(k)}</strong>${name}</span>
       </span>
      </span>
     </label>`;
  })}
 </div>
 <p class="ww-plates__caption" data-guide>全形按同一位置與比例排印。</p>
 <div class="ww-plates__controls ww-plates__aside">
  <strong class="ww-sm" id="read-${id}"></strong>
  <button type="button" class="ww-btn ww-btn--secondary ww-btn--sm" id="inspect-${id}">放大比較</button>
 </div>
 <p class="ww-plates__caption" id="tip-${id}" role="status"></p>
</div>`;
export function notesFor(id){
 const isPose=id==="pose";
 const list=isPose?poses:details;
 return `<details>
  <summary>${isPose?"逐款看姿勢":"逐款看骨形"}</summary>
  <div class="ww-stack">
   ${collect(list,k=>`<div class="ww-stack ww-stack--xs ww-plates__aside">
    <div class="ww-plates__controls">
      <strong>${upper(k)}　${isPose?stances[k][0]:counts[k][2]}</strong>
      ${dynamicBtn(k,id,isPose?"比姿勢":"比骨節")}
    </div><p>${isPose?stances[k][2]:counts[k][4]}</p>
   </div>`)}
  </div>
 </details>`;
}
const current="k0b-d13";
const pair=k=>`<div class="ww-illustration__field">
  <svg viewBox="0 0 480 225" class="ww-engraving" role="img" aria-label="同款正色及反白" id="twins">
    <path class="ww-engraving__solid" d="M240 0H480V225H240Z"/>
    <g transform="translate(19 11.5) scale(2.02)"><use data-signed="drawing" href="#drawing-${k}"/></g>
    <g class="ww-on-dark"><g transform="translate(259 11.5) scale(2.02)"><use data-signed="drawing" href="#drawing-${k}"/></g></g>
  </svg>
 </div>`;
const proof=()=>`<div class="ww-stack ww-stack--sm">
 <div class="ww-plates__controls"><strong id="proof-name"></strong><span class="ww-plates__index" id="proof-ref"></span></div>
 <div class="ww-stack ww-stack--sm" id="signature">
  ${pair(current)}
  <p id="proof-description" class="ww-plates__caption"></p>
  <div class="ww-plates__controls"><span class="ww-plates__index">原寸　64 / 32 / 16 px</span>${night()}</div>
  <div class="ww-plates__family ww-stack ww-stack--sm" data-ground>
   <div class="ww-container ww-stack ww-stack--sm">
    <div class="ww-cluster ww-cluster--lg">
      ${mark(current,64,true,'data-proof-size="round"')}
      <div lang="en" class="ww-stack ww-stack--xs"><strong>Walking Whale</strong><span class="ww-sm">Design system</span></div>
    </div>
    <div class="ww-plates__controls ww-plates__aside">
     ${mark(current,32,false,'data-proof-size="drawing"')}${contextTab(current,'data-proof-size="drawing"')}
    </div>
   </div>
  </div>
  <div class="ww-cluster">
   <button class="ww-btn ww-btn--secondary ww-btn--sm" id="proof-compare" type="button">疊看原稿</button>
   <button class="ww-btn ww-btn--ghost ww-btn--sm" id="proof-zoom" type="button">看 16 px 像素</button>
  </div>
 </div>
 <div id="need-key" class="ww-stack ww-stack--sm" hidden>
  <p>先指定姿勢和骨節，才能看見合樣並定稿。未選定時也可以只留意見。</p>
  <button type="button" class="ww-btn ww-btn--secondary" data-go="pose">回到姿勢</button>
  <button type="button" class="ww-btn ww-btn--secondary" data-go="detail">回到骨節</button>
 </div>
</div>`;
const focus=()=>`<div class="ww-stack ww-stack--sm">
 <div class="ww-plates__controls"><strong id="focus-label"></strong>${night()}</div>
 <div class="ww-illustration__field" data-ground>
  ${big(current,'id="focus-fig"',"-42 -10 184 120","drawing")}
 </div>
 <p class="ww-plates__caption" id="focus-note"></p>
 <button type="button" class="ww-btn ww-btn--secondary" id="focus-compare">選兩款對照</button>
</div>`;
export const examples={pose:()=>gallery("pose",poses,"六種姿勢"),detail:()=>gallery("detail",details,"四種骨節排法"),proof,focus};
export const staticReview=()=>collect(poses,p=>`<section class="ww-stack">
 <h2>${upper(p)}　${stances[p][0]}</h2><p>${stances[p][2]}</p><div class="ww-folio__switch">
 ${collect(details,d=>`<div class="ww-stack ww-stack--xs">${big(p+"-"+d)}<strong>${upper(d)}　${counts[d][0]} 節 · ${counts[d][1]} 肋</strong></div>`)}
 </div></section>`);
