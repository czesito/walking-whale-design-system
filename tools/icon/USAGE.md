# Walking Whale　微俯小圖

B13 × D10　·　DR-025　·　第一版

在瀏覽器開啟 `index.html`，可離線預覽、切換圓形裁切並個別下載。也可以直接從 `assets/icon/` 取用。下列檔名都以 `walking-whale-` 開頭。

| 用途 | 檔名 | 用法 |
| --- | --- | --- |
| 社群頭像 | `avatar-on-pearl-1024.png`、`avatar-on-abyss-1024.png` | 1024 × 1024 px。前者是珍珠白底深藍圖，後者是深藍底珍珠白圖。保留整張方形，交由平台裁切。 |
| 淺底、深底或黑白 | `icon-abyss.svg`、`icon-pearl.svg`、`icon-black.svg` | 三款向量底色皆透明。獨立圖片依背景選固定墨色。 |
| 行內 SVG | `icon.svg` | 內嵌時繼承文字色。避免加上會覆寫圖形填色與輪廓的樣式。 |
| 透明圖片 | `icon-64.png` 等 | 深藍有 64、128、192、256、512、1024 px。`icon-pearl-1024.png` 是反白透明圖。 |
| 分頁 | `favicon-16.png`、`favicon-32.png`、`favicon-48.png`、`favicon.ico` | ICO 內嵌同一組三張 PNG。 |
| 加到主畫面 | `apple-touch-icon.png` | 180 × 180 px，珍珠白底。 |

頭像與分頁採用同一張向量圖，縮小後靠外形辨認。保留十節背脊、六根肋骨和前腳下方的留白。請勿放大裁邊、預切圓角、加粗或加上文字。正式提案、合約、網站署名仍用 B5 × G3 英文主標誌。

## 網頁用法

以下範例假設頁面與 `assets/` 在同一層。若放在子目錄，請依部署位置調整相對路徑。

```html
<link rel="icon" type="image/png" sizes="16x16" href="assets/icon/walking-whale-favicon-16.png">
<link rel="icon" type="image/png" sizes="32x32" href="assets/icon/walking-whale-favicon-32.png">
<link rel="icon" type="image/svg+xml" sizes="any" href="assets/icon/walking-whale-icon-abyss.svg">
<link rel="icon" type="image/svg+xml" sizes="any" media="(prefers-color-scheme: dark)" href="assets/icon/walking-whale-icon-pearl.svg">
<link rel="apple-touch-icon" sizes="180x180" href="assets/icon/walking-whale-apple-touch-icon.png">
```

頭像旁邊已有品牌名稱時，可以用空的替代文字。單獨傳達品牌名稱時，替代文字使用 Walking Whale。

```html
<img src="assets/icon/walking-whale-icon-abyss.svg" width="64" height="64" alt="Walking Whale">
```

本包只含定稿。檔案使用範圍見 `TRADEMARKS.md`、`LICENSE` 與 `licenses/`。
