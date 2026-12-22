// DR-024. Four controls and three subjects are reproduced from the comparison
// sheet. Additional sizes use their own paths. All coordinates include margins.
import {strokes,sizes} from "./reference/marks.mjs";
export const optical=Object.fromEntries(Object.entries(sizes).map(([n,{line,inset}])=>[n,{line,inset}]));
export const dimensions=[16,24,32];
export const groups=[
 ["find","Find and view","查找與檢視",[
   ["search","Search","查找"],["filter","Filter","篩選"],["sort","Sort","排序"],
   ["grid","Grid view","格狀檢視"],["list","List view","清單檢視"],["open","Open externally","開啟外部連結"]
 ]],
 ["move","Navigation","移動與導覽",[
   ["back","Back","返回"],["forward","Forward","向前"],["expand","Expand","展開"],
   ["collapse","Collapse","收起"],["undo","Undo","復原"],["redo","Redo","重做"]
 ]],
 ["edit","Editing","編輯與確認",[
   ["add","Add","新增"],["remove","Remove","移除"],["edit","Edit","編輯"],
   ["copy","Copy","複製"],["confirm","Confirm","確認"],["close","Close","關閉"]
 ]],
 ["keep","Keep and share","儲存與分享",[
   ["download","Download","下載"],["upload","Upload","上傳"],["share","Share","分享"],
   ["link","Link","連結"],["bookmark","Bookmark","加入書籤"],["archive","Archive","封存"]
 ]],
 ["category","Categories","分類",[
   ["camera","Camera","相機"],["pen","Fountain pen","鋼筆"],["pear","Pear","梨"],
   ["book","Book","書冊"],["bowl","Bowl","瓷碗"],["circuit","Circuit board","電路板"]
 ]]
];
const source={camera:"camera",pen:"pen",pear:"pear",search:"find",filter:"filter",grid:"switch",confirm:"check"};
export const catalog=groups.flatMap(([group,,,members])=>members.map(([id,en,zh])=>({
  id,en,zh,group,role:group==="category"?"M2":"U2",origin:source[id]?"reference":"extension"
})));
const p=d=>`<path d="${d}"/>`;
const ink=d=>`<path d="${d}" stroke="none" fill="currentColor" fill-rule="evenodd"/>`;
const disc=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="none" fill="currentColor"/>`;
const ring=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`;
const index=n=>dimensions.indexOf(n);
const path=(...series)=>n=>p(series[index(n)]);
const fig=(...series)=>n=>{const [open,solid]=series[index(n)];return p(open)+ink(solid);};
const mirrored=(draw,vertical=false)=>n=>draw(n).replace(/d="([^"]+)"/g,(_,d)=>{
  // Partners are mirrored in design coordinates so the output needs no transforms.
  let axis=0;
  const out=d.replace(/[A-Za-z]|-?\d*\.?\d+/g,t=>{
    if(/[A-Za-z]/.test(t)){if(!"MLQCZ".includes(t))throw Error(t);axis=0;return t;}
    return axis++%2===Number(vertical)?String(n-Number(t)):t;
  });
  return 'd="'+out+'"';
});
const back=path(
  "M7 3L2.125 8L7 13M4.375 8L14.125 8",
  "M10 4.75L2.875 12L10 19.25M5.75 12L21.25 12",
  "M14 6L4 16L14 26M7.5 16L28 16"
);
const expand=path("M3 5.5L8 10.5L13 5.5","M4 8L12 16L20 8","M5 10.5L16 21.5L27 10.5");
const undo=path(
  "M6 3L2.25 6.75L6 10.5M4.5 6.75L10.25 6.75C15 6.75 15 13.1 10.5 13.1L8 13.1",
  "M9 4L3 10L9 16M5.875 10L15.75 10C23 10 23 19.5 16 19.5L11 19.5",
  "M12 5L4 13L12 21M8 13L21 13C30.25 13 30.25 26.25 21 26.25L15 26.25"
);
const upload=path(
  "M4.5 5.75L8 2.25L11.5 5.75M8 4.5V10M2.25 9.75V13.5H13.75V9.75",
  "M6.25 8.75L12 3L17.75 8.75M12 5.75V15M3 14.75V21H21V14.75",
  "M8.25 12L16 4.25L23.75 12M16 8V20M4.25 19.25V27.75H27.75V19.25"
);
const load=path(
  "M8 2.125V7.5M4.5 6.5L8 10L11.5 6.5M2.25 9.75V13.5H13.75V9.75",
  "M12 2.75V12M6.25 9L12 14.75L17.75 9M3 14.75V21H21V14.75",
  "M16 4V16.25M8.25 12.25L16 20L23.75 12.25M4.25 19.25V27.75H27.75V19.25"
);
const drawings={
  book:fig(
    ["M2.25 4Q5.5 3.5 8 5.4Q10.5 3.5 13.75 4V12Q10.5 11.4 8 13Q5.5 11.4 2.25 12Z","M7.35 5H8.65V11.2H7.35Z"],
    ["M2.75 5.25Q7.5 4 12 7.25Q16.5 4 21.25 5.25V17.75Q16.25 16.95 12 20.2Q7.75 16.95 2.75 17.75ZM12 7.25V17.25","M4.75 13.65Q7.1 13.25 10 15.25V16.75Q7.2 15 4.75 15.4ZM14 15.25Q16.9 13.25 19.25 13.65V15.4Q16.8 15 14 16.75Z"],
    ["M4 6.75Q10.5 5 16 9.25Q21.5 5 28 6.75V24Q21.5 22.5 16 26.75Q10.5 22.5 4 24ZM16 9.25V23","M6.5 18Q10.25 17.5 13.5 20.1V22.5Q10.25 20 6.5 20.25ZM18.5 20.1Q21.75 17.5 25.5 18V20.25Q21.75 20 18.5 22.5Z"]
  ),
  bowl:fig(
    ["M2.125 5.25H13.875C13.2 13.5 2.8 13.5 2.125 5.25Z","M5.25 12.9H10.75V14.25H5.25Z"],
    ["M2.75 7.75C2.75 3.75 21.25 3.75 21.25 7.75S2.75 11.75 2.75 7.75ZM3.4 10.7C6 20.75 18 20.75 20.6 10.7","M7.25 19.75H16.75V21.5H7.25Z"],
    ["M4 10C4 4.5 28 4.5 28 10S4 15.5 4 10ZM4.6 13.5C7 27 25 27 27.4 13.5M9.25 15.75Q10.25 18.25 12.5 19","M10 26H22V28.5H10Z"]
  ),
  circuit:n=>{
    const [s,t,pos]=[[4.75,3,[6,10]],[6.5,4.25,[8.5,12,15.5]],[8.25,5.5,[10,14,18,22]]][index(n)];
    const end=n-s,a=optical[n].inset;
    return p(`M${s} ${s}H${end}V${end}H${s}Z`+pos.map(k=>`M${a} ${k}H${t}M${n-t} ${k}H${n-a}M${k} ${a}V${t}M${k} ${n-t}V${n-a}`).join(""))+
      (n===16?"":disc(n===24?10:12.5,n===24?10:12.5,n===24?1.25:1.7));
  },
  back,forward:mirrored(back),expand,collapse:mirrored(expand,true),undo,redo:mirrored(undo),upload,download:load,
  sort:path(
    "M2 4H9.75M2 8H7.25M2 12H5.125M11 4V10.875M8 10L11 13L14 10",
    "M2.5 5H15M2.5 11.75H11.5M2.5 18.5H8.25M17 5V16.375M12.5 14.75L17 19.25L21.5 14.75",
    "M3.75 6.25H19M3.75 15.75H15.5M3.75 25.25H11M22 6.25V22M16 19.5L22 25.5L28 19.5"
  ),
  list:n=>{
    const [x,left,end,start,step,r]=[[2.75,5.5,14,4,4,.93],[4,8,21,5.25,6.75,1.32],[5.25,10.25,28,7,9,1.62]][index(n)];
    return [0,1,2].map(i=>disc(x,start+step*i,r)+p(`M${left} ${start+step*i}H${end}`)).join("");
  },
  open:path(
    "M7 3.5H2.5V13.5H12.5V9M8.75 2.5H13.5V7.25M11.875 4.125L6.5 9.5",
    "M11 5H3V21H19V13M13.25 3H21V10.75M19 5L9 15",
    "M14 6.5H4.25V27.75H25.5V18M17.5 4.25H27.75V14.5M25 7L11.75 20.25"
  ),
  add:path("M8 2V14M2 8H6.125M9.875 8H14","M12 3V21M3 12H9.75M14.25 12H21","M16 4V28M4 16H13M19 16H28"),
  remove:path("M2 8H14","M3 12H21","M4 16H28"),
  close:path("M3 3L13 13M3 13L6.625 9.375M9.375 6.625L13 3","M4.5 4.5L19.5 19.5M4.5 19.5L10.25 13.75M13.75 10.25L19.5 4.5","M6 6L26 26M6 26L13.75 18.25M18.25 13.75L26 6"),
  edit:fig(
    ["M8.25 5.25L3.25 10.25L2.25 13.75L5.75 12.75L10.75 7.75Z","M9 3.85L11.5 1.5L14.5 4.5L12.15 7Z"],
    ["M13 7L4.25 15.75L3 21L8.25 19.75L17 11Z","M14 5.45L17.65 2L22 6.35L18.55 10Z"],
    ["M17.5 9L5.75 20.75L4 28L11.25 26.25L23 14.5ZM8.5 18.25L13.75 23.5","M19 7L23.4 3L29 8.6L25 13Z"]
  ),
  copy:path(
    "M6 6H13.5V13.75H6ZM3.75 10H2.25V2.25H10V3.75",
    "M8.25 8.25H21V21.25H8.25ZM5.5 15H3V2.75H15V5.5",
    "M11 11H27.75V28H11ZM7 20.5H4.25V4H21V7"
  ),
  share:n=>{
    const [x,y,r,t,h]=[[4,3.75,1.5,6.55,1.35],[5,5.125,2.125,8.5,1.72],[6.75,7,2.75,11.25,2.2]][index(n)];
    const m=n/2;
    return ring(x,m,r)+ring(n-x,y,r)+ring(n-x,n-y,r)+p(`M${t} ${m-h}L${n-t} ${y+h}M${t} ${m+h}L${n-t} ${n-y-h}`);
  },
  link:path(
    "M7.5 5.4L10 2.9C12.2 .7 15.3 3.8 13.1 6L10.6 8.5M8.5 10.6L6 13.1C3.8 15.3 .7 12.2 2.9 10L5.4 7.5M5.5 10.5L10.5 5.5",
    "M10.75 7.8L14.5 4C18.1 .4 23.6 5.9 20 9.5L16.2 13.25M13.25 16.2L9.5 20C5.9 23.6 .4 18.1 4 14.5L7.8 10.75M8 16L16 8",
    "M14.25 10.6L18.75 6.1C23.5 1.4 30.6 8.5 25.9 13.25L21.4 17.75M17.75 21.4L13.25 25.9C8.5 30.6 1.4 23.5 6.1 18.75L10.6 14.25M10.5 21.5L21.5 10.5"
  ),
  bookmark:path(
    "M3.75 2.25H12.25V13.75L8 10.5L3.75 13.75V4",
    "M5 2.75H19V21.25L12 16.5L5 21.25V5.5",
    "M6.5 4H25.5V28L16 21.5L6.5 28V7.75"
  ),
  archive:path(
    "M2.25 2.75H13.75V5.5H2.25ZM3.25 7.25V13.25H12.75V7.25M6.5 8.75H9.5",
    "M2.75 4H21.25V8H2.75ZM4.25 10.5V20.5H19.75V10.5M9.5 12.5H14.5",
    "M4 5H28V10.5H4ZM5.75 14V27H26.25V14M12.5 16.75H19.5"
  )
};
export function draw(id,n){
  if(!dimensions.includes(n))throw Error("Select 16, 24 or 32 CSS px.");
  if(Object.hasOwn(source,id))return strokes(source[id],n,"b");
  if(!Object.hasOwn(drawings,id))throw Error("Unknown symbol "+id);
  return drawings[id](n);
}
