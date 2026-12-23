import {facts as f,read,stages,tasks,rows} from "./inventory.mjs";
import {key,each,logo,rule} from "../first-meeting-04/ui.mjs";
import {escape} from "../transfer-12/common.mjs";
import {mark,sample} from "../system-08/common.mjs";
import {data} from "../../../tools/graphics/offline.mjs";
import {readFileSync} from "node:fs";
const root=path=>new URL("../../../"+path,import.meta.url);
const file=path=>data("image/svg+xml",readFileSync(root(path)));
const mono=p=>`<span lang="en">${escape(p).replace(/([/.~-])/g,"$1<wbr>")}</span>`;
const number=n=>n.toLocaleString("en-US");
const mb=(n,d=1)=>(n/1048576).toFixed(d);
const stat=(a,b)=>`<div class="ww-fw__stack ww-fw__stack--tight"><strong class="ww-fw__name">${a}</strong><p class="ww-fw__aside">${b}</p></div>`;
const pair=(t,p)=>`<div class="ww-fw__stack ww-fw__stack--tight"><strong>${t}</strong><p>${p}</p></div>`;
const box=(t,stuff,tag="")=>`<details class="ww-fw__register" ${tag}><summary>${t}</summary><div class="ww-fw__stack">${stuff}${rule}</div></details>`;
const note=t=>`<p class="ww-fw__aside">${t}</p>`;
export const openAudit=(label="看完整盤點與 44 項清單")=>key(label,'data-audit-open aria-controls="audit"',"link");
const counts=Object.keys(stages).map(stage=>rows.filter(r=>r.stage===stage).length);
const wave=Array.from({length:44},(_,i)=>{
 const group=i<counts[0]?0:i<counts[0]+counts[1]?1:i<44-counts[3]?2:3;
 const height=[30,21,13,6][group],x=i*10+group*7+2;
 return `<path d="M${x} 34v-${height}" stroke="currentColor" stroke-width="${group===2?5:3}" opacity="${[1,.65,1,.42][group]}"/>`;
}).join("");
export const ruler=`<figure class="ww-fw__stack ww-fw__stack--tight">
<svg viewBox="0 0 462 38" width="100%" height="38" preserveAspectRatio="none" role="img" aria-label="一筆代表一項，依可沿用、分情境、補實例與官網階段分組">${wave}</svg>
<figcaption class="ww-fw__aside">${counts[0]} 沿用　${counts[1]} 分情境　${counts[2]} 補實例　${counts[3]} 官網階段</figcaption>
</figure>`;
export const sampleType=`<figure class="ww-fw__stack">
 <div lang="en" class="ww-fw__stack ww-fw__stack--tight"><span class="ww-fw__aside">01　 Cormorant Garamond<br>　　 Source Serif 4</span>
  <h2>What we notice</h2><p class="ww-body">The last place is still open. Can we promise it to the person on the phone?</p>
 </div>${rule}
 <div lang="en" class="ww-fw__stack ww-fw__stack--tight"><span class="ww-fw__aside">02　 Marcellus<br>　　 Libre Baskerville</span>
  <h2 class="ww-fw__name">What we notice</h2><p class="ww-fw__prose">The last place is still open. Can we promise it to the person on the phone?</p>
 </div><figcaption class="ww-fw__aside">01 是基礎樣式。02 是已定的閱讀字體。兩段正文都是 17 px，使用檔內字型。</figcaption></figure>`;
