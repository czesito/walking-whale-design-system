import {readFileSync,statSync} from "node:fs";
import {catalogue} from "../transfer-12/inventory.mjs";
export const read=(path)=>readFileSync(new URL(path,import.meta.url),"utf8").replaceAll("\r","").trimEnd();
export const facts=JSON.parse(read("evidence.json"));
export const stages={ready:"沿用",route:"分情境",lift:"補實例",later:"官網階段"};
export const tasks={"Identity":"版面與識別",Navigation:"導覽與定位",Reading:"閱讀與分享",Interaction:"操作與填寫",Feedback:"狀態與回應",Data:"資料與清單","Public pages":"頁面與服務",Projects:"圖版與案例"};
// The initial diff is a property of the two commits. The disposition is a
// separate editorial judgement about what to ship now.
const plan={
 layout:["ready","保留欄寬、間距與共用起線，讓頁面依實際內容取景。"],
 type:["route","閱讀區用 Marcellus 和 Libre Baskerville。一般標題、舊介面和簡報仍要界定套用範圍。","components/prose/reading-en.html"],
 logo:["route","正式署名用完整主標誌。導覽鯨骨與方形小圖各有用途。查清舊橫式路徑的使用者。","foundations/logo.md"],
 kicker:["ready","編號與分類保留不同字距，配合正文起線。"],
 "rule-accent":["route","獨立短線可供舊頁使用。新文章優先用留白和題記分節。"],
 motion:["route","沿用減少動態機制。把一般控制項的收尾和大型首屏動態分開。"],
 layers:["ready","年層承載進度，另給可讀文字。保留閱讀和步驟的不同尺度。"],
 topbar:["route","一般產品列需要其他控制項時可沿用。章節導覽交給 chapter-nav。","components/chapter-nav/chapter-nav.html"],
 drawer:["route","保留配合舊頂欄的展開選單。新章節導覽不要同時載入兩套入口。","components/chapter-nav/chapter-nav.html"],
 "chapter-nav":["ready","素頁已設成預設。整片舒展、底線定位、只留關閉。桌機章名仍排一列。"],
 footer:["ready","用完整主標誌與簡潔回程。日後替換官網內容和真實連結。"],
 toc:["lift","補上隨讀索引、窄螢幕章名和跳轉回焦的獨立範例。"],
 prose:["route","英文長文有獨立字體與淺深樣張。補註的開合及帶回原段要能獨立試用。","components/prose/reading-en.html"],
 "pull-quote":["lift","把靠線引句接進閱讀範例，檢查窄欄與長引文。"],
 tldr:["lift","提供問題、判斷、可試動作三段的實際開場。"],
 code:["ready","保留標題與可複製片段。限制長行只在程式區內捲動。"],
 figure:["lift","保留靜態圖解。把拆版、短引線、書旁小註整理成獨立範例。"],
 "article-list":["lift","補一份圖文索引，含按需篩選、篇首續讀、轉介問題及橫方預覽。"],
 button:["route","英文前進和送出用分筆，確認才用落款。保留舊按鈕樣式給既有介面。"],
 chip:["route","可操作的標籤保留按鈕語意。靜態工作資訊改用 project-meta。","components/project-meta/project-meta.html"],
 filter:["lift","分開示範索引展開條件和平台的集中篩選，保留結果筆數。"],
 form:["route","一般工具用嵌題與就地改正。補上有圖搜尋結果與可加減的數量欄位。"],
 "story-switch":["route","手動書側索引可直接參考。自動輪播只在合適的首頁場景使用，首次操作即停。"],
 "status-badge":["ready","綠色只用於有語意的狀態，旁邊保留明確文字。"],
 callout:["ready","保留有標題的提示，靠近它影響的操作。"],
 loading:["lift","首次讀取與保留前值分開。舊值加時間和核對中，暫停依賴新值的動作。"],
 empty:["lift","保留可選近似解與自行移除條件兩種情境。沒有內容時另給開始的方法。"],
 error:["lift","區分已拒絕與回覆未知。單筆查原單，交接可按時間列出，避免重送。"],
 toast:["route","短暫通知可沿用。需要復原和核對的結果留在觸發動作附近。"],
 card:["ready","相關資料才放同一框內。章節與長文用留白分開。"],
 stat:["ready","數據連同單位與來源呈現。"],
 table:["lift","文章表格保留。另交付可選取的工作清單、明細、批次、衝突和交接流程。"],
 "project-meta":["ready","來源與工作類型是描述文字。可篩選時另給操作入口。"],
 hero:["later","保留一般封面。互動水面與首次接觸的實際編排留到完整官網設計。"],
 waterline:["later","保留圖形與減少動態規則。實際手勢、入水與效能等完整前端盤點後再處理。"],
 "section-opener":["ready","章號、短標、正文同一條起線。"],
 services:["later","共用層保留圖版與標示規則。服務剖面的內容、互動留給官網設計。"],
 steps:["route","順序明確才用步驟。雙方共同探索的過程改採並讀。","foundations/applications.md"],
 cta:["route","一般前進用分筆，具體承諾與確認另有動作。","components/button/button.html"],
 contact:["later","保留聯絡入口。客服對話、真人交接與實際送出排到功能階段。"],
 folio:["route","保留案例閱讀骨架。把校樣、問卷、官網動態樣式與日常載入分開。"],
 plate:["ready","沿用留隙、接面、分筆與彈性裁切。銅橘只標出有意義的局部。"],
 "case-list":["later","先保留圖文索引和任務標籤。每個專案的操作局部須在官網階段另核實。"],
 team:["later","人物插圖用原印。等有故事或已同意的照片再逐人處理。"]
};
const rules={
 drawer:"Use one upper-right trigger for chapter navigation. Keep the product drawer for product controls.",
 "chapter-nav":"Keep a single row on wide screens. Use the plain sheet, an underlined current chapter and a single close control on narrow screens.",
 "article-list":"Pair the title with a detail from the work. Put the most recent reading position above search and reveal tags on request.",
 loading:"Keep the timestamp and previous count visible during refresh. Pause actions that require a fresh count.",
 empty:"Suggest a nearby match when it is reliable, or let the reader remove a condition. Keep the original query until they act.",
 error:"Show the request number and verify the original. For a handover, place the same evidence in time order.",
 table:"Use capacity marks with a number. Compare changed counts, indicate each result and put open work first at handover."
};
export const rows=catalogue.map((d,i)=>{
 const row=facts.inventory.find(item=>item.name===d.name);
 const [stage,next,entry=d.original]=plan[d.name];
 if(!tasks[d.task] || !row || !stages[stage])throw Error(d.name+" "+d.task);
 const base=row.group+"/"+row.name+"/"+row.name;
 if(d.original!==base+".html")throw Error(base);
 const prompt=base+".prompt.md";
 for(const p of [entry,prompt,d.original])if(!statSync(new URL("../../../"+p,import.meta.url)).isFile())throw Error(p);
 return {name:d.name,title:d.title,zh:d.zh,task:d.task,no:String(i+1).padStart(2,"0"),original:d.original,entry,prompt,stage,next,diff:row.status,files:row.files,rule:rules[d.name]||d.rule};
});
if(rows.length!==44||new Set(rows.map(d=>d.name)).size!==44||Object.keys(plan).length!==44)throw Error("Incomplete inventory");
export const guide=catalogue.map(({name,title,zh,task,verb,avoid,related,snippet,path},i)=>{
 const item=rows[i];
 const status={ready:"Use",route:"Move",lift:"Base",later:"Study"}[item.stage];
 return {name,title,zh,task,verb,avoid,related,snippet,path:item.entry,status,rule:item.rule};
});
