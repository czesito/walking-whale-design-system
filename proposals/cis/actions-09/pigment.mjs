// Coat the agreed contours on the original 08 SVG. Reject a lost contour
// rather than silently substituting a picture with altered geometry.
import {ocean,signs,weave,operations} from "../system-08/plates.mjs";
import {seaColumn} from "../home-06/column.mjs";
const bare=s=>s.replace(/ data-cut="[^"]+"/g,"");
const surface=ocean.split('<g aria-hidden="true" class="ww-pigment__index">')[0]+"</svg>";
if(bare(surface)!==seaColumn())throw Error("Check the three service layers");
export const pigment=(svg,ground)=>{
 const keep=svg.replace(/ data-cut="(?!flag"|point")[^"]+"/g,"");
 if(!/data-cut="(flag|point)"/.test(keep))throw Error(ground+" has no registration marks");
 return keep.replace('class="ww-print"',`class="ww-print ww-copper" data-ground="${ground}"`);
};
export function applyInk(body){
 for(const [plate,ground] of [[surface,"sea"],...[...signs,weave].map(s=>[s,"scene"]),...operations.map(op=>[op.svg,op.stock])]){
  const original=bare(plate);
  if(body.split(original).length!==(plate===weave?4:2))throw Error("Check the reference plate "+ground+" "+original.slice(0,150));
  body=body.replaceAll(original,()=>pigment(plate,ground));
 }
 return body;
}
