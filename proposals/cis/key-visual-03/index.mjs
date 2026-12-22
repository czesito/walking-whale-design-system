import {read} from "./graphics.mjs";
const manifest=type=>JSON.parse(read("../../../"+type+"/index.json")).items.map(item=>({...item,source:type}));
// This review records the 41 entries from round 03. Later additions have
// their own trials and must not change the published questionnaire.
export const groups=[
 ["basics","版面與識別的用法","layout type logo kicker rule-accent motion layers"],
 ["way","找路和換頁","topbar drawer footer toc"],
 ["read","文章和圖說","prose pull-quote tldr code figure article-list"],
 ["act","操作與填寫","button chip filter form"],
 ["reply","狀態和回饋","status-badge callout loading empty error toast"],
 ["data","卡片和資料","card stat table"],
 ["home","首頁、服務與聯絡","hero waterline section-opener services steps cta contact"],
 ["work","案例、圖版和團隊","folio plate case-list team"]
].map(([id,name,parts])=>({id,name,parts:parts.split(" ")}));
const reviewed=new Set(groups.flatMap(g=>g.parts));
const inventory=[...manifest("components"),...manifest("patterns")].filter(item=>reviewed.has(item.name));
if(reviewed.size!==41)throw Error("Check the round 03 selection");
const role={logo:"檢查擺放和留白，沿用定稿向量",type:"檢查不同場合的用法，沿用定稿字體",motion:"只看何時需要動，畫面為靜止截圖",
 "rule-accent":"章題下的短線",waterline:"早期封面版型，和本輪的起浪分開看","form":"只取姓名和信箱欄位","contact":"聯絡頁的表單區"};
export const library=groups.flatMap(g=>g.parts.map(name=>{
 const entry=inventory.find(i=>i.name===name);
 if(!entry)throw Error("Missing "+name);
 return {...entry,area:g.id,note:role[name]||""};
}));
if(inventory.length!==library.length||new Set(library.map(row=>row.name)).size!==inventory.length)throw Error("Check the system inventory");
export const catalog=library.map(r=>[r.name,r.zh,r.area]);
