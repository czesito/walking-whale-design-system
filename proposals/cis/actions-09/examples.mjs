import {pen,sendArrow} from "./control.mjs";
import {icon} from "../first-meeting-04/ui.mjs";
// Non-interactive ink samples. The enclosing radio remains the only control.
export function sampleMark(id,key){
 if(["other","unsure"].includes(key))return "";
 const views={
  next:`<span class="ww-action"><span>Next passage</span>${pen}</span>`,
  save:`<span class="ww-confirm"><span>Save title</span><span class="ww-confirm__end">${icon("confirm")}</span></span>`,
  link:`<span class="ww-reference">station card<sup>07</sup></span>`,
  field:`<span class="ww-tape__entry"><span class="ww-demo09__legend">Index title</span><span class="ww-writing">East Pier</span></span>`,
  send:`<span class="ww-post__box"><span class="ww-dispatch">${sendArrow}</span></span>`
 };
 if(!views[id])return "";
 return `<span class="ww-demo09" aria-hidden="true" lang="en" data-controls data-${id}="${key}">${views[id]}</span>`;
}
