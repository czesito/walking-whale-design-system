# Walking Whale　英文排印合樣 02

[手機下載 ZIP](../ww-en-typography-02.zip)　[單檔 HTML](../ww-en-typography-02.html)　[窄版](mobile.png)　[寬版](preview.png)　[反白](reverse.png)

本頁將[第一輪](../typography-01/README.md)的 [25 項選擇](choices.json) 放進同一篇虛構短文。標誌沿用 B5 × G3 定稿，標題和文章都是可選取的 HTML 文字。切換反白與版寬只改變預覽。按「規格」可核對瀏覽器實際計算的字級、行高、字距和欄寬。

「回覆」只問整體決定和想再看的位置。若整套採用，便會收起第二題。當次開啟時保留被收起的草稿，複製內容只含適用的答案。檔案可離線開啟，沒有資料傳輸、暫存或自動送出。無法執行指令碼的預覽器仍能閱讀文章與 25 項規格。

## 英文排印

| 角色 | 字型 | 窄版 px | 寬版 px | 行高倍數 | 字距 em |
|---|---|---:|---:|---:|---:|
| 扉頁大字 | Marcellus 400 | 42 | 64 | 1.10 | −0.01 |
| 篇名 | Marcellus 400 | 34 | 48 | 1.18 | 0 |
| 章名 | Marcellus 400 | 26 | 34 | 1.18 | 0 |
| 小節 | Marcellus 400 | 21 | 25 | 1.18 | 0 |
| 導言 | Libre Baskerville 400 | 19 | 19 | 1.46 | 0 |
| 正文 | Libre Baskerville 400 | 17 | 17 | 1.62 | 0 |
| 段首小標 | Libre Baskerville 600 | 17 | 17 | 1.62 | 0 |
| 獨立書摘 | Libre Baskerville 400 | 22 | 25 | 1.36 | 0 |
| 題前編號 | IBM Plex Mono 400 | 13 | 13 | 1.40 | +0.06 |
| 大寫分類 | IBM Plex Mono 400 | 13 | 13 | 1.40 | +0.14 |
| 圖號與日期 | IBM Plex Mono 400 | 13 | 13 | 1.40 | 0 |
| 圖說 | Inter 400 | 14 | 14 | 1.48 | 0 |

- 先按詞組換行。標題中只將 people 換成潮藍，正文中的 which copy 使用原生斜體。
- 篇名後留 20 px，章名前留 36 px、後留 12 px，連續正文段距 1 em。正文最寬 52 ch，以隨附的 17 px 字體實測約 631 px。圖號與日期排在圖說上方。
- 表中的端點來自校樣 01。本次試排採用 28rem 至 56rem 的文章外框作為連續縮放範圍，根字級 16 px 時為 448 至 896 px。中版寬 672 px，篇名 41 px，正文仍為 17 px。寬於裝置的指定版面可在紙面內水平捲動。
- 這套設定由 `lang="en"` 和 `ww-reading` 共同啟用。[使用說明](../../../components/prose/prose.prompt.md) 與 [HTML 樣文](reading.html) 可供後續製作。沒有套用此類別的頁面、簡報與中文排印繼續使用既有預設。

## 建置與測試

`css/reading-fonts.css` 使用 `assets/fonts/reading` 的原始字型與四份 OFL 授權，來自先前的 foundation-01 與 digital-01。打包時字型、授權和兩款正式標誌均寫入 HTML。從儲存庫根目錄執行以下命令。最後三步需要 Python，瀏覽器測試使用 Playwright、Chrome 和 WebKit。

```sh
npm run build
node proposals/cis/typography-02/build.mjs
node proposals/cis/typography-02/build.mjs --check
node scripts/validate-output.mjs proposals/cis/ww-en-typography-02.html
node scripts/copy-lint.mjs proposals/cis/ww-en-typography-02.html
npm run check
python proposals/cis/typography-02/test.py
python proposals/cis/typography-02/preview.py
python proposals/cis/typography-02/package.py
```
