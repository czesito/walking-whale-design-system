// Provisional advice is separate from the founder's answers.
const routes={
 read:["讓第一次來的人把一段合作轉給同事","從工作難題進入案例，找到雙方改變想法的那一刻，帶走可轉寄的一頁。","toc case-list card prose figure button toast"],
 talk:["讓人用自己的話開始一場初談","從相似的工作情境進入，說出一個困難，核對要分享的資料，再確認下一步。","services button form callout error loading status-badge contact"],
 project:["讓夥伴找到最新一版並做決定","確認版本，打開差異，留下選擇，看見負責人和下一步。","topbar table status-badge filter button form toast empty"],
 tool:["讓來訪的人帶走一份有用的結果","說明必要的輸入，先做一次，核對結果，再決定如何帶走。","form button loading error empty table status-badge"],
 fit:["從一件真實的困難判斷是否合適","先讀一種工作情境，再看彼此要投入什麼，最後才邀請對方開口。","services steps case-list button contact"],
 refine:["先修品牌與主視覺","把需要調整的措辭、互動和畫面列在一起，先確認剩下的分歧。","type motion hero waterline"]
};
function direction(s){
 const has=(k,v)=>s.answers[k]?.includes(v);
 let plan=pick(s,"next"),basis="依您指定的情境";
 if(!routes[plan]){
  basis="依現有線索暫排";
  plan=({fit:"fit",example:"read",note:"talk",meet:"talk",try:"tool"})[pick(s,"first")]||
   (s.answers.collab?.length&&has("returning","partner")&&!has("reach","public")?"project":"read");
 }
 const [headline,flow,keys]=routes[plan];
 const selected=(s.answers.stock||[]).filter(k=>catalog.some(r=>r[0]===k));
 const keep=k=>({button:"action",card:"entry",form:"input"})[k];
 const rework=k=>selected.includes(k)||(keep(k)&&["solid","rule","both","bound","list","frame","line"].includes(pick(s,keep(k))));
 const parts=keys.split(" ");
 const names=ks=>ks.map(k=>label("stock",k)).join("、");
 const examine=parts.filter(rework),reuse=parts.filter(k=>!rework(k));
 const waiting=selected.filter(k=>!parts.includes(k));
 const advice=[basis+"，"+headline+"。",flow];
 if(plan==="talk"&&has("inquiry","direct"))advice[1]="從一件難題進入，直接選時間，確認如何聯絡。";
 if(plan==="talk"&&has("inquiry","private"))advice[1]="先在本機整理困難，讓對方確認內容，決定要不要分享。";
 if(plan==="tool"&&has("outcome","save"))advice[1]="完成一個步驟，離開，再回到上次的工作位置。";
 if(examine.length)advice.push("這條流程優先重畫或試排的部分有"+names(examine)+"。");
 if(reuse.length)advice.push("可以先借用"+names(reuse)+"的結構走一次。未勾選的舊稿仍保留改版空間。");
 if(waiting.length)advice.push("另有 "+waiting.length+" 件圈選稿留到對應情境，包含"+names(waiting.slice(0,4))+(waiting.length>4?"等":"")+"。");
 if(plan!=="refine"&&["desk","tools","client"].includes(pick(s,"reach")))advice.push("同一個動作會一起看官網和重複操作時的密度。");
 return advice;
}
