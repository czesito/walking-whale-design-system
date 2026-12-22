import {readFileSync} from "node:fs";
import {data} from "../language-01/catalog.mjs";
import {motifs,smallSizes,drawMark} from "./insignia.mjs";
import {collect,pad,keys,toggle} from "../../../tools/graphics/display.mjs";
import {svg,groups,catalog,images} from "../../../tools/graphics/library.mjs";
import {framed,plates} from "../../../tools/graphics/reference/framing.mjs";
import {model,words,comparisons} from "./model.mjs";
const all=model.codes,alias=k=>model.shapes.find(row=>row[0]===k)[1];
const legacy={};
for(const n of [16,32]){
  legacy[n]=data("image/png",readFileSync(new URL("../../../assets/icon/walking-whale-favicon-"+n+".png",import.meta.url)));
}
export function definitions(){
 return collect(all,id=>collect(smallSizes,n=>`<g id="badge-${id}-${n}">${drawMark(id,n)}</g>`))+
    collect(images,id=>`<g id="art-${id}-b">${plates[id]("b")}</g>`+
      `<g id="water-${id}">${framed(id,"b","b",true)}</g>`);
}
export const mark=(id,n,r=n,kind="")=>{
  const large=r==="tile";
  const attr=large?'class="ww-engraving" viewBox="-13 -13 126 126"':`width="${r}" height="${r}" viewBox="0 0 100 100"`;
  const tag=kind?`data-badge="${kind}" data-native="${n}" data-id="${id}"`:"";
  return `<svg ${attr} ${tag} aria-hidden="true" focusable="false"><use href="#badge-${id}-${n}"/></svg>`;
};
const tab=id=>`<span class="ww-plates__control">
    ${id==="k0"?`<img width="16" height="16" data-old-png alt="" src="${legacy[16]}"><span hidden data-old-vector>${mark(id,16)}</span>`:mark(id,16)}
    <span class="ww-field__label" data-quiet lang="en">Walking Whale</span>
  </span>`;
