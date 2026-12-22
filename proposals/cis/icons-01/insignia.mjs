// Independent studies for the small brand mark. Never transform or replace
// the signed B5 × G3 lockup. Each study has 16, 32 and large optical drawings.
import {readFileSync} from "node:fs";
const old=readFileSync(new URL("../../../assets/icon/walking-whale-icon.svg",import.meta.url),"utf8");
const path=d=>'<path d="'+d+'" fill="currentColor" fill-rule="evenodd"/>';
const group=(transform,body)=>'<g transform="'+transform+'">'+body+'</g>';
const p=(...paths)=>paths.map(path).join("");
const master=readFileSync(new URL("../../../assets/source/walking-whale-logo.svg",import.meta.url),"utf8");
const pieces=master.match(/<path fill-rule="evenodd" d="([^"]+)/)[1].match(/M[^M]+/g);
const original=idx=>p(...idx.map(i=>pieces[i]));
const skull=(n)=>{
 if(n===64)return group("translate(1 20) scale(.077 .096) translate(276 13)",original([0,1,3]));
 if(n===32)return p("M4 26C14 18 39 17 49 18Q60 20 57 38L49 32L43 35C33 29 16 25 4 26ZM21 23Q44 22 53 27Q47 20 21 23Z","M1 40C23 44 35 40 46 36Q50 37 49 43C30 51 10 46 1 40Z","M3 36Q21 35 34 31L40 35Q28 41 3 36Z");
 return p("M5 26Q17 16 44 16Q59 16 59 35L44 32Q23 25 5 26Z","M1 37Q30 39 45 33L50 42Q25 52 1 37Z");
};
const comma=(n,x,y,turn,k=1)=>group(`translate(${x} ${y}) rotate(${turn}) scale(${k})`,
    path(n===16?"M-6 0Q0 -5 6 0C16 10 10 27 -3 35C2 22 3 12 -6 0Z":"M-4 1Q-6 -1 2 -2C10 0 14 15 10 22Q7 31 -3 36C3 25 4 14 -4 1Z"));
const rib=(n,list)=>list.map(z=>comma(n,...z)).join("");
const notch=(x,y,a,k=1)=>group(`translate(${x} ${y}) rotate(${a}) scale(${k})`,
    path("M-3 0V-4Q-3 -6 2 -5L2 -1L5 0V6L-5 5L-5 0Z"));
