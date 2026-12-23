# 變更紀錄

格式依 [Keep a Changelog](https://keepachangelog.com/)，版本依 [Semantic Versioning](https://semver.org/)。

## 尚未發布

### 從閱讀到交接

- [DR-031](decisions/DR-031-reading-and-registers.md) 收錄 13 項英文案例、長文與平台清單決策，包含直接試用與返回、隨讀章名、名額刻度、收合篩選、側頁或底頁、選取模式和批次前核對。
- [第 12 輪](proposals/cis/transfer-12/README.md) 比較四種簡化側欄，原潮線繼續保留。提供可搜尋的文章與案例索引、轉寄摘要與圖檔、六種值班練習、44 件手冊、八張 A4 英文商務樣張和離線問卷。

### 圖版、索引、欄位和閱讀試稿

- [DR-030](decisions/DR-030-plates-stories-and-fields.md) 採用分層、短引線、書旁小註和書側索引。保留折頁。依內容選擇圖錄、文字目錄、少量選項、選單、數量加減和就地回應。加入可獨立取用的範例與選用行為。
- [第 11 輪](proposals/cis/reading-11/README.md) 把 Otter Swim Club 的公開工作範圍延伸為英文案例、長文與離線課表。全部操作使用示例資料。英文首頁試行第一次操作後即停止的初談輪播。

### 控制項與互動圖版

- [DR-029](decisions/DR-029-controls.md) 採用分筆前進、落款確認、底線連結、嵌題欄位、就地改正與慢收。英文範例的封面和聊天共用一支向右的分筆箭頭。
- [第 10 輪](proposals/cis/plates-10/README.md) 在英文首頁與虛構的雙色印刷工坊比較圖版、引線、圖說、故事、搜尋與儲存回應。試用不會改動舊稿的預設樣式。

### 插圖配色與操作試稿

- [DR-028](decisions/DR-028-illustration-ink.md) 採用銅橘局部著色，人物替代圖維持原印。新增 `color.illustration.accent`，引用 `color.chart.3`。附上[向量素材包](assets/downloads/Walking-Whale-Illustrations-09.zip)。
- [第 09 輪](proposals/cis/actions-09/README.md) 在英文首頁與虛構的口述史檔案館試用前進、確認、內文連結和文字輸入。既有按鈕、表單與標籤不會自動套用新規則。

### 章節導覽與閱讀元件

- [DR-027](decisions/DR-027-chapter-navigation.md) 在寬螢幕排列章名，觸控平板和窄欄採右上角 A 潮線。重複導覽使用從定稿生成的兩色鯨骨，正式標誌維持 B5 × G3。
- 新增 `chapter-nav`、`story-switch` 和 `project-meta` 及[離線範例與原稿](assets/downloads/Walking-Whale-Components-08.zip)。建置時依元件清單加入個別行為程式，既有一般選單保留原來用法。
- [第 08 輪](proposals/cis/system-08/README.md)將三件元件放回英文首頁。可在問卷中試配插圖。配色試驗與日常色票分開。

### 頭像與分頁

- [DR-025](decisions/DR-025-footfall-icon.md) 採用 B13 × D10。頭像、分頁和主畫面圖示共用一份方形向量母檔。英文主標誌維持 B5 × G3。
- [小圖素材包](assets/downloads/Walking-Whale-Icon-v1.zip) 含兩色頭像、透明 PNG、SVG、ICO、離線預覽與說明。原有小圖檔名保留，畫布改為正方形。舊版面若設定了寬高，請改為 1∶1。

### 圖庫與圖版

- [DR-024](decisions/DR-024-visual-language.md) 採用 P2 留隙、M2 接面和 U2 分筆。水線、全貌與局部依內容選擇。
- [共用圖庫](assets/downloads/Walking-Whale-Graphics-v1.zip) 提供 24 個動作與 6 個分類，各有 16、24、32 px，另附 18 張深淺底圖版。品牌小圖另見 DR-025。

### 圖文編排與共用圖形

- [DR-023](decisions/DR-023-composition.md) 新增 `ww-composition`、`ww-columns` 和[圖文編排](patterns/plate/plate.prompt.md)。文章、圖版和對照資料依可用寬度分欄，原有版面不變。
- [互動手冊 01](proposals/cis/structure-01/README.md) 提供實際格線、留白、圖版分層、三組分類圖形和紀錄卡試作。[使用規格](foundations/visual-language.md)區分設計分支採用的規則和仍需驗證的畫法。

### 英文閱讀排印

- [DR-022](decisions/DR-022-english-reading.md) 採用合樣 02 的 25 項設定。英文文章和長篇案例使用 `ww-reading`，保留既有介面、中文與簡報的預設排印。
- [淺底與反白 HTML](assets/downloads/Walking-Whale-English-Reading-v1.zip) 可離線閱讀。[可編輯素材包](assets/downloads/Walking-Whale-English-Reading-source-v1.zip) 收錄樣文、樣式表、字型、授權與 B5 × G3 主標誌。

### 數位識別打樣

- 新增可選用的[水面留白](patterns/waterline/waterline.prompt.md)與[案例圖版](patterns/folio/folio.prompt.md)版型。開場腳本由使用該版型的頁面另行載入。
- [官網打樣](proposals/cis/digital-01/README.md)包含三份案例、互動文章、橫式與方形分享圖、影片署名和離線回看單。正式標誌、色票與 icon 沿用原檔。

### Logo

- [DR-021](decisions/DR-021-b5-g3.md) 採用 B5 × G3 作為新版英文主標誌。尾尖與頭頂齊高，Marcellus 字標放大 8%。
- [第二版下載包](assets/downloads/Walking-Whale-Logo-v2.zip)提供深藍、珍珠白與純黑 SVG、透明 PNG、K100 向量 PDF 和 A4 試印頁。
- [圖稿與使用規格](foundations/logo.md) 涵蓋淺底、深底、黑白表頭和留白。頁首、頁尾與中英文簡報範例共用完整英文標誌。
- 產生工具直接讀取已轉外框的母檔。舊橫式檔案仍可載入。Icon 和 favicon 維持原樣。

## v0.2.0（2026-10-07）

3:2 簡報系統，所有設計決定見 [DR-019](decisions/DR-019-slides.md)。

### 簡報

- 固定 1500 × 1000 的舞台，依視窗縮放；頁面不捲動，放不下時在頁面畫出紅色虛線框。
- 依用途分兩種密度：`data-ww-use="talk"`（現場講）與 `"send"`（寄出去讀）。
- 16 種版型：封面、議程、章節開頭、一句話、主張與證據、左主張右證據、大數字、卡片格、對照、流程與圖解、畫面導覽、圖表、引言、滿版圖片、下一步、結尾。
- 頁內互動：逐步揭示（可讓前面的項目退成次要色）、情境切換、可調數字。
- 總覽、閱讀模式（每頁加講稿，手機直式自動進入）、全螢幕、黑畫面、深連結。
- 頁碼用耳塞年層，每頁一層。
- 列印成 3:2 PDF，所有逐步揭示都顯示；在閱讀模式列印就是附講稿的 PDF。
- 中英範例簡報 `dist/deck-zh.html`、`dist/deck-en.html`，樣式、程式與標誌都已內嵌，可以直接複製。

### 給 Claude

- 驗證器檢查簡報契約：用途宣告、一頁一個主張、標題長度、文字預算（talk 中文 120 字、英文 60 words，send 加倍）、清單、卡片格、流程與表格的大小、可調數字的假設、圖表的標題。
- `SKILL.md` 加上「做簡報」。

### 公開網站

- 導覽加上範例簡報。

### 發布管道

- claude.ai 的 Design System artifact 加上「簡報」一節，指向範例簡報。
- walking-whale-slides skill 改寫成以本 repo 為準，鎖定 3:2，鼓勵在適當時發揮創意並主動建議互動（在 claude.ai 由 Czesio 存檔後生效）。

### 已知事項

- GitHub Pages 仍需在 repo 設定中把來源設為 GitHub Actions 後才會部署。
- walking-whale-slides skill 資料夾裡舊版 16:9 的 `references/` 與 `assets/` 仍在，新版 SKILL.md 已註明不使用，可以刪除。
- 驗證器的 HTML 解析器不處理省略結束標籤的 `<li>`。
- 附講稿 PDF 的講稿欄大約容得下 400 字，超過的部分會被裁掉。

## v0.1.0（2026-10-07）

第一個版本。範圍見 [v0.1 規格](specs/2026-10-07-v0.1-scope-spec.md)，所有設計決定見 [decisions/](decisions/README.md) 的 DR-001 至 DR-018。

### 品牌與內容

- 品牌語句中英定稿：主張、定位、業務說明、tagline、工作原則（DR-002）。
- 語氣、zh-TW 寫作規範、英文寫作規範（Chicago 加例外、美式拼字）、用字表。
- 服務內容依問題分成三組：對外的門面、對內的系統、看不見的資料層（`content/services.md`）。
- 官方網域 walking-whales.com 與聯絡信箱（DR-012、`content/brand.md`）。

### 視覺

- 色彩 token 與 71 組通過 WCAG 2.2 AA 的色彩組合（DR-011）。
- 中英字體：Cormorant Garamond、Source Serif 4、Inter、IBM Plex Mono、思源宋體、思源黑體；中文語境的字級、行高、字距自動切換（DR-005、DR-006、DR-007）。
- Wordmark 向量重建：直式、中英橫式，各四個色版（DR-010）。
- 元件視覺語言 B1 標本卡；圓角改為 2px 為主（DR-013）。
- 招牌元素「耳塞年層」，只在承載資訊時出現（DR-014）。
- 引線標註：斜引線加托線，640px 以下改為編號（DR-015）。
- 間距、圓角與陰影、動態、無障礙的 foundations 文件。

### 元件與模式

- 30 個元件：版面、文字樣式、標誌、區塊標籤、標題短線、動態、耳塞年層、按鈕與連結、卡片、標籤、狀態標記、引言、提示框、重點摘要、數據、表格、程式碼、圖與引線標註、文章排版、目錄、文章列表、標籤篩選、表單、載入中、空狀態、錯誤、通知、頂部導覽、行動版選單、頁尾。
- 8 個頁面模式：主視覺、區塊開頭、服務卡片區、流程步驟、案例列表、團隊、行動呼籲、聯絡。
- 每個都有 CSS、中英範例與 `.prompt.md`；`specimens/components.html` 中英並排渲染全部。
- `js/ww.js`：選用的入場動態、Drawer、篩選、閱讀進度、通知。

### 給 Claude

- `SKILL.md`：讀取順序與不能違反的規則。
- 輸出驗證器：只能用系統的 class，不能有 style 與 hex 色（DR-016），並檢查元件契約（DR-017）。
- 文案 lint：中英空格、全形標點、刪節號與破折號、標題句號、驚嘆號與 emoji、用字表。

### 發布管道

- claude.ai 的 Design System artifact，由 `tools/claude-artifact/` 從 repo 產生。

### 公開網站

- GitHub Pages 網站：中英首頁、元件、色彩與字體（DR-018）。

### 已知事項

- 驗收情境 2（Safari、iOS、Edge 實機截圖）尚未執行。
- GitHub Pages 需要在 repo 設定中把來源設為 GitHub Actions 後才會部署。
- `v0.1.0` tag 已在本機建立，推送被 session 的網路政策擋下，需要從本機推送或在 GitHub 建立 release。
- Design System artifact 需要在 claude.ai 設為預設。
- secret scanning 與 push protection 需要在 GitHub 設定頁確認。
- 舊的 walking-whale-html、walking-whale-slides skill 暫時不動。
- 尚未涵蓋：深色模式、簡報與文件模板、產品介面元件、Modal、AI agent 對話語氣（簡報已在 v0.2.0 加入）。
