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

## 網頁保護區

[第 04 輪試算](../proposals/cis/ww-cis-first-meeting-04.zip)可輸入表頭空位，查看兩種標誌和保護區的實際尺寸。[元件用法](../components/logo/logo.prompt.md)提供可複製的標記。

| 載入方式 | 標誌寬 | 每邊留白 | 至少預留寬 × 高 |
| --- | --- | --- | --- |
| `ww-logo-slot ww-logo-slot--sm` | 160 px | 18 px | 196 × 90 px |
| `ww-logo-slot` | 220 px | 24 px | 268 × 122 px |

表頭若高 64 px，容納小版至少還需要 26 px。先調整區塊高度。寬度不足時讓選單折到下一行或收入選單按鈕。保護區裡只放整組標誌。分隔線、按鈕、聯名標誌、指引文字和影像中的高對比細節都留在外面。

- 珍珠白底選 Abyss。深藍底選 Pearl。會移動的畫面要檢查每個姿態，必要時另留一塊穩定底色。
- 聯名時先量各自的保護區，讓兩邊的圖文都留足空間，再決定光學對齊方式。不要拆開鯨骨與英文去配合別人的字標。
- 個人圖版只代表個人。立體尾鰭 C 留給對話入口。B13 × D10 留給頭像和分頁。正式頁首、報價與合約仍使用完整標誌。

## 章節導覽的鯨骨

[DR-027](../decisions/DR-027-chapter-navigation.md) 允許在已完整署名的頁面，於重複出現的回頂連結和潮線選單上方單獨顯示主標誌中的鯨骨。用[深藍導覽圖](../assets/mark/walking-whale-navigation-abyss.svg)或[珍珠白導覽圖](../assets/mark/walking-whale-navigation-pearl.svg)。兩份向量檔由工具讀取 B5 × G3 母檔產生。請勿自行裁切字標、改變鯨骨比例或另排一行公司名稱。

- 回頂連結和裝飾圖各有用途。連結要說明目的地，選單內重複的識別圖以空白替代文字處理。
- 08 的章節列用 136 px 寬的鯨骨，換到窄欄時可縮至 106 px。保留至少半個鯨骨高度的淨空。章節列請直接使用[共用元件](../components/chapter-nav/chapter-nav.prompt.md)。
- 首次品牌露出、文件署名、提案與合約仍用完整英文字標組合。方形頭像與分頁沿用 B13 × D10。

## 螢幕與紙本

| 情境 | 做法 |
|---|---|
| 正式頁首與頁尾 | 沿用直式標誌最小寬 160px。使用 `ww-logo ww-logo--stacked ww-logo--sm` |
| 一般網頁 | `ww-logo ww-logo--stacked` 預設寬 220px |
| 3∶2 簡報 | 寬 1500px 的範例封面放置約 431px 寬的完整標誌 |
| 黑白表頭 | [單黑向量 PDF](../assets/downloads/Walking-Whale-Black-K100-v2.pdf) 的圖文寬度為 76 mm。這是試印尺寸，實際可用大小取決於紙張與設備 |

表頭空間不足時，先加高表頭。將 [A4 試印頁](../assets/downloads/Walking-Whale-Print-Check-v2.pdf)以 100% 列印，確認底部的 50 mm 刻度。檢查肋骨與脊椎間的空白、尾椎的兩道細縫、尾尖與英文筆畫。若 76 mm 的細節黏合，可比較同頁的 88 mm 樣張。

## 頭像與分頁小圖

[DR-025](../decisions/DR-025-footfall-icon.md) 採用 **B13 微俯 × D10 十節**。頭像與分頁共用[同一份圖](../assets/source/walking-whale-footfall.svg)。正式署名、網站頁首、提案封面和文件表頭仍用頁首的完整英文主標誌。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/icon/walking-whale-icon-pearl.svg">
  <img src="../assets/icon/walking-whale-icon-abyss.svg" alt="Walking Whale 微俯小圖" width="160" height="160">
</picture>

[完整小圖素材包](../assets/downloads/Walking-Whale-Icon-v1.zip)　·　[正色、反白與原寸圖版](../assets/downloads/Walking-Whale-Icon-v1.png)　·　[離線下載頁](../specimens/brand-icon.html)

| 情境 | 取用 |
| --- | --- |
| 社群頭像，直接上傳 | [珍珠白底](../assets/icon/walking-whale-avatar-on-pearl-1024.png) 或 [深藍底](../assets/icon/walking-whale-avatar-on-abyss-1024.png)，均為 1024 × 1024 px |
| 網頁或排版，透明 SVG | 淺底用[深藍](../assets/icon/walking-whale-icon-abyss.svg)，深底用[珍珠白](../assets/icon/walking-whale-icon-pearl.svg)，另有[純黑](../assets/icon/walking-whale-icon-black.svg)與[行內繼承色](../assets/icon/walking-whale-icon.svg) |
| 透明 PNG | [深藍 1024 px](../assets/icon/walking-whale-icon-1024.png) 或 [珍珠白 1024 px](../assets/icon/walking-whale-icon-pearl-1024.png)。深藍另有 64、128、192、256、512 px |
| 瀏覽器分頁 | [16](../assets/icon/walking-whale-favicon-16.png)、[32](../assets/icon/walking-whale-favicon-32.png)、[48 px](../assets/icon/walking-whale-favicon-48.png) 或[三種尺寸合一的 ICO](../assets/icon/walking-whale-favicon.ico) |
| 加到主畫面 | [珍珠白底 180 px](../assets/icon/walking-whale-apple-touch-icon.png) |

保留 `viewBox="0 0 100 100"` 的完整正方形。留白已經算在畫布內，圓形由平台裁切。請勿裁到骨緣、加外圈或放大填滿。舊檔若以 1.3826 的比例設定寬高，請調整為 1∶1。16 px 以外形辨認，保留十節背脊和六根肋骨，接受部分空隙在小尺寸相連。

請避免套用操作圖示的 `ww-icon` 樣式。圖片旁已有品牌名稱時可用空的替代文字。單獨代表品牌時，使用 Walking Whale。分頁及深淺底的 HTML 範例見[取用說明](../tools/icon/USAGE.md)。

## 圖版與相容性

- `assets/mark/` 供骨架圖版、部位標註和章節導覽使用，直接取自同一份母檔。正式署名用完整標誌。
- `assets/icon/` 保留既有檔名，已更新為 B13 × D10。Bone 版僅供舊文件裝飾，未列入頭像素材包。
- 舊中英文橫式檔案保留原路徑供既有文件載入。新頁面和文件使用上表的英文定稿。

## 維護

見 [DR-021](../decisions/DR-021-b5-g3.md)、[DR-025](../decisions/DR-025-footfall-icon.md)、[產生工具](../tools/logo/README.md) 與 [檔案清單](../assets/manifest.json)。品牌資產的使用範圍見 [TRADEMARKS.md](../TRADEMARKS.md)。
