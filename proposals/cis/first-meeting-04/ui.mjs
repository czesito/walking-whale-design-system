import {readFileSync} from "node:fs";
import {logos} from "../../../tools/graphics/offline.mjs";
export const read=f=>readFileSync(new URL(f,import.meta.url),"utf8").replace(/\r\n/g,"\n").trim();
export const each=(array,fn)=>array.map(fn).join("\n");
export const pad=i=>String(i+1).padStart(2,"0");
export const cap=(i,s)=>`<p class="ww-fw__cap"><span>${i}</span>${s}</p>`;
export const rule='<div class="ww-fw__thread" aria-hidden="true"></div>';
export const logo=(small=false,tone="abyss")=>`<img class="ww-logo ww-logo--stacked${small?' ww-logo--sm':''}" src="${logos[tone]}" width="220" height="74" alt="Walking Whale">`;
export const icon=(id="forward")=>read(`../../../assets/graphics/actions/${id}-24.svg`)
 .replace('role="img"',`aria-hidden="true"${id==="forward"?' class="ww-fw__arrow"':''}`).replace(/ aria-label="[^"]+"/,"");
export const key=(text,attr="",type="plain")=>`<button type="button" class="ww-fw__${type}" ${attr}>${text}</button>`;
export const tabs=(code,values,label)=>`<div class="ww-fw__tabs" role="group" aria-label="${label}">${each(values,([val,text],i)=>key(text,`data-change="${code}" data-value="${val}" aria-pressed="${!i}"`,"tab"))}</div>`;
export const folio=(id,label,title,editions,body)=>`<section class="ww-fw__leaf" id="${id}" data-leaf="${id}" aria-labelledby="${id}-title">
 <div class="ww-fw__frame ww-fw__chapter">
  <div class="ww-fw__axis">
   <p class="ww-fw__index">${label}</p>
   ${editions?tabs(id,editions,"切換版本，試看不會代答"):""}
  </div>
  ${rule}
  <div class="ww-fw__body" lang="en">
   <h2 class="ww-fw__title" id="${id}-title">${title}</h2>
   ${body}
  </div>
  <div class="ww-fw__axis ww-fw__footline">
   <p class="ww-fw__aside" data-info="${id}"></p>
   ${key('回覆這一組 '+icon(),`data-review="${id}"`,"link")}
  </div>
 </div>
</section>`;
export const variants=(id,rows)=>each(rows,([val,content],i)=>`<div data-panel="${id}" data-value="${val}"${i?" hidden":""}>${content}</div>`);
export const trialText="Local study. Nothing is sent.";
export const figureC=(size=76)=>`<canvas width="${size}" height="${Math.round(size*.72)}" data-companion="${size}" aria-hidden="true"></canvas>`;
