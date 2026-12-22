// Original line work from 04–07. Give individual impressions a role without
// editing their outlines. The original colors remain underneath every proof.
import {people} from "../home-06/people.mjs";
import {seaColumn} from "../home-06/column.mjs";
import {projects} from "../home-06/work.mjs";
import {stories} from "../home-07/story.mjs";
import {seam} from "./story.mjs";
import {wrap} from "../first-meeting-04/engrave.mjs";
import {each} from "./common.mjs";

export const colors=[
 ["p0","原印","Original","深藍與潮藍為主，沿用第 07 輪配色。"],
 ["p1","雙藍","Two blues","亮藍畫受光面，靛藍留在陰影。"],
 ["p2","銅橘","Copper","讓一小處銅橘先被看見，其餘沿用原印。"],
 ["p3","藍橘","Blue and copper","藍色區分近遠，暖色落在最值得注意的細節。"],
 ["p4","手彩","Hand tint","讓銅橘、亮藍和靛藍走入較大的色塊，保留刻線。"]
];
export const areas=[
 ["sea","海洋剖面","Services"],["fauna","人物替代圖","People"],
 ["scene","初談圖示","First meeting"],["work","案例示意圖","Projects"]
];
export const animals=[
 ["ray","鬼蝠魟","Reef manta ray"],["shell","鸚鵡螺","Chambered nautilus"],
 ["fish","飛魚","Flying fish"],["jelly","海月水母","Moon jelly"],["whale","藍鯨","Blue whale"]
];
export const workList=[
 ["pool","泳道","Otter Swim Club","blue"],["floor","桌位","Gam Tong","paper"],
 ["lineage","族譜","Wucheng Tang Digital Ancestral Hall","paper"],
 ["entry","作品","TISDC 2026","deep"],["access","門鎖","SKON PLUS","blue"],
 ["parts","零件","EE Source","mist"],["notes","紀錄","Shining Paws Cattery","mist"]
];
const examples=new Map(projects.flatMap(a=>a.list.map(row=>[row[0],row])));
const paths=/<path\b[^>]*>/g;
function register(svg,assign,guard){
 let k=0;
 const ink=svg.replace(paths,p=>{
  const stroke=p.includes('fill="none"');
  const mark=p.match(/ d="([^"]*)"/)?.[1]||"";
  const tone=p.match(/class="ww-print__(\w+)"/)?.[1];
  const role=assign({i:k++,d:mark,stroke,tone,p});
  return role?p.replace("<path ",`<path data-cut="${role}" `):p;
 });
 if(guard&&guard!==k)throw Error("Artwork changed. Review the "+k+" paths.");
 return ink;
}
const whale=({d,stroke})=>{
 if(d.startsWith("M25 152"))return stroke?"contour":"body";
 if(d.startsWith("M716 37"))return stroke?"contour":"shadow";
 if(d.startsWith("M316 175"))return stroke?null:"flag";
 if(d.startsWith("M27 16"))return "fold";
 if(d.startsWith("M26 157"))return stroke?null:"wash";
 if(d.startsWith("M83.3 "))return "fleck";
 if(d.startsWith("M192 199"))return "shadow";
 if(d.startsWith("M66 14")||d.startsWith("M623 ")||d.startsWith("M737 "))return "hatch";
};
const inkBySpecies={
 ray:({d,stroke})=>{
  if(d.startsWith("M400 147")&&!stroke)return "body";
  if(d.startsWith("M391 357")||d.startsWith("M365 156"))return "shadow";
  if(d.startsWith("M339 146")&&!stroke)return "flag";
  if(d.startsWith("M56 87"))return "hatch";
  if(d.startsWith("M163."))return "point";
  if(d.startsWith("M63 88"))return "fleck";
 },
 shell:({i,stroke})=>{
  if(i===1)return "wash";
  if(i===3)return "flag";
  if(!stroke)return "shadow";
  if(i>75)return "hatch";
  if(i%3===2)return "body";
  if(i%9===4)return "fold";
 },
 fish:({i})=>["wash","contour","flag","body",null,"fleck","hatch","hatch","light",null,"fold",null,"point",null,null][i],
 jelly:({i})=>{
  if(i<24)return i%3?"fold":"contour";
  if(i<29)return i===25||i===27?"flag":"shadow";
  if(i===29)return "wash";
  if(i===31)return "body";
  if(i===32)return "fold";
  if(i===33)return "shadow";
  if(i>=37)return "point";
 },
 whale
};
const species=[...people.matchAll(/<svg[^>]+class="ww-print"[\s\S]*?<\/svg>/g)].map(x=>x[0]);
if(species.length!==5)throw Error("Expected five species");
function animalArt([id,,en],j){
 const part=species[j];
 if(!part.includes('aria-label="'+en+'"'))throw Error(en);
 return register(part,inkBySpecies[id],[28,78,15,41,22][j]);
}
export const creatures=animals.map(animalArt);

