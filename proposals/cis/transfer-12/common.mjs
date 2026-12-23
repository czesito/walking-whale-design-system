import {read} from "../system-08/common.mjs";
import {brand,each,pad,icon} from "../home-06/lib.mjs";
import {direction,confirm} from "../plates-10/control.mjs";
import {eyebrow} from "../reading-11/reading.mjs";
export {brand,icon,pad,each,eyebrow,direction,confirm};
export const local=file=>read("../transfer-12/"+file);
export const legacy=file=>read("../reading-11/"+file);
export const escape=text=>String(text).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
export const quiet=(label,attr="")=>`<button type="button" class="ww-quiet" ${attr}>${label}</button>`;
export const pick=(options,key,active,label)=>`<div class="ww-choices12" role="group" aria-label="${label}">${each(options,([k,n])=>`<button type="button" data-${key}="${k}" aria-pressed="${k===active}">${n}</button>`)}</div>`;
export const search=(id,title,placeholder)=>`<div class="ww-entry"><label for="${id}">${title}</label><div class="ww-writing"><span aria-hidden="true">${icon("search")}</span><input type="search" id="${id}" autocomplete="off" placeholder="${placeholder}"><button type="button" data-erase="${id}" aria-label="Clear search" hidden>${icon("close")}</button></div></div>`;
export const pocket=(text,mode="text")=>`<div class="ww-copy12" data-copy-kind="${mode}">${quiet(icon("copy")+" "+text,'data-copy12')}<small role="status"></small><label hidden>Select and copy<textarea readonly rows="5"></textarea></label></div>`;
export function changeOnce(input,needle,value){
 if(!input.includes(needle)||input.indexOf(needle)!==input.lastIndexOf(needle))throw Error("Update template for "+needle.slice(0,48));
 return input.replace(needle,()=>value);
}
