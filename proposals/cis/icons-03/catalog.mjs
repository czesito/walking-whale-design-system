import {studies as second} from "../icons-02/catalog.mjs";
import {assemblies,axes,elements} from "./parts.mjs";

// [key, short name, plate title, reading, optical centre x/y, uniform scale].
// This is one placement per mark. The circle never changes the art or the scale.
export const posture=[
 ["b01","仰首","Lift","把上顎往上轉，腳與尾圈留在原位。身體像要離開地面，原本的腳步也顯得輕了。"],
 ["b02","俯行","Looking down","吻端稍微向下，視線落在往前跨的腳上。頭和腳的距離最短，最容易看見牠在看路。"],
 ["b03","張口","Open jaw","把下顎往下打開，讓一線紙白穿過嘴角。腳往胸口收一點，給下顎更多空間。"],
 ["b04","跨步","Long stride","保留 K0B 的頭骨。前腳和尾圈一起往左伸，前腳下那一段空白像是剛踩過的地面。"],
 ["b05","收步","Close curl","把腳收到胸下，尾端也向內捲。頭顯得更長，捲尾更像一小塊化石。"],
 ["b06","疏骨","Wider joints","張開下顎，前腳跨出，椎節之間多留一點白。這是拼圖裡四個部位都換過的組合。"]
];
export const reduction=[
 ["b07","短捲","Short curl","上顎稍抬，保留五根肋骨。短尾在前腳下收住，尾端留著幾個突起的骨節。",49,46,.855],
 ["b08","六節","Six joints","沿用 K0B 的弧顎，背上留六節，肋骨減到三根。尾圈加厚，讓前腳和尾巴縮小後還各有一塊空白。",49,46,.926],
 ["b09","寬顎","Broad jaw","換成兩塊較大的顎骨，保留背部細小的節奏。第一眼會先看到嘴，上下顎之間的白也更亮。",49,46,.885],
 ["b10","折弧","Broken arc","把背脊連成幾段弧，尾端在腳下放開。仰首和敞開的尾端一起把視線帶出圓外。",49,46,.855],
 ["b11","整弧","Full sweep","頭骨和腳沿用 B08，背脊和尾椎連成兩道弧。縮小後外形最連貫，代價是少了化石般的節奏。",49,46,.926],
 ["b12","剪影","Silhouette","把顎骨也簡成兩片。先看嘴和尾圈能否認出鯨，再看三根肋骨夠不夠讓它像走路鯨魚。",49,46,.898]
];
export const lettering=[
 ["p01","起步","First step","左邊第一筆踩出腳印，右端保留一點襯線。那道斷口沿用 K4A 的想法，讓字母同時有腳跟和前掌。",49,45,.826],
 ["p02","並足","Side by side","把 W 最外側的兩筆變成左右鞋印，兩個腳跟用同一座中峰相連。遠看先讀到 W。",50,46,.88],
 ["p03","錯步","In stride","右腳往前，左腳還在身後，W 的兩個低點也跟著錯開。走路的動作最明顯，字形也變得活潑。",51,49,.81],
 ["p04","節拍","Three beats","把 W/ 的斜線刻成三節，接回 K4A 的斷筆。縮小時留意它會不會和 W 的末筆合在一起。",49,49,.811],
 ["p05","踏斜","Forward slash","讓斜線落到基線以下。前掌和腳跟共用一個方向，保住 W/ 的讀法，也可能讓人讀成驚嘆號。",49,50,.803],
 ["p06","趾尖","Toe marks","把斜線的上端拆成三趾。多了腳印的線索，也更容易讓人把它看成動物的足跡。",50,47,.794]
];
export const impressions=[
 ["p07","鞋紋","Tread","從鞋印挖出一個 W，兩端的襯線一直開到外緣。縮小後字仍看得出來，卻也容易像燈泡。",52,50,.974],
 ["p08","掌心","Initial","把 W 刻在前掌，腳印和字母都很直白。和 P07 比較時，可以看五趾會不會讓人先想到足部保健。",54,49,.91],
 ["p09","藏鰭","White fluke","沿著前掌留出一對尾鰭，讓紙白一路連向足弓。輪廓最像腳印，鯨的線索要晚一點才看見。",54,49,.91],
 ["p10","趾骨","Five toes","五個腳趾下方藏著定稿的鯨頭。肋骨排成足弓，尾巴向內捲成腳跟。",51,49,.876],
 ["p11","骨印","Fossil print","和 P10 共用同一個頭、足弓與腳跟。只把五趾換成背脊的骨節，讓足跡也帶著自然史圖版的樣子。",51,49,.917],
 ["p12","潮痕","Rib print","把頭骨和肋骨簡成四塊弧形，尾端留下一節小突起。骨節和腳跟都留下了，鯨頭更難辨認。",50,49,.918]
];
export const families={stance:posture,weight:reduction,letter:lettering,trace:impressions};
export const captions={stance:"踏地的姿勢",weight:"骨節與輪廓",letter:"字母裡的腳印",trace:"腳印裡的鯨"};
export const past=["k0b","sl1","sl2","sl3","sl4","k4a"].map(k=>second.find(r=>r[0]===k));
export const studies=[past[0],...Object.values(families).flat(),...past.slice(1)];
export const controls=[
 ["頭骨",["原顎","仰首","俯看","張口"]],
 ["步姿",["原步","跨步","收步"]],
 ["尾圈",["原捲","長尾","緊捲"]],
 ["骨節",["原骨","疏骨"]]
];
export const mixes=axes.reduce((codes,axis,i)=>{
 const variants=elements[axis];
 if(variants.length!==controls[i][1].length)throw Error(axis);
 return codes.flatMap(d=>variants.map((_,j)=>d+j));
},[""]);
export const menu={assemblies,controls,mixes,prior:past.slice(1).map(r=>r[0])};
export const fit=code=>[49,46,[.926,.855,.961,.866][Number(code[0])]];
