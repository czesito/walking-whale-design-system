import {path,group,current,vintage,previous} from "./drawing.mjs";
const ribs=vintage(4,5,7,8,9,...Array.from({length:15},(_,i)=>10+i));
const hook=vintage(2);
// The bowed jaw extends past the upper lip. The master supplies each bone
// on the large plate, the other two sizes use new, wider cuts.
function muzzle(n){
 if(n===64)return current(0,1,3);
 const profile=n===32?path(
   "M6 17Q7 11 21 9Q52 3 76 1C91 0 102 13 99 67Q97 85 94 70L91 58Q88 67 83 58L79 47L75 55Q49 26 11 24C39 20 80 26 93 41Q89 29 83 24Q77 20 83 16C65 10 33 17 6 17Z",
   "M2 56Q29 62 54 46Q61 45 66 52C54 70 35 75 2 56Z",
   "M0 70Q44 89 72 60L81 81C63 106 26 108 0 70Z"):
   path("M4 12Q44 1 75 0C94 0 97 20 97 62L82 47L70 52Q49 31 4 29Z",
   "M0 64Q40 75 67 64L80 82Q39 120 0 64Z");
 return group("translate(-276 -13) scale(7.34 2.73)",profile);
}

const head=(n,rot,x,y,w,h)=>group(`translate(${x} ${y}) rotate(${rot}) scale(${w} ${h}) translate(-453 -125)`,muzzle(n));
const shoulder=(x,y,rot,w,h,b=ribs+hook)=>group(`translate(${x} ${y}) rotate(${rot}) scale(${w} ${h}) translate(-397 -19)`,b);
const step=(x,y,rot,w,h)=>group(`translate(${x} ${y}) rotate(${rot}) scale(${w} ${h}) translate(-404 -230)`,current(12,20));
const aft=(x,y,rot,w,h)=>group(`translate(${x} ${y}) rotate(${rot}) scale(${w} ${h}) translate(-510 -308)`,current(11));
const foot=(x,y,rot,w,h)=>group(`translate(${x} ${y}) rotate(${rot}) scale(${w} ${h}) translate(-374 -253)`,vintage(6));

