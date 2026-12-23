# 表單 Form controls

## 中英文工具欄位

[DR-029](../../decisions/DR-029-controls.md) 採用 F2 嵌題與 V1 就地改正。從[中英範例](form.html)的 `sample-zh` 或 `sample-en` 取用。整組控制項外層加 `ww-controls`。

- 工具欄位用 `ww-entry`。依序是可見的 `label`、內有輸入元件的 `ww-writing`、單一 `ww-entry__help`。短欄名跨在框線上。長欄名加 `ww-entry--long` 另起一行。輸入至少 16 px，不依賴佔位文字。
- `label[for]` 指向輸入欄位的 ID。以 `aria-describedby` 指向提示。出錯時把同一位置的提示換成做得到的修正方法，標記 `aria-invalid="true"` 並把焦點帶回第一個錯誤。修正後恢復原提示。
- 封面第一句用 `ww-writing ww-writing--cover` 的長底線。聊天保留四邊框線。訊息框可以用視覺隱藏標籤。送出鍵使用[分筆箭頭](../button/button.prompt.md)，輸入法選字與 Shift 加 Enter 不送出。
- 確認動作要防止重複送出。等待期間保留草稿與可讀數字。回覆不明時先查原紀錄，再決定是否重試。見[核對和交接](../../foundations/applications.md#核對和交接)。

## 選項與數量

[DR-030](../../decisions/DR-030-plates-stories-and-fields.md) 和 [sample-form-choices](form.html) 提供可編輯結構。

- P1 有外觀差異的少量選項用 `fieldset.ww-choices.ww-choices--visual`。並排放樣本、名稱及原生單選格。P2 只有文字時保留 `ww-choices`，條件較長可分行。P3 選項很多時用 `ww-entry` 裡的原生 `select`。
- Q1 是直接鍵入。Q2 給常加減的整數欄位。在 `.ww-entry.ww-entry--step` 放 `input[data-ww-quantity]`，另設 `data-ww-min`、`data-ww-max` 和 `inputmode="numeric"`。加減用具名的 `button[type=button]`，各加 `data-ww-step-by="-1"` 或 `data-ww-step-by="1"`。
- `dist/ww.js` 處理加減、邊界和事件。全形、半形整數都能加減。直接輸入由使用端在送出前再次驗證，遇到錯字時保留原文。價格、代碼與年份保留 Q1。A1 使用 `.ww-reply[role=status]` 在原處說明結果。成功可加 `data-done`，有可逆操作時在旁邊放 Undo。

## 何時使用

- 聯絡、需求問卷、報名。

## 何時不用

- 用 placeholder 取代 label。每一個欄位都要有看得見的 label。

## Class 與屬性

| Class 或屬性 | 用途 |
|---|---|
| `ww-form` | 表單外框，最寬 36rem |
| `ww-field` | 一個欄位：label、控制項、說明或錯誤 |
| `ww-field__label` | 標籤 |
| `ww-field__optional` | 標示「選填」。預設欄位都是必填，只標示選填的 |
| `ww-field__hint` | 說明文字，用 `aria-describedby` 連結 |
| `ww-field__error` | 錯誤訊息，用 `aria-describedby` 連結 |
| `ww-input / ww-textarea / ww-select` | 控制項，輸入文字 16px |
| `ww-select-wrap` | 包住 select，提供箭頭 |
| `aria-invalid="true"` | 錯誤狀態，邊框變紅 |
| `ww-fieldset` | 一組選項，用 `<legend>` 當標題 |
| `ww-check` | checkbox 或 radio，label 包住 input |
| `ww-switch` | 開關：`ww-switch__input`（`role="switch"`）加 `ww-switch__track` |

## 無障礙

- 錯誤訊息要說明怎麼修正，例如「請輸入完整的電子郵件，例如 name@example.com。」
- 控制項邊框用 `border.control`，對比 3:1（DR-011）。