function turn(n){
 const micro=n===16;
 // Recenter the rotated jaw including the tip, retaining the optical gap to the tail.
 const fit=piece=>group(({16:"translate(5.1 2) scale(.965)",32:"translate(4.7 2) scale(.95)",64:"translate(4 2) scale(.932)"})[n],piece);
 const head=group("translate(-1 -2) rotate(-12 27 28)",skull(n));
 if(micro)return fit(head+p("M63 14C102 21 111 94 57 91C20 89 27 46 53 53C39 56 38 78 58 79C89 80 90 36 64 30Z","M60 36Q79 42 66 64L55 72Q65 56 55 42Z"));
 let ribs=rib(n,[[56,32,19,.85],[68,32,6,.99],[79,40,-5,.84]]);
 const spine=n===32?p("M62 13Q78 14 85 28L78 34L62 25ZM88 32Q97 40 97 60H91Q91 44 83 37Z"):
   [[65,18,12,.88],[75,22,35,.89],[84,29,49,.85],[91,39,66,.88],[95,50,75,.76],[95,59,93,.68]].map(q=>notch(...q)).join("");
 return fit(head+spine+ribs+p("M90 64C88 80 69 94 52 93C28 92 21 66 38 58Q49 53 56 65Q44 59 39 69C32 86 65 94 83 66Z",
    "M49 46Q52 46 48 52L31 57L21 57L38 49Z"));
}
function stride(n){
 const micro=n===16;
 const head=group("translate(2 13) scale(.815 1)",skull(n));
 if(micro)return head+p("M53 30Q67 29 68 45Q70 60 53 64C59 55 61 43 53 40Z",
    "M46 57Q54 59 49 68Q39 86 16 86C31 79 34 61 46 57Z",
    "M62 69Q69 62 74 68L85 82L73 82Z",
    "M67 30Q88 29 92 8Q102 30 74 42Z","M74 48L84 43L77 60L72 61Z");
 let s=head;
 s+=p("M42 58Q45 54 50 58Q49 65 43 69L38 66Z",
   "M36.5 68.5L42 72Q36 85 14 86Q27 80 28 78Z",
   "M65 68Q73 69 80 78Q84 79 90 80Q77 87 64 77L60 73Z");
 s+=rib(n,[[52,42,4,.74],[62,43,6,.67],[71,42,6,.54],[79,39,0,.41]]);
 if(n===32)return s+p("M51 31Q65 31 74 28L76 36Q64 40 52 38Z","M78 26Q89 20 93 8Q98 23 80 34Z");
 return s+[[52,34,-3,.73],[61,34,-3,.69],[70,33,-9,.63],[78,30,-23,.56],[85,25,-37,.47]].map(q=>notch(...q)).join("")+
    p("M87 21Q91 18 94 8Q98 16 91 23Z");
}
function profile(n){
 const disk="M50 3A47 47 0 1 0 50.01 3Z";
 const upper=n===16?"M11 39C37 22 75 21 76 54Q49 36 11 46Z":
    "M9 39C26 27 51 23 63 28C72 31 76 42 74 53C67 47 62 44 56 49Q32 37 9 44Z";
 const lower=n===16?"M10 54Q37 59 57 48L65 61Q39 74 10 61Z":
    "M8 58Q29 63 52 54Q58 52 63 59Q37 74 8 62Z";
 const fore=n===16?"M61 69L77 62Q70 81 42 85Z":
  "M72 59Q77 61 65 73L53 82L39 86Q55 73 60 66Z";
 const cut=n===16?"":"M13 51Q31 51 44 46L51 50Q36 57 13 54ZM79 35Q96 47 80 67Q85 52 79 35Z";
 return path(disk+upper+lower+fore+cut)+(n===64?p("M15 37Q48 20 65 33Q51 29 15 37Z","M61 34Q66 34 69 40Q61 39 61 34Z"):"");
}
function initial(n){
 const face=master.match(/ d="(M-4\.817[^Z]+Z)/)[1];
 if(n===16)return p("M2 17H23L37 65L46 42L38 17H56L72 65L85 17H98L76 85H64L51 60L41 85H27Z");
 // The central stroke is separated where the two stems meet.
 return group("translate(55 48) scale(.52 .586) translate(-4 -569)",path(face));
}
function breach(n){
 const tail=n===16?"M21 73Q35 73 42 95Q29 95 21 84Q13 93 1 89Q7 70 21 73Z":
 "M18 72C24 67 25 73 27 75C33 81 45 77 47 96C39 89 25 93 21 80C17 90 4 82 1 90Q4 76 13 76Z";
 const arc=n===16?
 "M17 77C17 42 44 7 82 8C109 8 95 37 58 46Q89 20 69 24Q37 29 26 77Z":
 "M17 78C18 44 44 11 81 7C111 4 97 31 62 46Q85 28 87 20C89 4 34 24 24 77Z";
 const fin=n===16?"M57 38Q58 62 31 69Z":"M62 30C53 40 55 59 33 65C39 59 40 44 62 30Z";
 return group("translate(2 1.4) scale(.974)",p(arc,tail,fin)+(n===16?"":path("M54 52Q79 46 91 30Q77 52 54 52Z"))+
   (n===64?path("M54 56Q66 55 77 48Q67 56 54 56Z"):""));
}
export const motifs=[
 ["k1","回游","Coil",turn],["k2","踏步","Stride",stride],["k3","弧顎","Jaw",profile],
 ["k4","刻字","Initial",initial],["k5","破水","Breach",breach]
];
export const oldPath=old.slice(old.indexOf("<g "),old.lastIndexOf("</svg>"));
export const smallSizes=[16,32,64];
export function drawMark(id,n){
 if(!smallSizes.includes(n))throw Error("Invalid study size");
 if(id==="k0")return group("translate(5 17.45) scale(.13778)",oldPath);
 return motifs.find(row=>row[0]===id)[3](n);
}
export function isolated(id,n,width=n){
 return `<svg viewBox="0 0 100 100" width="${width}" height="${width}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${id.toUpperCase()}">${drawMark(id,n)}</svg>`;
}
