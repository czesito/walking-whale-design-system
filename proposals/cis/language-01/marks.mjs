import {sizes} from "../structure-01/symbols.mjs";
import {fmt} from "./drawing.mjs";
export {sizes};
export const actions=["find","filter","switch","check"];
export const descriptions={find:"Search",filter:"Filter",switch:"Switch view",check:"Confirm"};
const outline=d=>`<path d="${d}"/>`;
const mass=d=>`<path d="${d}" stroke="none" fill="currentColor" fill-rule="evenodd"/>`;
const arc=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${r*2} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
const circle=(x,y,r)=>outline(arc(x,y,r));
const dot=(x,y,r)=>mass(arc(x,y,r));
const block=(x,y,w,h)=>`M${x} ${y}h${w}v${h}h${-w}Z`;
const slot=(x,y,h)=>`M${x} ${y}q-${h*.65} ${h} 0 ${h}q${h*.65} 0 0 -${h}Z`;
const over=(a,b,c)=>({16:a,24:b,32:c});

// All coordinates refer to the final CSS size. Do not scale the largest
// master down to a smaller artboard. The feature count changes at each size.
function camera(n,v){
  const [x,y,h,m,cy,r]=over([2.125,5,7.5,8,8.75,2.25],[2.75,7,12,12,13,3.8],[4,9,16,16,17,5.25])[n];
  const dim=n-2*x;
  const rim=over(1.125,1.5,2)[n];
  const top=block(x+rim,y-rim,rim*2,rim);
  const finder=n===16?"":block(n-x-rim*2.6,y+rim,rim*1.6,rim);
  if(v==="c"){
    return mass(block(x,y,dim,h)+top+arc(m,cy,r)+finder)+dot(m,cy,n===16?1:1.85);
  }
  const hair=over(.9,1.25,1.75)[n],low=cy+hair;
  if(v==="a"){
    return outline(block(x,y,dim,h))+mass(top+finder)+circle(m,cy,r)+
      (n===32?outline("M4 15H8M24 15H28M13.5 17Q13.5 14.5 16 14.5"):"");
  }
  const d=over(.625,.75,1)[n];
  const outer=r+over(1.7,2.4,3.2)[n];
  return outline(`M${x} ${cy-d}V${y}H${n-x}V${cy-d}`)+mass(top+finder)+circle(m,cy,r)+
    mass(`M${x-d} ${cy}H${m-outer}Q${m-outer} ${low+2} ${m-r} ${y+h+d}H${x-d}Z M${n-x+d} ${cy}H${m+outer}Q${m+outer} ${low+2} ${m+r} ${y+h+d}H${n-x+d}Z`)+
    (n===16?"":dot(m,cy,n===24?1.25:1.8));
}
function pen(n,v){
  const [x,y,u,k,t,l,m,r]=over([2.125,13.875,4,6,7.5,7,7.4,1.06],[2.75,21.25,5.8,9.5,11.25,10,11,1.42],[4,28,7.5,12,15.25,13.5,14.5,1.85])[n];
  const width=sizes[n].line,clear=width*.465;
  const q=over(6,8.5,11.7)[n];
  const base=`L${n-l} ${n-u}Q${n-q} ${n-k} ${y-width} ${n-t}`;
  const returnEdge=`Q${k} ${q} ${u} ${l}`;
  const body=`M${x} ${y}${base}L${t} ${x+width}${returnEdge}Z`;
  const center=`M${x} ${y}L${m} ${n-m}`;
  const head=`M${t} ${x+width}L${t+width} ${x}L${y} ${n-t-width}L${y-width} ${n-t}Z`;
  // Split ends join a small circular vent. The cap line recedes at 16 px.
  const gap=`L${x} ${y-2*clear}L${m-r*.89-clear} ${n-m+r*.89-clear}A${r*1.12} ${r*1.12} 0 1 1 ${m-r*.89+clear} ${n-m+r*.89+clear}Z`;
  if(v==="c")return mass(`M${x+2*clear} ${y}${base}L${t} ${x+width}${returnEdge}${gap}${head}`);
  if(v==="a"){
    return outline(body+center)+dot(m,n-m,r)+(n===16?"":outline(`M${t+width*1.6} ${x}L${y} ${n-t-width*1.6}`));
  }
  return outline(`M${t-clear} ${x+width+clear}${returnEdge}L${x} ${y}L${n-l} ${n-u}Q${n-q} ${n-k} ${y-width-clear} ${n-t+clear}`+center)+dot(m,n-m,r)+mass(head);
}
const fruit=over(
  ["M7.5 5C5.8 5 5.75 7.5 4.5 9Q1.25 14 7.75 13.75Q14 14 11.35 9.5C10 7.75 10 5 7.5 5Z","M7.7 4Q7.8 1.45 12.85 2Q10.5 5 7.7 4Z",7.65,8.75,1.8],
  ["M11.3 7C8.6 7 8 10.5 6 13Q3.6 16 5.65 19C7.25 21 9.8 21 11.55 20.5Q16.75 22.1 18.6 18Q19.75 15 16.75 12C15 9.5 15 7 11.3 7Z","M11.6 5.25Q12 1.1 19.75 2.8Q16 6.75 11.6 5.25Z",11.6,13.4,2.9],
  ["M15.2 9C11 9 11.5 13.75 8 17Q4 21 7.5 25.5Q10.5 28.8 15 27.25Q21 29 24.5 24Q26.5 20.5 22 16C19.5 12.5 20 9 15.2 9Z","M15.5 6.65Q16.75 1.95 26 3.65Q21 9 15.5 6.65Z",15.45,17,4.25]
);
function pear(n,v){
  const [body,leaf,x,y,size]=fruit[n];
  const seed=slot(x-size*.61,y,size)+slot(x+size*.61,y,size);
  const edge=over("M10 7C11.5 11 10.5 13 8.5 13.45Q13 14 11.75 10Z","M14 8.25C17 15 17 18.75 12.5 20.5Q22 20.5 18 14Z","M18 10C21 16 24 24 17 27.25Q28 26.6 24.7 19Z")[n];
  if(v==="c")return mass(body+leaf+seed);
  const detail=n===32?outline("M14.5 9Q12.5 5.5 16.5 4.25"):"";
  if(v==="b")return mass(leaf+seed+edge)+outline(body)+detail;
  return outline(body)+mass(leaf)+(n===16?"":mass(seed))+detail;
}
function find(n,v){
  const [c,r,p,q,z]=over([6.8,4.45,10,11.5,13.7],[10,7,15,17,21],[13.25,9.15,19.75,22.25,27.25])[n];
  if(v==="c"){
    const s=sizes[n].line,t=s*.82;
    return mass(arc(c,c,r+s*.52)+arc(c,c,r-s*1.1))+mass(`M${p-t} ${p+t}L${z-t} ${z+t*.65}L${z+t*.65} ${z-t}L${p+t} ${p-t}Z`);
  }
  return circle(c,c,r)+outline(`M${v==="a"?p:q} ${v==="a"?p:q}L${z} ${z}`);
}
function filter(n,v){
  const [l,t,m,e,b]=over([2.125,3.25,8,9,13.6],[2.75,4.5,12,13,20.5],[4,6,16,17.65,27.25])[n];
  const d=sizes[n].line;
  const right=`L${m+d} ${e}V${b-d}L${m-d} ${b}V${e}L${l} ${t+d}V${t}`;
  if(v==="a")return outline(`M${l} ${t}H${n-l}V${t+d}`+right+"Z");
  if(v==="b")return outline(`M${l} ${t}H${n-l}M${n-l-d*.8} ${t+2.1*d}L${m+d} ${e}V${b-d}L${m-d} ${b}V${e}L${l+d*.8} ${t+2.1*d}`);
  return mass(`M${l} ${t-.5}H${n-l}V${t+d}`+right+"Z");
}
function switchView(n,v){
  const [l,m,sep]=over([2.25,8,1.5],[3,12,2],[4,16,2.5])[n];
  const d=m-sep-l;
  return [[l,l],[m+sep,l],[l,m+sep],[m+sep,m+sep]].map(([x,y],i)=>{
    if(v==="c")return mass(block(x-.4,y-.4,d+.8,d+.8));
    if(v==="b"&&i===0)return mass(block(x-.6,y-.6,d+1.2,d+1.2));
    return outline(block(x,y,d,d));
  }).join("");
}
function check(n,v){
  const [x,y,m,t,z]=over([2.5,8.25,6.25,12,4.5],[3.5,12.5,9,18,6],[4.75,16.5,12,23.75,8])[n];
  const delta=sizes[n].line*1.13;
  if(v==="c")return mass(`M${x-delta*.55} ${y}l${delta} ${-delta}L${m} ${t-1.4*delta}L${n-x-delta*.4} ${z-.9*delta}l${delta} ${delta}L${m} ${t+delta}Z`);
  return outline(`M${x} ${y}L${m} ${t}`+(v==="b"?`M${m+delta*1.25} ${t-delta*1.25}`:"")+`L${n-x} ${z}`);
}
const makers={camera,pen,pear,find,filter,switch:switchView,check};
export function strokes(id,n,v){
  if(!makers[id]||!sizes[n]||!["a","b","c"].includes(v))throw Error("bad study "+id);
  return makers[id](n,v).replace(/\d+\.\d{5,}/g,x=>String(fmt(+x)));
}
export function glyph(id,n,v,w=n){
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${w}" viewBox="0 0 ${n} ${n}" fill="none" stroke="currentColor" stroke-width="${sizes[n].line}" stroke-linejoin="round" stroke-linecap="butt" aria-hidden="true" focusable="false">${strokes(id,n,v)}</svg>`;
}