// A comparison guide for circular crops. The artwork must fit inside r=45,
// including the high tail of K2. The ring is outside the candidate drawing.
const fitting={k0:[50,49,.94],k1:[51,49,.89],k2:[54,48,.78],k3:[50,50,.93],k4:[49,49,.80],k5:[50,50,.73]};
export function avatar(id,n,x0=0,y0=0){
  const [x,y,scale]=fitting[id];
  return `<svg data-round="${id}" aria-hidden="true" focusable="false" width="${n}" height="${n}" x="${x0}" y="${y0}" viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="49.1" fill="currentColor" fill-opacity=".06" stroke="currentColor" stroke-opacity=".28" stroke-width="1.35"/>
    <g transform="translate(50 50) scale(${scale}) translate(-${x} -${y})"><use href="#badge-${id}-${n}"/></g>
  </svg>`;
}
const checkbox=(name,key,many,aria)=>`<input name="${name}" type="${many?"checkbox":"radio"}" autocomplete="off" value="${key}" aria-label="${aria}">`;
const toggler=label=>`<label class="ww-check"><input type="checkbox" data-night autocomplete="off"><span class="ww-field__label">${label}</span></label>`;
const choices=(name="lens")=>keys("原稿尺寸與用途",name,[[64,"64 px"],[32,"32 px"],[16,"16 px"],...(name==="lens"?[["avatar","頭像"]]:[])],64);
function chooseTile(k,interactive=true){
  const label=alias(k);
  const title=interactive?`<span class="ww-check">${checkbox("seeds",k,true,label)}<span class="ww-field__label">${label.replace("　"," ")}</span></span>`:
     `<span class="ww-plates__index">${label}</span>`;
  const drawing=`<span class="ww-btn--block" data-ground>
     <span class="ww-stack ww-btn--block" data-raw>${mark(k,64,"tile","lens")}</span>
     ${interactive?`<span class="ww-stack ww-opener--center" data-face hidden><svg width="64" height="120" viewBox="0 0 64 120" aria-hidden="true" focusable="false">${avatar(k,64,0,8)}${avatar(k,32,16,80)}</svg></span>`:""}
  </span>`;
  return interactive?`<label class="ww-folio__preview" data-option="${k}">
    <span class="ww-plates__specimen">${drawing}${title}</span>
  </label>`:`<div class="ww-stack ww-stack--xs">${drawing}${title}</div>`;
}
function shortlist(){
  return `<div class="ww-stack ww-stack--sm">
   <div class="ww-plates__controls">${choices()}${toggler("反白")}</div>
   <div class="ww-folio__swatches" role="group" aria-label="圈選品牌輪廓">${collect(all,k=>chooseTile(k))}</div>
   <p id="scale-note" role="status" class="ww-plates__caption">放大檢視 64 px 稿。點圖圈選，切換尺寸不會改答。</p>
  </div>`;
}
function forAvatar(){
  return `<div class="ww-stack ww-stack--sm">
    <div class="ww-plates__controls">${keys("頭像取景","crop",[["plain","原寸"],["round","圓形頭像"]],"plain")}${toggler("反白")}</div>
    <div class="ww-stack ww-stack--sm ww-plates__family" data-ground>
      ${collect(all,id=>`<div data-compare="${id}" class="ww-container ww-plates__controls">
        <span class="ww-sm">${alias(id)}</span>
        <span class="ww-cluster ww-cluster--lg" data-raw>
          ${id==="k0"?`<img width="32" height="32" data-old-png alt="" src="${legacy[32]}"><span data-old-vector hidden>${mark(id,32)}</span>`:mark(id,32)}
          ${mark(id,64)}
        </span>
        <span class="ww-cluster ww-cluster--lg" data-face hidden>${avatar(id,32)}${avatar(id,64)}</span>
      </div>`)}
    </div>
    <p class="ww-plates__caption">左圖 32 px，右圖 64 px。圓形頭像另留邊界，淡圈只標示裁切範圍。K0 圓形使用舊版向量稿。</p>
  </div>`;
}
function tabs(){
 return `<div class="ww-stack ww-stack--sm">
  <div class="ww-plates__controls"><span class="ww-plates__index">Favicon　/　16 px</span>${toggler("反白")}</div>
  <div class="ww-stack ww-stack--sm ww-plates__family" data-ground>
   ${collect(all,id=>`<div class="ww-container ww-plates__controls">
      <span class="ww-sm">${id.toUpperCase()}</span>
      <span class="ww-plates__control">${tab(id)}</span>
      <span class="ww-stack">${mark(id,16,48)}</span>
    </div>`)}
  </div>
  <p class="ww-plates__caption">中間是分頁原寸。右側放大三倍，供核對結構。K0 淺底原寸用現行 PNG，反白與放大以既有向量預覽。</p>
 </div>`;
}
function larger(){
 return `<div class="ww-stack ww-stack--sm">
   <div class="ww-plates__controls">${keys("檢視稿件","feature",all.map(k=>[k,k.toUpperCase()]),"k2")}${toggler("反白")}</div>
   <div class="ww-plates__controls">${choices("draftScale")}</div>
   <div class="ww-columns ww-columns--pair ww-plates__pair">
     <div class="ww-stack" data-ground>${mark("k2",64,"tile","focus")}</div>
     <div class="ww-stack">
      <strong id="feature-name">K2　踏步</strong>
      <p id="feature-desc"></p>
      <div data-ground class="ww-plates__family"><div class="ww-container ww-cluster ww-cluster--lg">${collect(smallSizes,n=>mark("k2",n,n,"focusSmall"))}</div></div>
     </div>
   </div>
   <p class="ww-plates__caption">上方按鈕只切換檢視。備註可以直接寫 K 編號或記下第一眼的聯想。</p>
 </div>`;
}
export const tinyArt=(id,f,txt)=>`<svg class="ww-engraving" viewBox="0 0 960 600" role="img" aria-label="${txt}" focusable="false">
  <title>${txt}</title>${f==="waterline"?`<use href="#water-${id}"/>`:framed(id,"b",f==="whole"?"a":"c")}</svg>`;