export const sampleMark=`<div class="ww-fw__stack"><div class="ww-logo-slot ww-logo-slot--sm">${logo(true)}</div>
 ${note("正式署名。中英共用完整的英文主標誌，保留半個骨架高的淨空。")}
 ${box("辨認哪些是舊路徑",`<p>下面是舊檔案，僅供辨認引用。這次不重選標誌。</p>${each(["en","zh"],lang=>`<div class="ww-fw__stack ww-fw__stack--tight"><img width="206" src="${file("assets/wordmark/walking-whale-wordmark-horizontal-"+lang+"-abyss.svg")}" alt="僅供辨認的舊橫式字標"><small class="ww-fw__aside">${mono("wordmark-horizontal-"+lang+"-abyss.svg")}</small></div>`)}`)}
</div>`;
const header=sample("chapter-nav").replaceAll("../../assets/mark/walking-whale-navigation-abyss.svg",mark("abyss")).replace(/<nav [^]*?<\/nav>/,`<nav class="ww-chapters__links" aria-label="Report sections">
<a href="#r-scope" data-ww-surface>Overview</a>
<a href="#r-state" aria-current="location">Identity</a>
<a href="#r-records">Inventory</a>
<a href="#r-sources">Sources</a>
<a href="#r-plan">Release</a></nav>`).replace('#route-en-home','#r-scope').replace("back to the surface","report overview").replace('class="ww-chapters" data-ww-chapters','class="ww-chapters" lang="en" data-ww-chapters');
const diffNames={new:"新增目錄",modified:"目錄有改動",same:"目錄相同"};
const ref=source=>`<p class="ww-fw__aside">${mono(source)}</p>`;
function entry(x){
 return `<details class="ww-fw__register" data-entry-name="${x.name}" data-stage="${x.stage}" data-task="${x.task}" data-diff="${x.diff}">
 <summary>${x.no}　${x.zh}　<span data-size>${stages[x.stage]}</span></summary>
 <div class="ww-fw__stack ww-fw__stack--tight"><p>${x.next}</p>${note(escape(x.title)+"　/　"+diffNames[x.diff])}
 ${ref("取用　"+x.entry)}${ref("說明　"+x.prompt)}${x.entry!==x.original?ref("原例　"+x.original):""}
 ${x.files.length?ref("比對檔案　"+x.files.join("　")):""}${rule}</div></details>`;
}
const changes=`<div class="ww-grid ww-grid--2">
${pair("正式識別","B5 × G3 直式主標誌、B13 × D10 方形小圖有各自的母檔與檢查碼。上方骨架用在已有完整署名的重複導覽。舊橫式、舊骨架另查依賴後再決定去留。")}
${pair("圖庫與色彩","24 個操作圖示和 6 個分類圖形，各有 16、24、32 px。18 張圖版有多種取景。留隙、接面、分筆繼續使用。插圖用銅橘指出關鍵，人物替代圖保持原印。狀態綠要有文字。")}
${pair("品牌文字","先想到 Walking Whale，再有走路鯨魚。對外從夥伴多年練成的工作談起，說明想長期一起做事。使用 bespoke 和 partners。沿用現有服務事實，服務表達留到網站設計再細修。")}
${pair("英文與繁中","英文閱讀已有完整層級和本機字型。新增的 28 個變數裡，27 個供閱讀使用，1 個是插圖重點色。原有 119 個值不變。繁中規則和 20 項語言覆寫仍在，尚未完成新版排印校樣。")}
</div>`;
const applied=`<div class="ww-fw__stack">
${pair("選單用素頁","平板、觸控和窄欄從右上角開啟。章名底線、單一關閉鍵。展開 310、關閉 215、選章 155 毫秒。桌機排得下時用整列。下方可用真實元件跳到報告各節。")}
${header}
${pair("索引和轉介","圖文並讀，按需打開標籤。最近一篇放搜尋上方。用篇名與圖做分享預覽，附一個帶回團隊的問題。")}
${pair("平台工作","等待時保留附時間的前值。變動前後並看，部分完成在原列逐筆標明，交接先讀待辦。")}
${pair("手冊","從任務找，先看範例，先複製來源路徑，再展開程式。需要舊稿時回存檔查，現行入口不列設計沿革。")}
${pair("文件","初談分開兩個聲音，合作章節左右並讀，黑白報價逐段小計，表頭兩端對齊，簽署左右並排。")}
${pair("可並用的三組","查無結果時，有可信近似解就提出，否則讓人自選放寬哪項。回覆未知時，單筆先查原單，交接可看時間線。提案初見用實物，有明確數據時用四個數字。")}
${note("規則收在 foundations/applications.md。英文工作合樣可直接試用，正式範例還要從校樣中獨立出來。")}
</div>`;
function inventory(){
 return `<div class="ww-fw__stack">
 ${ruler}
 <p>沿用表示目前做法足以保留。分情境要寫明何時用哪套做法。補實例代表日常路徑還不足以單獨示範完整行為。官網階段只保留共用規則，這次不做網站整合。</p>
 ${note("這是交付建議。另列的 Git 差異只比較各自目錄，未包含上層共用樣式和編譯結果。原有 38 項中，17 個目錄有改動、21 個目錄相同，新增 6 項。")}
 <div class="ww-grid ww-grid--2" data-when-active hidden>
 <label class="ww-fw__field">查名稱、路徑或工作<input type="search" id="lookup" autocomplete="off" placeholder="例如清單、table 或狀態"></label>
 <div class="ww-entry"><label for="kind">按處理方式</label><div class="ww-writing"><select id="kind"><option value="">全部</option>${each(Object.entries(stages),([k,s])=>`<option value="${k}">${s}</option>`)}</select></div></div>
 </div>
 <div class="ww-fw__axis"><p class="ww-fw__aside" id="found" role="status">共 44 項</p>${key("只看缺實例的 10 項",'id="open-gaps" data-when-active hidden',"link")}${key("清除篩選",'id="clear-parts" data-when-active hidden',"plain")}</div>
 <div class="ww-grid ww-grid--2">${each(Object.entries(tasks),([task,zh])=>`<section class="ww-fw__stack ww-fw__stack--tight" data-task-group><strong>${zh}　<span class="ww-fw__aside">${task}</span></strong>
 <div>${each(rows.filter(x=>x.task===task),entry)}</div></section>`)}</div>
 </div>`;
}
const progress=i=>`<div class="ww-fw__axis"><p class="ww-fw__cap" lang="en">CIS　/　${i}</p>${key("回去填答","data-audit-close hidden data-when-active","link")}</div>`;
const x=f.folders.design;
const ratio=(100*x.proposals.bytes/f.trees.design.bytes).toFixed(1);
const before=`<div class="ww-fw__stack">
 <p>兩個遠端都核對過。以完成第 12 輪時的兩個提交固定比較，後續本輪工作另列。數量按 Git 追蹤的檔案計算，不含歷史、壓縮和工作目錄內未追蹤內容。</p>
 ${ref("main　"+f.main)}${ref("design/visual-refactor　"+f.tip)}
 <div class="ww-grid ww-grid--2">
 ${stat("265 → 1,339","檔案從 "+mb(f.trees.main.bytes,2)+" MiB 增至 "+mb(f.trees.design.bytes,2)+" MiB。新增 1,074、修改 108、刪除 0。")}
 ${stat("38 → 44","30 個元件和 8 個版型，增加到 33 個元件和 11 個版型。簡報另外計算。")}
 ${stat("119 → 147","設計變數。兩邊列出的 71 組色彩配對都通過。這個檢查不涵蓋每張畫面的可用性。")}
 ${stat("74 → 495 kB","未壓縮的 ww.css。folio.css 約 284 kB，含頁面、比較稿和問卷的樣式。不能把整個檔案直接刪除。")}
 </div>
 ${pair("新增 3 個元件與 3 個版型","章節導覽、故事切換、案例標籤，以及水面留白、案例圖版、圖文編排。詳見下方逐項對照。")}
 ${box("逐目錄核對檔案數",each(Object.entries(x),([k,v])=>`<div class="ww-fw__axis"><strong lang="en">${k==="."?"root":k+"/"}</strong><span class="ww-fw__aside">${f.folders.main[k]?.files||0} → ${v.files} 件　${number(v.bytes)} B</span></div>`))}
</div>`;
const technical=`<div class="ww-fw__stack">
 ${pair("01　只移出提案","在隔離目錄重建第 12 輪檔案樹，移出 proposals/。原始檢查和設計系統文件站均可建置，但工作合樣、互動實作和舊圖對照不在裡面。")}
 ${pair("02　再移出歷程","一併排除 decisions/、specs/、CHANGELOG.md。檢查讀不到變更紀錄，文件站讀不到決策目錄。剩下 "+f.subset.files+" 檔、"+mb(f.subset.bytes,2)+" MiB，這個數字只是試拆結果。")}
 ${pair("03　只修依賴","僅在副本調整檢查清單及文件站歷程數字。建置、檢查和產站重新通過。保留下來的原始檔裡，掃到 "+f.links.sources+" 份檔案有 "+f.links.hits+" 處相對連結會指向移出的 "+f.links.targets+" 個目標。")}
 ${note("其中 82 處連向提案，59 處連向決策，2 處連向規格，1 處連向變更紀錄。計算來源為 Markdown、HTML、CSS，略過需另轉換路徑的來源頁。未計入外部網址、程式動態引用與頁內錨點。")}
 ${pair("04　測試既有取用方式","套件乾跑列出 350 個檔案，有編譯結果，沒有根目錄 SKILL.md、內容規範、母檔和建置工具。可以作為執行時的素材，無法單靠它交付完整設計系統。README 原先指向不存在的 v0.2.0 標籤，已改用完整提交碼。沒有發布套件。")}
 ${pair("05　另一份規格也要同步","此次看到的 Walking Whale HTML 技能指向 7e31e31，內附 30 個元件與 8 個版型。更新 main 不會改到已安裝的技能。先確認誰仍用這個入口，再安排同步。")}
 ${pair("06　簡報要用實際內容量一次","中英各 20 頁。英文第 11 頁換成 Marcellus 後，標題多一行，Chrome 和 WebKit 分別量到內容區多出 18 與 17 px。只換正文沒有這個問題。保留新字體並修短標題後，兩者都能排下。原稿未改。")}
 ${pair("07　本輪已修復的取用問題","章節導覽改為素頁預設。原先下載包的英文 HTML 和來源不同步，已重建並驗證。Claude 的匯出腳本原本停在 project-meta，修正後會輸出 44 個元件與版型預覽，另有封面。文件站建置已帶入圖庫頁與素材。這些修正只在設計分支。")}
 ${note("文件站是這個 repo 的設計系統說明頁。公司官網程式、資料與服務都不在本次盤點範圍。")}
</div>`;
const gate=`<div class="ww-fw__stack">
 ${pair("先把範例放回標準路徑","把文章索引與轉介、整套清單和三組例外處理、合作文件放進可編輯的獨立範例。44 項手冊和範例在移除提案後仍能運作。")}
 ${pair("讓 Codex 只拿到一套答案","入口從 README 到 SKILL，再按任務到路徑與範例。保留現行品牌思想、規範、母檔、字體與授權、工具、測試。舊稿、決策日誌、問卷、影片、重複壓縮檔留在存檔。")}
 ${pair("釐清舊輸出和下游","舊橫式與鯨骨、簡報內頁、公開說明頁、Claude 匯出與本機技能分別查引用。公開頁目前仍數歷程。保留有使用者的介面，不把舊圖教給新作品。")}
 ${pair("驗收一份全新的檔案樹","重新建置、逐條驗路徑。從乾淨副本完成一篇案例、一個有中斷的清單與黑白報價。核對操作、鍵盤、減少動態、A4 分頁、3:2 簡報與選定的繁中範圍。")}
 ${pair("合併仍需您決定","保留設計分支作為存檔。日後只把審過的乾淨檔案樹帶到 main，核對和當時 main 的實際差異後另行確認。單純壓成一筆提交仍會帶入當下全部檔案。")}
 ${pair("之後的工作順序","CIS 結案後才完整檢視官網前端、完善官網設計。設計確認後才修改現有前端，最後再加入 AI 客服等新功能。")}
 </div>`;
