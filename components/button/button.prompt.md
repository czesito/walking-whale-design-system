# 按鈕與連結

[中英範例](button.html) · [分筆圖庫](../../specimens/graphics.html) · [動態](../../foundations/motion.md) · [輸入欄位](../form/form.prompt.md)

將 `ww-controls` 放在控制項共同的外層。從範例的 `sample-zh` 或 `sample-en` 取用完整標記與原寸 SVG。先決定按下後的結果，再選形狀。

| 想做的事 | 用法 | 例子 |
|---|---|---|
| 前往另一段 | `a.ww-action` 接 `ww-action__lead` 和分筆箭頭 | 看一次櫃台操作 |
| 在原處進到下一步 | `button.ww-action`，明寫 `type="button"` | 預覽內容 |
| 確認會改變資料的動作 | `button.ww-confirm` 加 `ww-confirm__end` 和分筆勾 | 確認暫留 |
| 傳送一句話 | `button.ww-dispatch` 接同一款分筆箭頭，有可讀的 `aria-label` | 送出訊息 |
| 內文指出出處或聯絡方式 | `a.ww-reference`，文字底線常駐 | 閱讀原始資料 |
| 篩選、展開、暫停或復原 | `button.ww-press`，依用途標示 `aria-expanded` 或 `aria-pressed` | 篩選、復原暫留 |

## 完成一次操作

1. 前進或傳送用分筆。只有承諾資料變動的最後一步用落款。同一區只放一個需要明確確認的動作。
2. 無法操作用原生 `disabled`。需要保留焦點的等待狀態用 `aria-disabled="true"` 與 `aria-busy="true"`，同時顯示「正在核對」。實際提交函式也要檢查等待狀態，涵蓋按鈕、Enter 和程式送出。
3. 在原動作旁放 `.ww-reply[role=status]`。成功寫清結果及下一步，可逆時附復原。中斷先查原紀錄。明確失敗後才重新開放提交，保留草稿。
4. 鍵盤焦點要清楚可見。面板收合回到原按鈕，選章後交給目標段落。對話框內的補註在原視窗閱讀，並提供回到原句的方法。
5. 淺色底用深藍落款。深藍區加 `ww-on-dark`，改用珍珠白落款，停用時只保留外框。圖示按鈕至少 44 × 44 px。U2 圖稿保留原寸與 `currentColor`。文字已說明的圖示用 `aria-hidden="true"`。

## 其他控制項

`ww-btn` 具有 `--primary`、`--secondary`、`--ghost`、`--signal`、`--icon`、`--block` 與大小選項。`ww-link` 可加 `ww-link--quiet` 或 `ww-link--arrow`。範例的展開區列出各形狀。新品牌頁面優先使用上表的控制項。狀態色附上文字，銅橘只點出圖中的重點。