const jumpAtlas=(key,label)=>`<button type="button" class="ww-btn ww-btn--secondary" data-library="${key}">${label}</button>`;
export function actionRow(items,n=24){
 return `<div lang="en" class="ww-plates__controls">${collect(items,([id])=>`<span aria-label="${id}" role="img" class="ww-plates__control">${svg(id,n,true)}</span>`)}</div>`;
}
function review(){
 return `<div class="ww-stack">
   <div class="ww-stack ww-stack--sm">
    <span class="ww-plates__index" lang="en">U2　/　24 actions</span>
    ${collect(groups.slice(0,4),g=>actionRow(g[3]))}
    <hr class="ww-divider">
    <span class="ww-plates__index" lang="en">M2　/　6 categories</span>
    ${actionRow(groups[4][3])}
    ${jumpAtlas("all","開啟可搜尋的圖庫")}
   </div>
   <div class="ww-stack ww-stack--sm ww-plates__aside">
    <span class="ww-plates__index" lang="en">P2　/　One object, three views</span>
    <div class="ww-folio__swatches">${collect(["whole","waterline","detail"],(f,i)=>
       `<figure class="ww-illustration">${tinyArt("camera",f,["全貌","水線","局部"][i])}<figcaption class="ww-field__label">${["全貌","水線","局部"][i]}</figcaption></figure>`)}</div>
    ${jumpAtlas("P2","換物件與場景試看")}
   </div>
  </div>`;
}
function pairs(){
 return `<div class="ww-stack ww-stack--sm">
  <div class="ww-plates__controls">${keys("比較尺寸","duo",[[16,"16 px"],[24,"24 px"],[32,"32 px"]],24)}${toggle("reveal","顯示名稱")}</div>
  ${collect(comparisons,(pair,i)=>`<div class="ww-plates__native ww-plates__aside">
    <span class="ww-plates__index">${String.fromCharCode(65+i)}</span>
    ${collect(pair,id=>`<div class="ww-plates__specimen"><span data-duo="${id}">${svg(id,24,true)}</span><span class="ww-field__label" data-answer-key hidden>${words[id]}</span></div>`)}
  </div>`)}
  ${jumpAtlas("all","查看其他圖示")}
 </div>`;
}
function contexts(){
 return `<div class="ww-stack ww-stack--sm">
  <div class="ww-plates__controls">
   ${keys("使用場合","place",[["turn","內頁"],["opening","開頭"],["index","摘要"]],"turn")}
   ${toggle("water","試用水線",true)}
  </div>
  <div class="ww-stack ww-stack--sm" lang="en">
    <article class="ww-reading ww-stack ww-stack--sm" data-place="turn">
      <p class="ww-kicker"><span class="ww-kicker__no">No. 02</span>Process</p>
      <h2>A second reading</h2>
      <div class="ww-prose"><p>The photographer saw a bruise. The grower recognized the mark of a branch.</p></div>
      <div data-inline-art></div>
      <div class="ww-prose"><p>We added a field for what the grower saw in the photograph.</p></div>
    </article>
    <article class="ww-reading ww-stack ww-stack--sm" data-place="opening" hidden>
     <p class="ww-kicker"><span class="ww-kicker__no">No. 01</span>Field notes</p>
     <h2>The first <em class="ww-em">exposure</em></h2>
     <div data-inline-art></div>
     <div class="ww-prose"><p class="ww-lede">Two people can see different things in a single photograph.</p></div>
    </article>
    <div class="ww-folio__swatches" data-place="index" hidden>
      ${collect(images,(id,i)=>`<figure class="ww-illustration"><div data-inline-art></div>
      <figcaption class="ww-illustration__caption"><span>Fig. ${pad(i+1)}</span>${["Camera","Pen","Pear"][i]}</figcaption></figure>`)}
    </div>
  </div>
  <p id="context-note" class="ww-plates__caption"></p>
  <p class="ww-plates__caption">虛構排版範例。切換畫面不會更改回答。</p>
 </div>`;
}
export function staticReview(){
 return `<div class="ww-stack">
  <h1>品牌小圖示</h1>
  <div class="ww-folio__swatches">${collect(all,k=>chooseTile(k,false))}</div>
  ${collect(all,id=>`<div class="ww-plates__controls ww-plates__aside"><span>${alias(id)}</span>${tab(id)}${mark(id,32)}${mark(id,64)}</div>`)}
  <h2>操作與分類</h2>
  ${collect(groups,g=>actionRow(g[3]))}
  <h2>彈性取景</h2>
  <div class="ww-folio__swatches">${collect(["whole","waterline","detail"],f=>tinyArt("camera",f,"Camera"))}</div>
  ${collect(model.items,q=>`<h2>${q.title}</h2><p>${q.rows.map(r=>r[1]).join("、")}</p>`)}
 </div>`;
}
export const examples={seeds:shortlist,first:forAvatar,tab:tabs,change:larger,review,confusion:pairs,contexts};