export function report(){
 return `<section id="audit" class="ww-fw__frame ww-fw__intro ww-fw__stack" aria-labelledby="audit-title">
 <div id="r-scope" tabindex="-1" class="ww-fw__stack">
 <div class="ww-rv__title">${logo(true)}<span>合併前盤點　13</span></div>
 <h1 tabindex="-1" id="audit-title">現在適合合併嗎？</h1>
 <p>我建議保留已定的設計，先補交付缺口。main 是設計分支的祖先，盤點時設計分支領先 48 個提交、落後 0 個。最容易出錯的地方是同一個任務有兩份不同答案。</p>
 ${rule}
 <div class="ww-grid ww-grid--2">${stat(ratio+"%","盤點時提案資料佔整棵檔案樹的比重。"+x.proposals.files+" 檔、"+mb(x.proposals.bytes)+" MiB。") }${stat("10 / 44","建議先補完整範例的項目。其餘多數可沿用或按情境選用。")}</div>
 <div class="ww-fw__flow" data-when-active hidden>${key("找 44 項","data-section-target='r-records'","link")}${key("看試拆結果","data-section-target='r-sources'","link")}${key("看交付條件","data-section-target='r-plan'","link")}</div>
 ${box("查看兩個提交與各目錄數字",before)}</div>
 <section class="ww-fw__stack" id="r-state" tabindex="-1">${progress("01　Identity")}<h2>已確定，可以接著用</h2>${changes}${box("檢視第 12 輪採用的搭配與選單",applied)}</section>
 <section class="ww-fw__stack" id="r-records" tabindex="-1">${progress("02　Inventory")}<h2>44 項交付清單</h2>${inventory()}</section>
 <section class="ww-fw__stack" id="r-sources" tabindex="-1">${progress("03　Sources")}<h2>移出歷程之後</h2>${technical}</section>
 <section class="ww-fw__stack" id="r-plan" tabindex="-1">${progress("04　Release")}<h2>我會怎麼驗收</h2>${gate}</section>
 <div class="ww-fw__flow" data-when-active hidden>${key("回去填答","data-audit-close","button")}${key("回到報告開頭","data-section-target='r-scope'","link")}</div></section>`;
}
