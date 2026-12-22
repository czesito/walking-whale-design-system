# DR-022　英文閱讀排印

- 狀態　已採納
- 日期　2026-12-22
- 決策者　Czesio

## 背景

[基礎識別校樣 01](../proposals/cis/foundation-02/choices.json) 選定四套英文字體及配色。[英文排印校樣 01](../proposals/cis/typography-01/README.md) 確認 [25 項選擇](../proposals/cis/typography-02/choices.json)。負責人讀過[英文排印合樣 02](../proposals/cis/typography-02/README.md) 後，決定整套採用。

## 決策

- 英文文章、長篇案例和說明文件的閱讀區採用 `ww-reading`。[正式規格](../foundations/typography.md#英文閱讀排印) 列出各角色的字級、行高、字距與留白。
- Marcellus 400 用於扉頁與前三層標題。標題強調一個詞時用潮藍正體。正文採 Libre Baskerville，強調用原生斜體，段首小標用 600。分類、日期與編號使用 IBM Plex Mono，圖說使用 Inter。
- 標題與引句依文章外框在 28rem 至 56rem 之間連續縮放。正文為 1.0625rem、1.62 倍行高，最寬 52ch。標題優先按語意換行，保持與內文共同的左起線。
- 淺底使用珍珠白、深藍和潮藍。細線用骨色。深藍底使用珍珠白反白。兩版共用 [B5 × G3 定稿輪廓](DR-021-b5-g3.md)。

## 理由

標誌保留寬展的石刻字形，連續閱讀的標題使用原生間距。導言和正文的實際行高分別是 27.74 px 和 27.54 px，換段時仍有接近的閱讀節奏。以文章外框決定字級，側欄和目錄佔去部分空間時，標題也能配合正文欄寬。

## 影響

[可編輯原稿](../components/prose/reading-en.html) 產生[淺底](../specimens/reading-en.html)與[反白](../specimens/reading-en-reverse.html)兩種樣張。數值由 `tokens/tokens.json` 的 `reading` 群組管理。中文、一般控制項、既有簡報和圖示維持原規格。歷次校樣供回溯。

## 未採用的選項

沿用舊大字字距、強制各行等長、額外獨立的第四層標題，以及其餘校樣選項都留在比較稿。
