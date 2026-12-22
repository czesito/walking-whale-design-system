import {library} from "../key-visual-03/index.mjs";
// The three omissions were not marked for redesign. Preserve their decisions.
const stages=[
 ["service","01　服務與合作",{
  layout:"主圖與問題共用同一條閱讀起線。手機先看物件，再看當事人會問的問題。",
  "section-opener":"先讓人看見這一章能解答什麼，試排代號和操作退到頁邊。",
  kicker:"索引用等寬字。一眼看出編號和能力分組，編號也找得到圖上的位置。",
  "rule-accent":"把實心短條換成斷開一處的細線，短的一段對應編號。",
  motion:"主視覺持續慢游，選到的圖層才移動。表單錯誤和工作回應保持靜止。",
  services:"讓訪客從一個名額、三件物品或自己手上的難題理解服務。",
  steps:"保留相識、理解、成形。每一步都留下雙方已經談懂的事。"
 }],
 ["evidence","02　案例與人物",{
  folio:"翻到另一個行業，保留讀者剛才詢問的能力和所選的讀法。",
  card:"一篇案例以圖、事件和可核對的工作內容獨立成頁，連讀時拿掉外框。",
  plate:"圖版先給物件，編號指出影響判斷的部位。可以單獨印出和帶走。",
  "case-list":"從現場的動作認識案例。單篇活用大圖，並讀模式可以同時展開多個領域。",
  team:"肖像需本人同意。無照片時，改用能對回個人的海洋生物圖版或字母合圖。"
 }],
 ["conversation","03　初談與操作",{
  cta:"給還沒有明確題目的人一個可以開口的理由，旁邊保留先看作品的選擇。",
  button:"確認動作試深藍實底和文字引線。跳頁保留明確去向和分筆箭頭。",
  form:"一次只問一件事。欄位保留標籤、已填內容與貼近問題的修正方法。",
  contact:"只有一個聯絡方式。摘要可以回頭修正，真正送出前另由本人決定。"
 }],
 ["identity","04　正式署名",{
  logo:"完整標誌搭配自帶留白的容器。高度不夠先調整導覽，避免挪用頭像或客服圖形。"
 }],
 ["article","05　閱讀與轉介",{
  topbar:"把完整標誌和常用入口排在同一層。工作中的控制列另外處理。",
  drawer:"手機先列出章名，可以從選單直達案例或初談。關閉回到原來的位置。",
  footer:"結尾給署名和下一個有意義的動作，避免再列一次全站內容。",
  toc:"寬螢幕保留章節位置，窄螢幕從目錄打開。跳章帶著閱讀焦點走。",
  layers:"年層只表示實際讀到的頁數，永遠搭配可讀的數字。",
  prose:"正文沿用英文字級、行距和 52 ch 欄寬。圖可以比文字寬。",
  "pull-quote":"獨立引句保留說話的人和場合。這輪用虛構對話，正式稿只收可公開原話。",
  tldr:"篇名前後留下一句可以轉述的觀察，用正文斜體收短。",
  code:"等寬字保留縮排，複製後原地確認。複製失敗時選取程式碼。",
  figure:"引線落到圖版的觀察點。圖說另起一行，讓轉寄後仍看得懂。",
  "article-list":"同一本筆記用章次、標題和箭頭連讀。每個章名可直接打開。"
 }],
 ["desk","06　反覆使用的工具",{
  chip:"一般分類用文字，可篩選時才加上選取線和按下狀態。",
  filter:"切換時顯示目前筆數和總數。查無結果可以一鍵還原。",
  "status-badge":"狀態以圖示和文字同時呈現。綠色只表示已確認。",
  callout:"寫清楚誰有權處理保留名額，讓補充說明靠近名冊。",
  loading:"更新時保留前次結果和閱讀位置，說明正在查什麼。",
  empty:"查無資料時解釋原因和下一步，明確區分更新失敗。",
  error:"失敗先交代前次內容還在。就地提供重試，保留篩選條件。",
  toast:"完成訊息留在動作旁，幾秒後收起。可查驗的狀態仍留在表中。",
  stat:"數量和單位在一起，另外寫出資料來源及範圍。",
  table:"時間用等寬字，窄螢幕仍看得到時段、對象和狀態，備註另行展開。"
 }]
];
const index=library.filter(r=>!["type","hero","waterline"].includes(r.name));
export const batches=stages.map(([view,label,edits])=>({view,label,parts:Object.keys(edits),edits}));
export const records=batches.flatMap(g=>g.parts.map(k=>{
 const origin=index.find(r=>r.name===k);
 if(!origin)throw Error("Missing entry "+k);
 return {key:k,label:origin.zh,en:origin.en,where:g.view,edit:g.edits[k]};
}));
if(new Set(records.map(r=>r.key)).size!==38||index.length!==records.length)throw Error("Check the review set");
export const indexDoc=`# 38 件改版提案

[回到 04](README.md) · [離線 HTML](../ww-cis-first-meeting-04.zip) · [原有圖錄](../key-visual-03/catalogue.md)

勾選重畫的 38 件依情境而排。點名稱可核對舊稿。本輪一起試用，確定讀法與操作後才逐件整理成正式規格。品牌標誌只改用法。已選定的英文字級、水面與下潛方向繼續沿用。

`+batches.map(g=>`## ${g.label}

| 元件與舊稿 | 這次試的做法 |
|---|---|
${records.filter(r=>r.where===g.view).map(r=>`| [${r.label} · ${r.en}](../key-visual-03/existing/${r.key}.jpg) | ${r.edit} |`).join("\\n")}`).join("\\n\\n")+"\\n";
