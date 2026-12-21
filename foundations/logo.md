# Walking Whale Logo

對外使用鯨骨在上、WALKING WHALE 在下的完整標誌。中英文頁面共用這份英文圖稿，替代文字依頁面語言撰寫。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/wordmark/walking-whale-wordmark-stacked-pearl.svg">
  <img src="../assets/wordmark/walking-whale-wordmark-stacked-abyss.svg" alt="Walking Whale" width="360">
</picture>

## 選檔

[定稿下載頁](../proposals/logo/ww-logo-final-v1.html) 可離線開啟。[完整 ZIP](../assets/downloads/Walking-Whale-Logo-v1.zip) 內含三色 SVG、寬 3200px 的透明 PNG、單黑 K100 向量 PDF 與使用說明。

| 使用情境 | SVG 向量檔 | 透明 PNG，寬 1600px |
|---|---|---|
| 淺底、提案封面、網頁 | [Abyss 深藍](../assets/wordmark/walking-whale-wordmark-stacked-abyss.svg) | [Abyss](../assets/wordmark/walking-whale-wordmark-stacked-abyss@1600w.png) |
| 深藍底、簡報反白 | [Pearl 珍珠白](../assets/wordmark/walking-whale-wordmark-stacked-pearl.svg) | [Pearl](../assets/wordmark/walking-whale-wordmark-stacked-pearl@1600w.png) |
| 黑白報價單、合約 | [純黑](../assets/wordmark/walking-whale-wordmark-stacked-black.svg) | [純黑](../assets/wordmark/walking-whale-wordmark-stacked-black@1600w.png) |

標誌已轉外框，開檔不需安裝字型。可使用 SVG 時優先選 SVG。所有檔案的底色都透明，反白版要放到深色上檢視。

在網頁的 `<img>` 裡使用固定色檔案。需要內嵌 SVG 並繼承文字色時才用 [currentColor](../assets/wordmark/walking-whale-wordmark-stacked.svg)。放在連結裡請用固定色檔案，以免繼承連結顏色。Bone 只供裝飾。

## 比例與留白

- [定稿母檔](../assets/source/walking-whale-logo.svg) 保留完整的骨架和英文外框。畫布的 `viewBox` 為 `-2 14 1524.52 610.84`，寬約為高的 2.496 倍。
- 骨架從上緣到腳尖高約 405 個圖稿單位，英文字樣寬約 1521 個單位。骨架和字樣之間相隔約 95 個單位。這些數字可用來核對，排版時直接置入整份檔案。
- 四周各留至少半個骨架高度，約為整份檔案寬度的 13.3%。寬 160px 時四周各留 22px，寬 76 mm 時各留 10.2 mm。檔案外部由版面預留這段空間。
- 請等比例縮放，保留骨緣、肋骨和尾椎的空隙。不要重排或重打英文、改動步姿、加粗輪廓，也不要加漸層、陰影或外光暈。

## 螢幕與紙本

| 情境 | 做法 |
|---|---|
| 導覽列與頁尾 | 沿用直式標誌最小寬 160px。使用 `ww-logo ww-logo--stacked ww-logo--sm` |
| 一般網頁 | `ww-logo ww-logo--stacked` 預設寬 220px |
| 3∶2 簡報 | 寬 1500px 的範例封面放置約 431px 寬的完整標誌 |
| 黑白表頭 | [確認樣張](../proposals/logo/ww-logo-proof-v1.html) 中的標誌印刷寬度為 76 mm。這是試印尺寸，實際可用大小取決於紙張與設備 |

表頭空間不足時，先加高表頭。用原尺寸試印後，逐一檢查肋骨之間有無黏合、尾椎的兩道細縫是否清楚、尾尖和英文襯線是否完整。

## 圖版與相容性

- `assets/mark/` 供既有骨架圖版和部位標註使用，直接取自同一份母檔。正式署名用完整標誌。
- `assets/icon/` 的 curled icon、頭像與 favicon 沿用原有檔案。向量 icon 最小寬 32px，更小時使用既有 16px、32px 的 favicon PNG。
- 舊中英文橫式檔案保留原路徑供既有文件載入。新頁面和文件使用上表的英文定稿。

## 維護

見 [DR-020](../decisions/DR-020-primary-logo.md)、[產生工具](../tools/logo/README.md) 與 [檔案清單](../assets/manifest.json)。品牌資產的使用範圍見 [TRADEMARKS.md](../TRADEMARKS.md)。
