# 按鈕與連結 Button and link

## 何時使用

- `ww-btn--primary`：一個畫面裡最主要的動作，最多一個。Topbar 的按鈕不用 primary
- `ww-btn--secondary`：次要動作。
- `ww-btn--ghost`：低強調的動作、工具列與圖示按鈕。
- `ww-btn--signal`：Biolum 的強調動作，一頁最多一次。
- `ww-link`：內文中的連結；`ww-link--arrow`：區塊結尾的「閱讀更多」。

## 何時不用

- 導覽到別頁時用 `<a>`，在頁面內執行動作時用 `<button>`，不要互換。
- 不要用按鈕包住整張卡片，請用 `ww-card__link`。

## Class 與屬性

| Class 或屬性 | 用途 |
|---|---|
| `ww-btn` | 基本樣式，最小高度 44px |
| `ww-btn--primary / --secondary / --ghost / --signal` | 四種強調程度 |
| `ww-btn--sm / --lg` | 36px／52px 高 |
| `ww-btn--block` | 滿版寬度 |
| `ww-btn--icon` | 只有圖示的正方形按鈕，必須加 `aria-label` |
| `ww-icon` | 舊版 Lucide 圖示，僅供既有頁面相容 |
| `ww-icon--arrow` | 箭頭，hover 時往右移 2px |
| `ww-link` | 內文連結 |
| `ww-link--quiet` | 繼承文字顏色 |
| `ww-link--arrow` | 帶箭頭的連結 |

## 無障礙

- 停用時用 `disabled`（button）或 `aria-disabled="true"`（a）。
- 按鈕文字是動作，例如「開始對話」，不寫「點這裡」。

## 規則

- Abyss 底上，primary 自動換成 Pearl 底。
- 新按鈕使用 [DR-024 的 U2 分筆圖示](../../foundations/graphics.md)。從[圖庫](../../specimens/graphics.html)複製行內 SVG，保留圖稿的寬高、筆畫與 `currentColor`。按鈕旁有動詞時，重複的圖形設 `aria-hidden="true"`。
- `ww-icon` 會把筆端改成圓頭，並覆寫原寸稿的尺寸和線寬。此 class 只供舊圖示使用。僅有圖示的按鈕應保留 44 × 44 px 操作區與 `aria-label`。

## 最小範例

```html
<a class="ww-btn ww-btn--primary" href="#contact">開始對話<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="butt" stroke-linejoin="round" stroke-width="1.5" aria-hidden="true" focusable="false"><path d="M14 4.75L21.125 12L14 19.25M18.25 12L2.75 12"/></svg></a>
```
