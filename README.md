# Walking Whale Design System

**先與人同行，再著手系統**

Walking Whale 的品牌識別、語氣與介面規範。為 Walking Whale 製作作品時，請從同一版的文件、元件和素材取用。使用 Codex 時先讀 [SKILL.md](SKILL.md)，按任務開啟需要的檔案。

## 從任務開始

| 想做什麼 | 先看範例 | 再看規範 |
|---|---|---|
| 介紹我們、準備初談 | [品牌語句](content/brand.md#品牌語句) · [三個判斷練習](content/voice.md#三個判斷練習) | [品牌核心](content/brand.md) · [語氣](content/voice.md) · [服務](content/services.md) |
| 寫中文或英文 | [中英文段落](components/prose/prose.html) | [繁體中文](content/zh-tw.md) · [English](content/en.md) · [用字表](content/glossary.csv) |
| 放標誌、選字體與色彩 | [主標誌](components/logo/logo.html) · [小圖](specimens/brand-icon.html) · [排印](components/type/type.html) | [用法與保護區](foundations/logo.md) · [字體](foundations/typography.md) · [配色](foundations/color.md) |
| 畫圖、做版面 | [圖文分欄](patterns/plate/plate.html) · [圖庫](specimens/graphics.html) | [共用視覺語言](foundations/visual-language.md) · [圖形](foundations/graphics.md) · [間距](foundations/space.md) |
| 做網頁或工具 | [導覽](components/chapter-nav/chapter-nav.html) · [動作](components/button/button.html) · [輸入](components/form/form.html) · [全部範例](specimens/components.html) | [依任務查找](foundations/applications.md) · [動態](foundations/motion.md) · [無障礙](foundations/accessibility.md) |
| 編排文章、簡報或文件 | [案例、清單和文件](examples/work/README.md) · [英文閱讀](components/prose/reading-en.html) · [中文簡報](dist/deck-zh.html) · [英文簡報](dist/deck-en.html) | [案例與長文](components/prose/prose.prompt.md) · [簡報](slides/deck/deck.prompt.md) · [合作文件](foundations/applications.md#編排合作文件) |

## 下載

- [網頁元件與操作範例](assets/downloads/Walking-Whale-Web.zip)　解壓縮後，由 `README.md` 開啟各項範例。整合時對照[元件清單](components/index.json)與[頁面模式](patterns/index.json)。
- [主標誌](assets/downloads/Walking-Whale-Logo-v2.zip) · [單黑印刷](assets/downloads/Walking-Whale-Black-K100-v2.pdf) · [A4 試印](assets/downloads/Walking-Whale-Print-Check-v2.pdf)
- [頭像與分頁小圖](assets/downloads/Walking-Whale-Icon-v1.zip) · [正色、反白與原寸](assets/downloads/Walking-Whale-Icon-v1.png)
- [圖形與操作圖示](assets/downloads/Walking-Whale-Graphics-v1.zip) · [向量插圖](assets/downloads/Walking-Whale-Illustrations-09.zip) · [插圖原稿](assets/illustrations/README.md)
- [英文閱讀淺底與反白](assets/downloads/Walking-Whale-English-Reading-v1.zip) · [可編輯閱讀素材](assets/downloads/Walking-Whale-English-Reading-source-v1.zip)

## 使用

繁中頁面的 `lang` 與 `ww-hant` 決定排印。保留 `css/hant-fonts.css` 和 `assets/fonts/hant/` 的相對路徑。英文長文用 `lang="en"` 和 `ww-reading`，依[字型載入方式](foundations/typography.md#載入與版面)配套。兩種語言的操作區都用 `ww-controls`。

```html
<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Walking Whale</title>
  <link rel="stylesheet" href="css/fonts.css">
  <link rel="stylesheet" href="dist/ww.css">
</head>
<body class="ww-hant ww-controls">
  <main id="main" class="ww-container"><!-- 放入用得到的元件和頁面模式 --></main>
  <script src="dist/ww.js"></script>
</body>
</html>
```

開啟目錄裡的 `名稱.html` 看實際效果，再照同名 `.prompt.md` 取用結構、處理狀態與檢查限制。用系統的 class 組頁，不加自訂 CSS、行內樣式或色碼。交付前執行以下兩項檢查。

```sh
node scripts/validate-output.mjs page.html
node scripts/copy-lint.mjs page.html
```

在設計系統的乾淨副本執行 `git rev-parse HEAD`，取得要使用的完整提交碼。把下面的 `COMMIT_SHA` 換成該碼，在使用端安裝已推送的版本。需要 Codex 的組裝指引時，從同一提交讀取 [SKILL.md](SKILL.md) 與來源檔案。

```sh
npm install "git+https://github.com/czesito/walking-whale-design-system.git#COMMIT_SHA"
```

```css
@import "walking-whale-design-system/ww.css";
```

## 內容

| 位置 | 內容 |
|---|---|
| [`tokens/`](tokens/) | 唯一的 token 源頭：`tokens.json`（預設）、`lang-zh.json`（中文覆寫）、`contrast-pairs.json`（允許的色彩組合） |
| [`css/`](css/) | 手寫的基礎樣式、文字樣式、字體載入，只使用 token |
| [`dist/`](dist/) | 產生物，不要手改：`tokens.css`、`ww.css`（tokens、基礎樣式、所有元件與模式）、`tokens.ts`、`ww.js`；簡報用的 `ww-deck.css`、`ww-deck.js`，以及自帶樣式的範例簡報 `deck-zh.html`、`deck-en.html` |
| [`components/`](components/) | 元件範例與組裝規則見同名的 `.html` 和 `.prompt.md`。按 `index.json` 排列 |
| [`patterns/`](patterns/) | 頁面模式包含 Hero、水面留白、案例圖版、圖文編排、區塊開頭、服務、流程步驟、案例、團隊、CTA 與聯絡 |
| [`slides/`](slides/) | 3:2 簡報：引擎、16 種版型與頁內互動，各有 `.css` 與 `.prompt.md`；`src/` 是中英範例簡報的原始檔 |
| [`js/`](js/) | 選用的小型互動：浮現動畫、Drawer、篩選、閱讀進度、通知。靜態內容不依賴操作結果 |
| [`assets/`](assets/) | [英文主標誌](assets/wordmark/walking-whale-wordmark-stacked-abyss.svg)、[反白版](assets/wordmark/walking-whale-wordmark-stacked-pearl.svg)、[黑白印刷版](assets/wordmark/walking-whale-wordmark-stacked-black.svg)、骨架圖版與 icon。見 [Logo 規格](foundations/logo.md) |
| [`foundations/`](foundations/) | 色彩、字體、logo 等規格說明 |
| [`content/`](content/) | 品牌語句與命名、語氣、中英寫作規範、用字表 `glossary.csv` |
| [`tools/`](tools/) | 不在 CI 裡執行的產生工具，例如 logo |
| [`specimens/`](specimens/) | 中英並排的驗證頁：`index.html`（色彩與字體）、`components.html`（所有元件與模式） |

## 修改

1. 從對應的來源檔修改。視覺數值集中於 `tokens/`，語氣與用字見 `content/`，組裝規範見各目錄的 `.prompt.md`。改動圖稿前先讀[母檔說明](tools/logo/README.md)。
2. 新增元件、模式或簡報版型時，一併更新相應的 `index.json`。執行 `npm run build` 重建 `dist/`、`specimens/` 和對比表。
3. 以 `npm run check` 核對數值、對比、範例結構、用字和產生物。更新素材後重建相關下載包，執行 `npm run site` 核對設計系統公開說明頁。
4. 使用 Node.js 20 以上。下載包與匯出工具另用 Python。在指定分支檢查變更，合併由負責人 Czesio 決定。

```sh
python tools/web/package.py
python tools/web/package.py --check
python tools/reading/package.py
python tools/reading/package.py --check
```

## 授權

- 程式碼、tokens 與文件：MIT，見 [LICENSE](LICENSE)
- Walking Whale／走路鯨魚的名稱、logo、wordmark 與品牌圖稿：保留所有權利，見 [TRADEMARKS.md](TRADEMARKS.md)
- 字體：各自的 SIL Open Font License 1.1

## 貢獻規則

本 repo 為 public。客戶提供的材料、客戶專案文件、未公開的案例內容一律不得 commit，git 歷史視同公開。
