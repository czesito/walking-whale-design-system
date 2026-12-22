# 標誌 Logo

## 何時使用

頁首、頁尾、簡報封面與文件抬頭都用完整的英文標誌。所有語言共用同一份圖稿。

## Class 與屬性

| Class 組合 | 用途 |
|---|---|
| `ww-logo ww-logo--stacked` | 一般排版，寬 220px |
| `ww-logo ww-logo--stacked ww-logo--sm` | 導覽列、選單與頁尾，寬 160px |

沿用的高度設定 `ww-logo--sm`、`ww-logo--md`、`ww-logo--lg`、`ww-logo--xl` 供既有素材使用。完整標誌要加上 `ww-logo--stacked`。

## 無障礙

`alt` 使用所在頁面的品牌名，中文頁寫「走路鯨魚」，英文頁寫「Walking Whale」。已在相鄰文字出現且僅供裝飾時用 `alt=""`。

## 規則

- 淺色底用 `-abyss`，深藍底用 `-pearl`，黑白印刷用 `-black`。詳見 [Logo 規格](../../foundations/logo.md)。
- `<img>` 要用固定色 SVG。僅在直接內嵌 SVG 且已確認繼承色正確時使用 `currentColor`。
- 整組等比例縮放，四周各留半個骨架高。寬 160 px 時每邊留 18 px，寬 220 px 時留 24 px。避免拆字、變形、漸層與陰影。

## 頭像和分頁

方形圖形欄位使用 [B13 × D10](../../foundations/logo.md#頭像與分頁小圖)。直接放入固定色 SVG 或 PNG，保留整個 1∶1 畫布。不要套用 `ww-logo--stacked` 或 `ww-icon`。分頁和頭像共用相同輪廓，16 px 也保留骨節。正式署名使用完整標誌。

## 最小範例

```html
<img class="ww-logo ww-logo--stacked ww-logo--sm" src="assets/wordmark/walking-whale-wordmark-stacked-abyss.svg" alt="走路鯨魚">
```
