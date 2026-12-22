import {camera} from "./camera.mjs";
import {pear} from "./pear.mjs";
import {pen} from "./pen.mjs";
import {plane,path,line,move,dot,group,ids,names,styles} from "./drawing.mjs";

export const plates={camera,pen,pear};
export const labels={a:"完整物件",b:"水面留白",c:"局部放大"};
const detail={camera:"260 145 504 315",pen:"32 229 560 350",pear:"180 254 480 300"};
function reserve(id){
  let s="";
  if(id==="camera"){
    s+=line("M128 401V467Q128 505 165 505H425M597 505H795Q832 505 832 467V401",2.9);
    s+=line("M128 472H384M637 472H832",1.6);
    s+=dot(511,339,183,"",3.1)+dot(511,339,153,"",1.65)+dot(511,339,112,"",2.1);
  }else if(id==="pear"){
    s+=line("M186 388C182 474 287 546 393 519C472 555 596 488 594 396",3.1);
    s+=line("M401 525C470 566 670 505 659 390M397 388C401 438 375 467 393 512",1.8);
    s+=path("M354 524Q371 501 382 509L371 489L394 506L415 485L407 509L436 500L419 520L400 514L390 538L380 518Z","i");
  }else{
    s+=move(480,298,-25.6,line("M-454 0C-396 -18 -312 -53 -262 -95C-224 -67 -197 -59 -148 -54L-148 54C-197 59 -224 67 -262 95C-312 53 -396 18 -454 0Z",3.1)+
      line("M-455 0H-312",2.55)+dot(-309,0,11,"",2.95)+line("M-422 5Q-316 40 -261 81Q-212 52 -169 51",1.7));
    s+=path("M72 493C33 511 35 538 136 536C256 531 359 513 479 524C332 522 226 546 108 543C56 542 13 521 72 493Z","i");
  }
  return plane(s);
}
export const ref=id=>`<use href="#${id}"/>`;
export function framed(id,v,framing,inline=false){
  const above=inline?plates[id](v):ref("art-"+id+"-"+v);
  if(framing==="a")return above;
  if(framing==="c")return `<svg viewBox="${detail[id]}" width="960" height="600" overflow="hidden">${above}</svg>`;
  const y=421;
  const position=content=>id==="pen"?move(0,20,0,content):content;
  const below=position(inline?reserve(id):ref("reserve-"+id));
  // An actual break in the paths. No opacity mask, moving water or reflected image.
  return `<svg width="960" height="${y-10}" viewBox="0 0 960 ${y-10}" overflow="hidden">${position(above)}</svg>
  <path d="M27 ${y}H933" stroke="currentColor" stroke-width="1.9" fill="none"/>
  <svg y="${y+10}" width="960" height="${590-y}" viewBox="0 ${y+10} 960 ${590-y}" overflow="hidden">${below}</svg>`;
}
export function definitions(){
  return ids.map(id=>styles.map(v=>group('id="art-'+id+'-'+v+'"',plates[id](v))).join("")+
    group('id="reserve-'+id+'"',reserve(id))).join("");
}
export function graphic(id,v,f,caption=names[id],inline=false){
  return `<svg class="ww-engraving" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption}" viewBox="0 0 960 600" focusable="false"><title>${caption}</title>${framed(id,v,f,inline)}</svg>`;
}
