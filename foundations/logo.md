# Walking Whale Logo

對外使用鯨骨在上、WALKING WHALE 在下的完整標誌。第二版採用 [B5 × G3 定稿](../decisions/DR-021-b5-g3.md)。中英文頁面共用這份英文圖稿，替代文字依頁面語言撰寫。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/wordmark/walking-whale-wordmark-stacked-pearl.svg">
  <img src="../assets/wordmark/walking-whale-wordmark-stacked-abyss.svg" alt="Walking Whale" width="360">
</picture>

## 選檔

[定稿下載頁](../proposals/logo/ww-logo-final-v2.html)可離線開啟。手機可下載[單檔 HTML 壓縮包](../proposals/logo/ww-logo-final-v2.zip)。[完整素材 ZIP](../assets/downloads/Walking-Whale-Logo-v2.zip) 內含三色 SVG、寬 3200 px 的透明 PNG、單黑 K100 向量 PDF、A4 試印頁與使用說明。

| 使用情境 | SVG 向量檔 | 透明 PNG，寬 1600px |
|---|---|---|
| 淺底、提案封面、網頁 | [Abyss 深藍](../assets/wordmark/walking-whale-wordmark-stacked-abyss.svg) | [Abyss](../assets/wordmark/walking-whale-wordmark-stacked-abyss@1600w.png) |
| 深藍底、簡報反白 | [Pearl 珍珠白](../assets/wordmark/walking-whale-wordmark-stacked-pearl.svg) | [Pearl](../assets/wordmark/walking-whale-wordmark-stacked-pearl@1600w.png) |
| 黑白報價單、合約 | [純黑](../assets/wordmark/walking-whale-wordmark-stacked-black.svg) | [純黑](../assets/wordmark/walking-whale-wordmark-stacked-black@1600w.png) |

標誌已轉外框，開檔不需安裝字型。可使用 SVG 時優先選 SVG。所有檔案的底色都透明，反白版要放到深色上檢視。

在網頁的 `<img>` 裡使用固定色檔案。需要內嵌 SVG 並繼承文字色時才用 [currentColor](../assets/wordmark/walking-whale-wordmark-stacked.svg)。放在連結裡請用固定色檔案，以免繼承連結顏色。Bone 只供裝飾。

## 比例與留白

- [定稿母檔](../assets/source/walking-whale-logo.svg)的 `viewBox` 為 `-92.48 47.38 1740.36 585.32`，含邊緣保護空間的寬高比約 2.973。可見圖文的寬高比約 2.987。
- 頭骨最高點和尾尖齊高。從頭頂到腳尖高約 371.35 個圖稿單位，鯨骨寬約 1400.29，字標寬約 1736.36，兩者上下相隔約 94.59。字母已逐對校正間距。
- 四周各留至少半個骨架高度。這段空間由版面在圖稿外預留，約為可見圖文寬度的 10.7%。下表依實際比例向上取整。
- 請等比例縮放，保留骨緣、肋骨和尾椎的空隙。不要重排或重打英文、改動步姿、加粗輪廓，也不要加漸層、陰影或外光暈。

| 標誌寬度 | 每邊最少留白 |
|---|---|
| 160 px | 18 px |
| 220 px | 24 px |
| 431 px | 47 px |
| 76 mm | 8.2 mm |
| 88 mm | 9.5 mm |

## 螢幕與紙本

| 情境 | 做法 |
|---|---|
| 導覽列與頁尾 | 沿用直式標誌最小寬 160px。使用 `ww-logo ww-logo--stacked ww-logo--sm` |
| 一般網頁 | `ww-logo ww-logo--stacked` 預設寬 220px |
| 3∶2 簡報 | 寬 1500px 的範例封面放置約 431px 寬的完整標誌 |
| 黑白表頭 | [單黑向量 PDF](../assets/downloads/Walking-Whale-Black-K100-v2.pdf) 的圖文寬度為 76 mm。這是試印尺寸，實際可用大小取決於紙張與設備 |

表頭空間不足時，先加高表頭。將 [A4 試印頁](../assets/downloads/Walking-Whale-Print-Check-v2.pdf)以 100% 列印，確認底部的 50 mm 刻度。檢查肋骨與脊椎間的空白、尾椎的兩道細縫、尾尖與英文筆畫。若 76 mm 的細節黏合，可比較同頁的 88 mm 樣張。

## 圖版與相容性

- `assets/mark/` 供既有骨架圖版和部位標註使用，直接取自同一份母檔。正式署名用完整標誌。
- `assets/icon/` 的 curled icon、頭像與 favicon 沿用原有檔案。向量 icon 最小寬 32px，更小時使用既有 16px、32px 的 favicon PNG。
- 舊中英文橫式檔案保留原路徑供既有文件載入。新頁面和文件使用上表的英文定稿。

## 維護

見 [DR-021](../decisions/DR-021-b5-g3.md)、[產生工具](../tools/logo/README.md) 與 [檔案清單](../assets/manifest.json)。品牌資產的使用範圍見 [TRADEMARKS.md](../TRADEMARKS.md)。
