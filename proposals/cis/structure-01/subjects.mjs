import {book} from "./book.mjs";
import {bowl} from "./bowl.mjs";
import {circuit} from "./circuit.mjs";
import {fixed} from "./engrave.mjs";

export const subjects={
  book:{
    title:"Open volume",field:"Collection",name:"書冊",no:"01",draw:book,
    caption:"A whale in the margin, just above the page number.",
    why:"書頁向外翻，中央書溝留白。最小一級保留對開輪廓和書溝，去掉書頁上的鯨與內線。",
    record:"A note in the margin",meta:"Volume 02 / Page 42",
    prompt:"Check the copy with the pencil whale.",action:"The drawing belongs to this copy.",
    markers:[[241,210,"Loose leaf","A single lifted page"],[399,460,"Binding","A folded joint"]]
  },
  bowl:{
    title:"Porcelain bowl",field:"Dining",name:"餐具",no:"02",draw:bowl,
    caption:"A narrow foot supports a bowl with a fluted wall.",
    why:"碗口與圈足決定方向。先去掉交叉的筷子，再刪碗身細紋。16 px 把橢圓口沿簡化成一道橫線。",
    record:"A table by the window",meta:"Table 04 / Six places",
    prompt:"Check the bowls before the guests arrive.",action:"All six places have a bowl.",
    markers:[[202,150,"Rim","The upper edge"],[559,492,"Foot","A narrow base"]]
  },
  circuit:{
    title:"Circuit board",field:"Hardware",name:"電路",no:"03",draw:circuit,
    caption:"A corner mark gives the square package a direction.",
    why:"圖版畫出完整接腳，圖示只表達類別。每邊從四腳減到三腳、兩腳，在縮圖保住腳與腳之間的空隙。",
    record:"The first pin",meta:"Board 03 / Revision B",
    prompt:"Check the orientation of the corner mark.",action:"The two corner marks align.",
    markers:[[437,176,"Pin marker","A corner reference"],[542,406,"Lead","A bent contact"]]
  }
};
export const ids=Object.keys(subjects);
export function marked(id){
  const item=subjects[id];
  const art=item.draw("zoom-"+id).replace(/^<svg[^>]*><title>[^<]*<\/title>/,
    '<g class="ww-engraving" transform="translate(168 113) scale(.9)" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">').replace("</svg>","</g>");
  const rows=item.markers.map(([u,v,title,desc],i)=>{
    const x=fixed(168+.9*u),y=fixed(113+.9*v),start=i?1164:36,bend=i?902:306,h=i?694:73;
    const spot=`<circle cx="${x}" cy="${y}" r="8" class="ww-annot__dot"/>`;
    return `<g class="ww-annot__item${i?' ww-annot__item--end':''}">
      <path class="ww-illustration__clear" d="M${x} ${y}L${bend} ${h}H${start}"/>
      <path class="ww-annot__line" d="M${x} ${y}L${bend} ${h}H${start}"/>
      ${spot}
      <text class="ww-annot__title" x="${start}" y="${h-14}">${title}</text>
      <text class="ww-annot__sub" x="${start}" y="${h+36}">${desc}</text>
      <g class="ww-annot__marker"><circle cx="${x}" cy="${y}" r="34"/><text x="${x}" y="${y}">${i+1}</text></g>
    </g>`;
  }).join("");
  return `<div class="ww-illustration__drawing"><svg viewBox="0 0 1200 772" class="ww-annot" role="img" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-labelledby="annot-${id}">
    <title id="annot-${id}">${item.title}. ${item.markers.map(([, ,t,d],i)=>(i+1)+". "+t+". "+d+".").join(" ")}</title>
    ${art}
    <g data-leaders aria-hidden="true">${rows}</g>
  </svg></div>`;
}
