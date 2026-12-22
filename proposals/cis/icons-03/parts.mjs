// Anatomy is taken from the signed master and the prior K0B silhouette.
// Coordinates are in a 100 unit em. No drawing here depends on display size.
import {whales} from "../icons-02/whales.mjs";
import {path as p,group as g,current,vintage} from "../icons-02/drawing.mjs";
export const origin=whales.k0b(64);
const parts=origin.match(/<g transform="[^"]+">(?:<path [^>]+\/>)+<\/g>/g);
if(parts?.length!==25||parts.join("")!==origin)throw Error("Check K0B anatomy");
const place=(x,y,a,s,t,u,v,body)=>g(`translate(${x} ${y}) rotate(${a}) scale(${s} ${t}) translate(${-u} ${-v})`,body);
function profile(x,y,a,s,t,open=0){
 const cheek=place(a<-10?283:300,open?191:182,-open,1,1,300,182,current(1,3));
 return place(x,y,a,s,t,453,125,current(0)+cheek);
}
const feet=(a,b,c)=>place(...a,404,230,current(20))+place(...b,455,331,current(12))+place(...c,510,308,current(11));
const curl=(x,y,a,s,t)=>place(x,y,a,s,t,525,439,vintage(2));
const block=(x,y,a,s=1)=>g(`translate(${x} ${y}) rotate(${a}) scale(${s})`,p("M-4 -4H.8Q3 -4 2.1 -.7L2.2 .15L4 .7L3.5 4.2H-3.8Z"));
const seam=[[62.5,15,5],[73,17.2,17],[83,23.1,38],[90,32.6,61],[92.8,44,84],[91.9,55.6,103],[86.7,66.5,125],[79.1,75.7,141,.96],[68.5,82.6,155,.94]];
const comb=seam.map(a=>block(...a)).join("")+p(
 "M60.5 21C73 26 65.6 47.7 53.6 51C61.6 42 63.1 32 60.5 21Z",
 "M70 24C80 29 70 49 60 53Q72.8 40 70 24Z",
 "M77.2 28C87.5 35 76.4 52 67.2 55.05Q80 41 77.2 28Z",
 "M83.5 37Q91 49 71.2 59C78.4 52 83.85 45 83.5 37Z",
 "M86.5 49.1C87 61 77 64 72.8 65Q84 56 86.5 49.1Z",
 "M82.4 61.6C81.45 68 75 71 70 71Q78.7 65.7 82.4 61.6Z");
export const elements={
 head:[parts[0],profile(56.6,26,8,.072,.103),profile(56,23,-12,.07,.093),profile(56.1,22.5,-2,.073,.099,7)],
 step:[parts[22]+parts[23],
   feet([51,37.4,24,.139,.133],[50.6,51.4,26,.204,.175],[55.7,55.1,-10,.115,.117]),
   feet([50.4,37.5,5,.146,.135],[48.6,51.2,3,.16,.108],[55,55.45,9,.118,.106])],
 tail:[parts[24],curl(59.7,85.6,2,.243,.15),curl(59.4,86,32,.139,.136)],
 body:[parts.slice(1,22).join(""),comb]
};
export const axes=Object.keys(elements);
export function compose(code){
 const [h,s,t,b]=[...code].map(Number);
 return elements.head[h]+elements.body[b]+elements.step[s]+elements.tail[t];
}
export const assemblies={k0b:"0000",b01:"1000",b02:"2100",b03:"3200",b04:"0110",b05:"0220",b06:"3111"};
export const lab=Object.fromEntries(Object.entries(assemblies).map(([id,code])=>[id,compose(code)]));
if(compose("0000")!==origin)throw Error("Assembly disagrees with K0B");