// A single dark sheet. Registration lines and the numbers stay unchanged.
function section(){
 let slice,local;
 const sheet=seaColumn().replace(/<g data-(?:slice|station)="[012]">|<path\b[^>]*>/g,tag=>{
   if(tag.startsWith("<g")){
    slice=tag.includes("slice")?Number(tag.split('"')[1]):-1;
    local=0;
    return tag;
   }
   if(!(slice>=0))return tag;
   const count=local++;
   return register(tag,k=>{
    const {d,stroke,tone,p}=k;
    if(slice===0){
     if(d.startsWith("M-5-85")||d.startsWith("M-11-99"))return stroke?null:"flag";
     if(d.startsWith("M-15-69")&&!stroke)return "light";
     if(d.startsWith("M-72 5")&&!stroke)return "shadow";
     if(d.startsWith("M488 76"))return "point";
     if(count===0||count===8)return "body";
     if(p.includes('stroke-width="2.18"'))return "point";
     if(p.includes('stroke-width="1.32"')||count===3)return "deep";
     if(tone==="mid")return "shadow";
    }
    if(slice===1){
     if(d.startsWith("M-13 0"))return count>60?"flag":"shoal";
     const key=whale(k);
     if(key)return key;
     if(count>0&&count<24)return "shadow";
     if(d.startsWith("M511."))return "fleck";
    }
    if(slice===2){
     if(tone==="ink"&&stroke&&p.includes('stroke-width="2.1"'))return "stratum";
     if(tone==="mid"&&stroke)return count%3===0?"ridge":"line";
     if(!stroke&&tone==="ink"&&d.includes("a3.6"))return "flag";
     if(count===2)return "substrate";
     if(count>26&&tone==="paper"&&!stroke&&d.length>700)return "bed";
    }
   });
 });
 const labels=[["710","133","01"],["710","408","02"],["710","674","03"]];
 return sheet.replace("</svg>",each(labels,([,y,no])=>`<g aria-hidden="true" class="ww-pigment__index"><circle cx="796" cy="${y}" r="42"/><text x="796" y="${y}" text-anchor="middle" dy=".36em">${no}</text></g>`)+"</svg>");
}
export const ocean=section();
const matchers={
 pool:({d,tone,stroke})=>{
  if(d.startsWith("M29 ")||d.startsWith("M60 "))return "line";
  if(d.startsWith("M26 ")&&tone==="ink")return "shadow";
  if(d.startsWith("M327.5 65")||stroke&&(d.includes("a14 14")||d.includes("h12m-6-6v12")))return "flag";
  if(!stroke&&d.includes("a10.5"))return "body";
 },
 floor:({d,stroke,tone})=>{
  if(d.startsWith("M-26 -15")&&!stroke)return tone==="ink"?"flag":"light";
  if(d.startsWith("M-19-19"))return "fold";
  if(d.startsWith("M13 23"))return "line";
 },
 parts:({d,stroke})=>{
  if(d.startsWith("M-26 ")&&!stroke)return "body";
  if(d.startsWith("M-18 -37"))return "point";
  if(d.includes(" 153h40"))return "flag";
  if(d.startsWith("M-44 ")&&stroke)return "fold";
 },
 lineage:({d,tone,stroke})=>{
  if(d.startsWith("M260 51")||!stroke&&tone==="ink")return "flag";
  if(tone==="mid")return "fold";
  if(tone==="paper"&&!stroke&&d.includes("a12"))return "light";
 },
 entry:({d,stroke})=>{
  if(d.startsWith("M53 0")&&!stroke)return "body";
  if(d.startsWith("M53 28"))return "hatch";
  if(d.startsWith("M231")&&stroke&&d.length&&d.includes("L343")&&d.endsWith("Z"))return null;
  if(d.startsWith("M343")||d.startsWith("M225"))return "flag";
  return "shadow";
 },
 access:({d,stroke,tone})=>{
  if(d.startsWith("M244")||d.startsWith("M346")||!stroke&&d.includes("a8 8"))return "flag";
  if(d.startsWith("M59 69")&&!stroke)return tone==="paper"?"light":"body";
  if(d.startsWith("M267 75"))return "fold";
 },
 notes:({d,stroke})=>{
  if(d.startsWith("M103 139")&&!stroke)return "light";
  if(d.startsWith("M281")||d.startsWith("M307"))return "flag";
  if(d.startsWith("M102")||d.startsWith("M305"))return "fold";
 }
};
export const operations=workList.map(([key,label,title,stock])=>{
 const [,,,draw,tag,choices,results]=examples.get(title);
 return {key,label,title,tag,stock,choices,results,
  svg:wrap(register(draw(),matchers[key]),tag+" illustration","0 0 520 172")};
});
const trim=[
 ({i})=>i===11?"flag":i===0?"light":i===4?"shadow":i===8?"wash":i%4===2?"line":null,
 ({i})=>i===0?"line":i===1?"shadow":i===3?"flag":"body",
 ({i})=>i===0?"light":i===5?"wash":i===2||i===7?"fold":i===8||i===9?"flag":"body"
];
export const signs=stories.map((s,i)=>wrap(register(s.drawing(),trim[i]),s.title,"0 0 80 62"));
export const weave=register(seam(),({i})=>["body","shadow","flag",null][i]);
