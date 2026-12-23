---
name: walking-whale-design-system
description: Walking Whale design system. Use for any Walking Whale output — web pages, artifacts, 3:2 slide decks, documents, product UI, copy in zh-TW or English. Covers tokens, 33 components, 11 page patterns, 16 slide layouts with a deck runtime, the growth-layer signature element, logo use, voice and writing rules, and a validator for generated HTML. 走路鯨魚設計系統
---

# Walking Whale Design System

走路鯨魚所有數位輸出的唯一源頭。中文與英文同等重要。

**先與人同行，再著手系統**。先讀[品牌語句與分工](content/brand.md#品牌語句)，依[任務](foundations/applications.md)選範例，再讀相應的組裝說明。只使用同一份來源中的規範和檔案。

- 開場先讓人明白能合作做什麼。說明理念時，從夥伴日常的一個判斷切入。初談可以從尚未說清楚的事開始。
- 初次相識、選擇合作和承諾條件各有分寸。遇到取捨，對照[三個判斷練習](content/voice.md#三個判斷練習)。長期合作是雙方的意願，實際期限與責任另行確認。
- 案例寫出兩邊各自看到了什麼、一起改了哪個決定。期許與示例不能當作客戶證言。

## 讀取順序

依任務只讀需要的部分，不要整個 repo 讀進來。

| 任務 | 讀這些 |
|---|---|
| 做簡報 | 本檔「做簡報」→ [slides/index.json](slides/index.json) → [slides/deck/deck.prompt.md](slides/deck/deck.prompt.md) → 用到的版型 `*.prompt.md` → 範例 `dist/deck-zh.html` 或 `dist/deck-en.html` |
| 做頁面或 artifact | 本檔 → [components/index.json](components/index.json) 與 [patterns/index.json](patterns/index.json)（`use` 欄說明何時用）→ 用到的元件 `*.prompt.md` → 需要時看同目錄的 `*.html` 範例 |
| 寫文案 | [content/brand.md](content/brand.md) → [content/voice.md](content/voice.md) → [content/zh-tw.md](content/zh-tw.md) 或 [content/en.md](content/en.md) → [content/glossary.csv](content/glossary.csv) |
| 放 logo | [foundations/logo.md](foundations/logo.md) |
| 圖文分欄、圖版與共用圖形 | [版面與圖形規範](foundations/visual-language.md)與[圖文編排](patterns/plate/plate.prompt.md)。依內容決定取景，水線只在適合時出現 |
| 替服務、初談和案例圖版加色 | [插圖用色](foundations/color.md) 的銅橘只放在圖面重點。人物圖用原印。可用[固定色 SVG](assets/downloads/Walking-Whale-Illustrations-09.zip)。不要把銅橘當作通用動作色 |
| 畫圖版、用操作或分類圖示 | [圖庫規範](foundations/graphics.md)與[圖形清單](assets/graphics/manifest.json)。P2 留隙、M2 接面、U2 分筆各有用途。新圖示保留原寸 SVG 的筆畫，避免舊 `ww-icon` 覆寫。 |
| 做英文案例、長文、索引、轉介與清單 | [英文工作範例](examples/work/index.html)、[應用規格](foundations/applications.md)、[清單](components/table/table.prompt.md)和[英文閱讀](components/prose/reading-en.html) |
| 編排初談、提案、報價與簽署頁 | [合作文件](foundations/applications.md#編排合作文件)和[紙本識別](foundations/logo.md) |
| 設計服務剖面、工具教學、初談索引和資料輸入 | [互動圖版](components/figure/figure.prompt.md)、[故事索引](components/story-switch/story-switch.prompt.md)、[搜尋結果](components/article-list/article-list.prompt.md)與[欄位](components/form/form.prompt.md)。首頁初談輪播在第一次操作後停止。 |
| 製作中英文前進、確認、連結、訊息與工具欄位 | 在 `ww-controls` 內用[分筆與落款](components/button/button.prompt.md)、[嵌題與就地改正](components/form/form.prompt.md)。線條的慢收可以中斷。依[任務與節奏](foundations/motion.md)設定停用、等待及減少動態。 |
| 設計有章節的首頁，或從服務連到案例 | [章節導覽](components/chapter-nav/chapter-nav.prompt.md)、[故事切換](components/story-switch/story-switch.prompt.md)和[案例標籤](components/project-meta/project-meta.prompt.md)。章名排得下的寬桌機用整列，觸控平板和窄欄只在右上角提供素頁入口。用預設值，關閉鍵放在頁首，目前章名加底線 |
| 放品牌頭像、分頁或主畫面圖示 | [小圖規範](foundations/logo.md#頭像與分頁小圖)與[引用範例](tools/icon/USAGE.md)。共用 `assets/icon/` 的 B13 × D10 方形稿。保留全幅和全部骨節，依底色選用深藍或珍珠白。 |
| 選顏色或字體 | [foundations/color.md](foundations/color.md)、[foundations/typography.md](foundations/typography.md)。只能用 token，不能自己調色 |
| 改系統本身 | [修改與驗證](README.md#修改)與對應的來源檔 |

## 做頁面

### 骨架

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page title · Walking Whale</title>
<link rel="stylesheet" href="css/reading-fonts.css">
<link rel="stylesheet" href="dist/ww.css">
</head>
<body class="ww-controls">
<a class="ww-skip-link" href="#main">Skip to content</a>
<!-- components/chapter-nav -->
<main id="main">
  <div class="ww-container"><!-- patterns/hero：直接放在容器裡，不包 ww-section --></div>
  <section class="ww-section" id="services"><div class="ww-container"><!-- 每個區塊：section-opener 加內容 --></div></section>
</main>
<!-- components/footer -->
<script src="dist/ww.js"></script>
</body>
</html>
```

英文閱讀區加 `lang="en"` 與 `ww-reading`。控制項用 `ww-controls`，標題、正文與操作字各有用途。繁中網頁使用 `lang="zh-Hant"` 和 `ww-hant`，載入 `css/fonts.css`，保留 `css/hant-fonts.css` 和 `assets/fonts/hant/`。標題使用源流明體「月」TW Medium，正文使用 Noto Serif TC，介面使用 Noto Sans TC。取用[繁中網頁](foundations/typography.md#繁體中文網頁)的層級與[中英範例](components/type/type.html)。網站主署名使用 Walking Whale，中文品牌名稱只在頁尾輔助署名。混排時同時載入所需字型，在換語言的區塊標示 `lang`。單用 `lang` 不會啟用英文閱讀排印。

### 英文文章和案例

英文閱讀區採用 [英文閱讀排印](foundations/typography.md#英文閱讀排印)。從[英文原稿](components/prose/reading-en.html)開始，載入 `css/reading-fonts.css` 與 `dist/ww.css`。用 `<article class="ww-reading" lang="en">` 包含篇名和 `ww-prose`。Marcellus 標題按語意斷行，強調詞用潮藍正體。Libre Baskerville 正文使用原生斜體強調。完整層級和間距見[英文閱讀排印](foundations/typography.md#英文閱讀排印)。

### 在 claude.ai artifact 裡

Artifact 無法連到 repo 的檔案：

- 把 `dist/ww.css` 原封不動放進 `<style data-ww-system>`，一個字都不改。
- 需要互動時，把 `dist/ww.js` 放進頁尾的 `<script>`。
- 正式署名使用完整主標誌。已完整署名的頁面可於重複章節導覽使用[回頂鯨骨](foundations/logo.md#章節導覽的鯨骨)。
- 各語言共用 Walking Whale 英文主標誌。用 `ww-logo ww-logo--stacked`，頁首與頁尾再加 `ww-logo--sm`。在 `<img>` 或連結裡使用固定色 SVG。直接內嵌 currentColor 版本時，確認繼承色，並加上 `role="img"` 和 `aria-label`。

### 組頁面的方式

1. 先選頁面模式（patterns/），再用元件（components/）填內容，最後用版面 class（`ww-container`、`ww-section`、`ww-stack`、`ww-grid`、`ww-split`、`ww-cluster`）排列。
2. 只用系統的 class。不寫 CSS、不加 `style` 屬性、不用 hex 色。系統缺少需要的樣式時，停下來說明缺什麼，回到本 repo 新增，而不是在輸出裡自己寫。
3. 寫完執行驗證，兩個都要通過。驗證器同時檢查元件契約：alt、label、年層旁的文字、每個區塊一個 primary、數據的來源、中文標題 20 字以內等。

```sh
node scripts/validate-output.mjs page.html
node scripts/copy-lint.mjs page.html
```

## 做簡報

簡報是固定 1500 × 1000（3:2）的舞台，頁面不捲動，放不下就是錯。

1. 先確定用途：現場講（`data-ww-use="talk"`）還是寄出去讀（`data-ww-use="send"`）。這決定文字預算：talk 每頁內文中文 120 字、英文 60 words，send 加倍。目標寫預算的一半。
2. 先寫標題串：每頁一句完整的主張。只讀標題，故事要通。十頁以上的簡報先給 Czesio 確認標題串。
3. 每頁選一個證據：畫面、流程、圖表、照片、表格、數字。細節放 `<aside class="ww-slide__notes">`，閱讀模式與附講稿的 PDF 會顯示。
4. 從 `dist/deck-zh.html` 或 `dist/deck-en.html` 複製（樣式、程式與標誌都已內嵌），只換 `slides:start` 與 `slides:end` 之間的頁面。
5. 版型是起點，不是規定。能讓內容更好懂、更好看時，用系統的 class 自己組頁面；HTML 簡報可以用逐步揭示、情境切換、可調數字，主動提出。
6. 驗證：`node scripts/validate-output.mjs deck.html` 檢查 class、預算、標題長度、清單大小；再打開簡報按 R 進閱讀模式，確認沒有任何一頁出現紅色虛線框（溢出）。

## 不能違反的規則

### 視覺

- 先用 [版面與圖形規範](foundations/visual-language.md) 決定留白和取景。紙卡保留細線和小圓角，卡片不用陰影。
- 招牌元素是**耳塞年層**（`ww-layers`），只在承載資訊時出現：讀者正在進行的步驟（最多 7 步）、頁碼、閱讀進度、時間軸。不可以當裝飾，狀態一定同時寫成文字。介紹一個固定流程（例如合作的三個階段）不算進度，用 `steps` 模式。
- 新文章靠題記與留白分節。已有短線的頁面可沿用 38 × 4 的 Bone 色 `ww-rule`。
- 中英文前進和送出用分筆，確認才用落款，內文連結保留底線。一區最多一個主要動作。綠色只表示狀態，須附文字。
- 服務剖面與教學圖版先拆兩版，用短引線和書旁小註。靜態圖解需要把文字帶到圖外時，再採斜線接托線。
- Logo 不重排、不拉伸、不加效果。淺色底用 `-abyss`，Abyss 底用 `-pearl`，黑白印刷用 `-black`。見 [Logo 規格](foundations/logo.md)。
- 中文強調維持正體。標題只換一個詞的顏色，長文用字重與色彩標出語意。

### 文字

- 依[品牌核心](content/brand.md#品牌語句)原文選用對外主張、定位、業務說明或簽名。對外稱夥伴，英文用 partners。內部原則與「鯨群」只供內部使用。
- 中文：稱讀者為「您」、用「台」不用「臺」、中英文與數字之間加半形空格、全形標點、標題不加句號、引號用「」（content/zh-tw.md）。
- 英文：Chicago 加上 content/en.md 的例外、美式拼字、標題句首大寫。
- 不用驚嘆號、不用 emoji、不誇大、不製造急迫感（content/voice.md）。
- 不捏造事實：數字要有來源，案例要已公開，承諾（例如回覆時間）要已確認。示意內容標成「範例」。
- 官方聯絡信箱是 agiblida@gmail.com，不要用其他地址。行動按鈕連到同一頁的聯絡區（`#contact`），沒有聯絡區時用 `mailto:`。
- 服務內容以 [content/services.md](content/services.md) 為準。

### 無障礙

- WCAG 2.2 AA：只使用 [tokens/contrast-pairs.json](tokens/contrast-pairs.json) 列出的色彩組合。
- 中文字級不小於 13px。
- 每張圖有 `alt`，純裝飾的圖 `alt=""`；圖示按鈕有 `aria-label`；表單欄位有看得見的 label。

### 公開 repo

本 repo 是 public。客戶提供的材料、客戶專案文件、未公開的案例內容不得放進來，git 歷史視同公開。

## 元件一覽

詳細用法在各目錄的 `*.prompt.md`。

| 類別 | 元件 |
|---|---|
| 版面與文字 | `layout`（含清單）、`type`（文字角色）、`motion`（動態與暫停） |
| 品牌 | `logo`、`kicker`、`rule-accent`、`layers`（耳塞年層） |
| 動作 | `button`（含文字連結與圖示） |
| 內容 | `card`、`chip`、`status-badge`、`pull-quote`、`callout`、`tldr`、`stat`、`table`、`code`、`figure`（含引線標註） |
| 文章 | `prose`、`toc`、`article-list`、`filter` |
| 表單 | `form`（input、textarea、select、checkbox、radio、switch、驗證狀態） |
| 狀態 | `loading`、`empty`、`error`、`toast` |
| 頁框 | `chapter-nav`、`topbar`、`drawer`、`footer` |
| 案例與切換 | `project-meta`、`story-switch` |
| 頁面模式 | `waterline`、`folio`、`plate`、`hero`、`section-opener`、`services`、`steps`、`case-list`、`team`、`cta`、`contact` |
| 簡報（slides/） | `deck`（引擎）、`cover`、`agenda`、`section`、`statement`、`evidence`、`side`、`stats`、`grid`、`compare`、`flow`、`screen`、`chart`、`quote`、`image`、`next`、`end`、`interact` |

元件與模式的範例合輯：`specimens/components.html`。範例簡報：`dist/deck-zh.html`、`dist/deck-en.html`。

## 組裝邊界

元件提供標記、樣式與指定的瀏覽器互動。引用文件時區分已定的排版規則、可取用的檔案與要由使用端接上的功能。交易、權限、實際聯絡、AI 對話與資料儲存需由產品提供。深色閱讀頁只支援指定配色。
