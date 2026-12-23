# Walking Whale · Web

解壓縮後保留目錄結構。下面的索引從任務進入各個 HTML 範例。需要原始碼和使用規範時，請看 [Walking Whale 設計系統](https://github.com/czesito/walking-whale-design-system)。

## 先看一次操作

- [文字](../../components/type/type.html)和[按鈕](../../components/button/button.html)提供中英文標記。正文以使用語言決定排印，按鈕依行為區別。
- [表單](../../components/form/form.html)提供欄名、提示、選項與數量欄位。傳送資料、授權和交易邏輯由使用端接上。
- [章節](../../components/chapter-nav/chapter-nav.html)、[圖版](../../components/figure/figure.html)、[故事](../../components/story-switch/story-switch.html)與[動態](../../components/motion/motion.html)有可直接試用的操作。
- [品牌主標誌](../../assets/wordmark/walking-whale-wordmark-stacked-abyss.svg)和[反白標誌](../../assets/wordmark/walking-whale-wordmark-stacked-pearl.svg)在中英文頁面共用。圖形與圖示的路徑依 [manifest](../../assets/graphics/manifest.json) 選用。

## 裝入頁面

```html
<link rel="stylesheet" href="css/fonts.css">
<link rel="stylesheet" href="dist/ww.css">
<script defer src="dist/ww.js"></script>
```

- 頁面語言標成 `zh-Hant` 或 `en`。繁中網頁外層用 `ww-hant`，英文文章用 `ww-reading`，控制項用 `ww-controls`。從 `sample-zh` 或 `sample-en` 複製結構時，一併更換對應的 ID 與參照。
- `css/fonts.css` 已引入 `css/hant-fonts.css`。繁中標題就地載入 `assets/fonts/hant/` 的源流明體「月」TW Medium。其餘字型透過 Google Fonts 取得，離線時改用裝置後備字型。英文閱讀字型另附在 `assets/fonts/reading`，可單獨用 `css/reading-fonts.css` 載入。
- `dist/tokens.css` 和 `dist/tokens.ts` 提供可獨立取用的數值。`dist/ww.css` 已包含這些 CSS 變數，不需重複載入。
- [組裝規範](https://github.com/czesito/walking-whale-design-system/blob/main/SKILL.md)和[檢查工具](https://github.com/czesito/walking-whale-design-system/tree/main/scripts)隨原始碼提供。品牌圖稿和程式碼的使用範圍見 [TRADEMARKS.md](../../TRADEMARKS.md) 和 [LICENSE](../../LICENSE)。字型授權隨檔附上。

## Using the files

Keep the folders together. Open an example below in your browser and copy its markup with the matching stylesheet and script. For a new English page, set `lang="en"`. Use `ww-reading` for long text and `ww-controls` for actions. Traditional Chinese titles use the local GenRyuMin2 TW Medium files. The general stylesheet uses Google Fonts for the other families. For a self-hosted English page, use `css/reading-fonts.css` with the included fonts instead. Data storage and actual submissions belong to the integrating product.
