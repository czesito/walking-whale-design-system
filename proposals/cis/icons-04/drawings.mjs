// One 100-unit drawing per combination. Placement is independent of use and size.
import {current,vintage,group} from "../icons-02/drawing.mjs";
import {elements,compose} from "../icons-03/parts.mjs";
import {fit} from "../icons-03/catalog.mjs";

const place=(x,y,a,s,t,u,v,body)=>group(`translate(${x} ${y}) rotate(${a}) scale(${s} ${t}) translate(${-u} ${-v})`,body);
const {head,step,tail,body}=elements;

// The lighter nod rotates the upper jaw another 4.5 degrees. Keep the lower
// jaw proud of it. Separate transforms keep the opening and wrist clear.
const nod=place(56.5,24.3,-7.5,.0717,.0975,453,125,
 current(0)+group("translate(-7 2)",current(1,3)));
const halfStep=place(51.35,37.9,20,.137,.131,404,230,current(20))+
 place(50.5,50.4,28,.166,.15,455,331,current(12))+
 place(55.5,55.4,-6,.105,.113,510,308,current(11));
const openCurl=place(59.7,85.7,13,.2,.159,525,439,vintage(2));

// D10 and D08 use the irregular outlines of the signed master, including
// the notches on both sides of a joint. D08 takes only the counts from B07.
const joint=(x,y,a,s)=>place(x,y,a-18,.119*s,.115*s,497,42,current(22));
const spine=rows=>rows.map(r=>joint(...r)).join("");
const shoulders={2:[484,76],8:[565,84],9:[637,100],10:[704,120],13:[776,147],15:[846,168]};
const ribs=rows=>rows.map(([id,x,y,a,s,t])=>place(x,y,a,s,t,...shoulders[id],current(id))).join("");
const ten=spine([
 [63.05,15.25,4,1.2],[73.22,17.56,19,1.224],[82,23.35,40,1.24],
 [88.7,31.65,62,1.24],[92.2,41.6,81,1.22],[92.6,52.6,99,1.207],
 [89.22,62.7,116,1.195],[83.5,71.25,133,1.174],[75.76,78.15,145,1.148],[66.65,83.45,159,1.102]
])+ribs([
 [2,61.1,21.2,10,.099,.116],[8,70.55,23.86,16.45,.111,.14],
 [9,77.65,29.6,26.75,.11,.139],[10,82.31,38.9,37,.119,.13],
 [13,85.2,49.1,49,.134,.141],[15,82.95,60.55,58,.14,.133]
]);
const eight=spine([
 [63.62,15.6,7,1.391],[76.3,18.85,26,1.476],[86.16,26.7,51,1.493],
 [91.42,38.4,73,1.505],[91.85,51.7,96,1.506],[88.65,64.38,119,1.457],
 [79.74,75.33,139,1.39],[67.94,82.75,156,1.287]
])+ribs([
 [2,61.1,21.95,10,.118,.116],[8,71.05,24.8,19.2,.135,.138],
 [10,79.4,33.3,31,.151,.144],[13,84.35,44.68,44,.158,.142],
 [15,83.52,57.71,52.5,.164,.138]
]);

export const pieces={
 head:[head[0],nod,head[2]],step:[step[0],halfStep,step[1]],
 tail:[tail[0],openCurl,tail[1]],body:[body[0],ten,body[1],eight]
};
export const poseIndex={
 k0b:[0,0,0],b13:[1,1,1],b02:[2,2,0],
 b04:[0,2,2],b14:[1,1,2],b15:[2,2,2]
};
export const detailIndex={d13:0,d10:1,d09:2,d08:3};
export const poses=Object.keys(poseIndex),details=Object.keys(detailIndex);
export const codes=poses.flatMap(p=>details.map(d=>p+"-"+d));
export function partsFor(code){
 const [p,d]=code.split("-"),[h,s,t]=poseIndex[p];
 return [["head",h],["body",detailIndex[d]],["step",s],["tail",t]];
}
export const drawing=(code,part=(a,i)=>pieces[a][i])=>partsFor(code).map(v=>part(...v)).join("");
export const crop=p=>poseIndex[p][0]===2?fit("2100"):fit("0000");
export function placed(code,content=drawing(code)){
 const [cx,cy,f]=crop(code.split("-")[0]);
 return group(`translate(50 50) scale(${f}) translate(${-cx} ${-cy})`,content);
}
export const originals={"k0b-d13":"0000","b02-d13":"2100","b04-d13":"0110","b04-d09":"0111"};
for(const [k,m] of Object.entries(originals))if(drawing(k)!==compose(m))throw Error("Changed reference "+k);
