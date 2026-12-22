# 按鈕與連結 Button and link

## 英文控制項

[DR-029](../../decisions/DR-029-controls.md) 已採用。新頁面先在共用容器加 `ww-controls`。取用[英文範例](button.html)中 `sample-en` 的結構和分筆 SVG。較早的 `ww-btn` 與 `ww-link` 仍可沿用。

- N0 前進用 `ww-action`。先寫動詞，後接 `ww-action__lead` 與原寸 U2 箭頭。前往錨點用連結，在原地換段用按鈕。兩端保留空隙，不加起點或長引線。
- C1 確認用 `ww-confirm` 和 `ww-confirm__end` 裡的分筆勾。等待時顯示動詞與 `aria-busy`，程式也要防止重複確認。執行結果以文字告知，失敗時保留草稿。
- L0 內文用 `a.ww-reference`，潮藍加實底線。連結文字說明所指資料。若展開出處，保留回到原句的方法。
- `ww-dispatch` 的封面與聊天範例都沿用 N0 的箭頭。外層按鈕設 `aria-label="Send message"`，空白時停用。操作範圍至少 44 × 44 px。銅橘留給插圖。
- M2 慢收只控制視覺收尾。先處理操作，下一次動作可以中斷動畫。依裝置的減少動態設定直接定位。
- [第 10 輪](../../proposals/cis/plates-10/README.md)有完整離線試用頁。下方是舊有頁面仍支援的按鈕層級。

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
