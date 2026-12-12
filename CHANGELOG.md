# 變更紀錄

格式依 [Keep a Changelog](https://keepachangelog.com/)，版本依 [Semantic Versioning](https://semver.org/)。

## 未發布

依兩份獨立 HTML 頁面（互動報價頁、長篇說明文件）的實際使用回饋修正。決定見 DR-020 至 DR-023。

### 品牌名稱（DR-020）

- 對外內容一律用 Walking Whale，中文內容也一樣；英文正式名稱是 Walking Whale Ltd.；頁尾版權列不分語言寫「© 年份 Walking Whale Ltd.」。中文名只用在合約、發票等法律文件。
- 定位句中文版改為「Walking Whale 是慎選合作對象的系統夥伴」。
- Logo 一律用英文橫式 wordmark；中文橫式 wordmark 停用，檔案保留。中文範例簡報改用英文 wordmark。
- 用字表加上「走路鯨魚 → Walking Whale」，文案 lint 會標出對外內容裡的中文名。
- 中文標題 20 字上限改為一個英文單字算一個字。

### 修正

- 內嵌的 currentColor logo 放在連結裡會變綠：`.ww-logo` 現在自己設定顏色（Abyss，`ww-on-dark` 裡 Pearl），新增 `ww-logo--on-dark`（DR-021）。
- `hidden` 屬性對帶 display 的 class 無效（`ww-field__error`、`ww-stack`、`ww-grid`、`ww-btn` 等）：加上全域 `[hidden] { display: none !important }`，`hidden="until-found"` 除外。
- `ww-field`、`ww-fieldset` 放進 `ww-grid` 時內容被拉開：加上 `align-content: start`。
- `ww-check`、`ww-switch` 在一般 div 裡排成同一行：改為 block（`display: flex` 加 `width: fit-content`），要排成一列時包 `ww-cluster`。
- 英文 wordmark 在 400px 的 topbar 會被語言切換擠到最小尺寸以下：480px 以下 topbar 的語言切換改由 drawer 提供（DR-023）。

### 新增

- `diagram` 元件與 `dist/ww-mermaid.js`：Mermaid v11 圖解，主題從 token 產生，四種節點角色（我方、夥伴、法律／官方、使用者），附文字版本；太寬時自動改成左右捲動（DR-022）。
- `ww-figure--scroll`、`ww-figure--scroll-wide`、`ww-figure__hint`：寬的圖在手機上左右捲動。
- `WW.toast(message, { duration, id })`：從程式顯示動態訊息。
- `ww-num`（表格外也可用）、`ww-nowrap`：金額不換行。`ww-print-hide`：列印時隱藏。
- `ww-topbar__progress`：topbar 裡的閱讀進度永遠單行，860px 以下只留數字（DR-023）。
- `dist/ww-logo.svg`：currentColor 的 wordmark 與骨架標誌 symbol；`ww-defs` 放 symbol 的隱藏容器（DR-021）。
- 長文件範本 `dist/doc-zh.html`、`dist/doc-en.html`（來源 `templates/src/`）：字體、樣式、程式與 logo 都已內嵌，可以直接複製（DR-023）。

### 給 Claude

- `SKILL.md` 新增「獨立頁面與 artifact」的完整步驟、「長文件」、「圖解」與「程式」各節。
- 驗證器新增檢查：logo `<use>` 必須在 `svg.ww-logo` 裡；圖解的結構、圖說與文字版本，原始碼不能有顏色；`<pre>` 裡的 ASCII 框線圖；可捲動的圖要能用鍵盤捲動；有導覽的 topbar 一定要有 drawer；topbar 裡的閱讀進度要加 `ww-topbar__progress`。
- 驗證器只檢查靜態 HTML。Mermaid 執行時寫進 SVG 的 style 是唯一允許的例外，範圍見 DR-022。

### 已知事項

- 報價與選配頁的頁面模式、收合元件、分段選擇器與可選卡片尚未加入。
- `ww-mermaid.js` 預設從 jsDelivr 載入 Mermaid；對隱私敏感的頁面請用 `data-ww-mermaid-src` 指向自己的主機。
- Mermaid 原始碼在 `<pre>` 裡，文案 lint 不檢查節點文字。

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