const bone=(x,y,a,k=1)=>group(`translate(${x} ${y}) rotate(${a-18}) scale(${.119*k} ${.115*k}) translate(-497 -42)`,current(22));
const arc=points=>points.map(row=>bone(...row)).join("");
function arm(id,x,y,rotation,sx,sy,ox,oy){
 return group(`translate(${x} ${y}) rotate(${rotation}) scale(${sx} ${sy}) translate(${-ox} ${-oy})`,current(id));
}
function spine(){
 return arc([[62,15,5],[69.9,16.3,15],[77,19.8,30],[83.4,25.1,47],[88.5,31.8,62],[91.45,39.2,78],[92.55,46.9,90],[91.9,54.8,101],[89.2,62.6,114],[84.8,69.6,128],[79.1,75.7,139,.99],[72.5,80.5,149,.96],[65.35,84.1,157,.92]]);
}
function course(){
 return [
  [2,61,20.3,10,.097,.12,484,76],[8,69,22.4,13,.098,.133,565,84],
  [9,75.3,26.9,16,.089,.13,637,100],[10,80.1,33.1,24,.092,.13,704,120],
  [13,83.5,40.6,32,.11,.147,776,147],[15,85.35,49,40,.12,.138,846,168],
  [23,83.5,58.8,55,.124,.146,916,179],[24,78.45,67.85,66,.137,.159,992,180]
 ].map(params=>arm(...params)).join("");
}
const path32=(x,y,a,w=1)=>group(`translate(${x} ${y}) rotate(${a}) scale(${w})`,path("M-3.4 -3.25H1C2 -3.25 2 -2.2 1.7 -1L1.55 .4L3 .75V3.1H-3Z"));
const row32=rows=>rows.map(row=>path32(...row)).join("");
// The old curl. In the two smaller plates the ribs are spaced further apart.
function turn(n){
 if(n===64)return ribs+hook;
 const narrow=n===16;
 const shell=narrow?
  path("M61 20C83 18 99 39 91 63C89 68 86 70 82 74L78 67Q100 37 60 28Z",
       "M61 31Q76 44 61 58L57.5 54Q64.7 43 61 31Z",
       "M71 34Q86 48 68 62L65 60Q74 55 71 34Z",
       "M75 69L80 77C58 94 43 61 66 64Q53 73 66 73Z"):
  row32([[62,24,8],[70.4,25.1,20],[78.4,28.7,32],[85,34.7,52],[89.45,42,67],[91.3,50.1,86],[90.6,58.6,105],[87.2,66.2,121],[82,72.6,146,.94]])+
  path("M60 29Q66.4 28 66.3 41Q66 50 59 55L58 53.5Q64.3 44 60 29Z",
       "M68 30C76.3 34 76 50 63 57Q73 46 68 30Z",
       "M76.6 34C85 42 79 54 67.2 60Q80 49 76.6 34Z",
       "M83 41.5C90 51 80 60 72 62Q83.8 54 83 41.5Z",
       "M85.6 55.2Q86 65 75 67Q82 62 85.6 55.2Z",
       "M75.7 74.1L78.4 78.6C58.4 89.2 47.5 69 58.35 63.5Q62.5 61 66 64C56 63 54 72 61.6 75L63 71.5L66.5 72.5L66 76.2L70.4 75.8L69.8 72.2L72.6 71.2L74.1 74.6Z");
 return group("scale(7.25795) translate(-5 -17.45)",shell);
}
function a(n){
 return group("translate(5 17.45) scale(.13778)",head(n,-9.4,386,109,.535,.78)+turn(n)+
  (n===64?foot(367,220,0,1.1,1.12):n===32?path("M359 227Q378 245 368 262Q320 309 273 380Q265 297 359 227Z"):path("M334 227L351 275Q294 319 249 383Q240 298 334 227Z")));
}
function b(n){
 const large=spine()+course()+step(51.2,36.75,23,.136,.126)+aft(55.5,55.9,0,.092,.113)+
   group("translate(59.7 85.7) rotate(15) scale(.18 .155) translate(-525 -439)",hook);
 const medium=row32([[62,16,11],[71.7,18.3,23],[80.3,23.9,39],[86.8,31.3,61],[90.2,41,80],[90.6,51.5,98],[88.4,61,110],[83.6,69.5,128],[76.2,77.2,144],[67.4,82.35,158]])+
   path("M61 22C71 27 65.8 47 53.4 52C58.6 44 62.1 37.2 61 22Z",
     "M70.5 25.1C80 32 72 49 60 53.2Q74 39 70.5 25.1Z",
     "M78.8 31.6C87 41.4 73.5 55 67.25 56Q78.2 45.7 78.8 31.6Z",
     "M83.8 43.25Q87.9 56.8 72.5 60.5Q81 53.8 83.8 43.25Z",
     "M84.7 56C85 62 78 67.2 72.8 68Q81.3 62 84.7 56Z",
     "M58.7 82.9L60 88.8C29 91 22 67 37.1 62.3Q43 60 47 64C32.5 62.1 31.5 76.5 42 79L44 75L47.6 77L46 81.5L51.2 83L52.1 78.6L55.5 79.1L55.2 83.3Z",
     "M51 39.9L54.7 43.4L46.5 49Z","M48.6 49.5L52 54Q43 61 33.6 58.3Q42 55 48.6 49.5Z",
     "M56.6 56L60 55Q61.75 62 68 67C59 66 56 61.5 56.6 56Z");
 const tiny=path("M60 10Q88 11 95 40L87 41C82 26 77 22 60 18Z",
  "M95 46Q95 79 65 87L62 78C81 71 84 60 87 46Z",
  "M57 79L59 89Q30 90 31 71Q32 62 47 64Q31 74 57 79Z",
  "M64 25Q80 41 55 55Q63 41 64 25Z","M77 33Q89 55 66 63Q79 51 77 33Z","M49 44L54 52L32 60Z");
 return head(n,-3,56.9,25,.072,.098)+(n===64?large:n===32?medium:tiny);
}
function c(n){
 return group("translate(2.2 1.35) scale(.958)",head(n,22,62,41,.075,.118)+shoulder(69,29,20,.137,.139,turn(n))+
  (n===64?foot(53,53,32,.17,.154):path("M48.7 53.9Q52.6 54 52.6 60L34 69Q36 57 48.7 53.9Z")));
}
export const whales={k0:n=>previous("k0",n),k0a:a,k0b:b,k0c:c};
