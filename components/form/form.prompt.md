# 表單 Form controls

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
| `ww-check` | checkbox 或 radio，label 包住 input。每個選項自成一行，寬度只到文字為止 |
| `ww-switch` | 開關：`ww-switch__input`（`role="switch"`）加 `ww-switch__track` |
| `hidden` | 加在任何元件上都會隱藏，包括 `ww-field__error`、`ww-field`、`ww-btn`；不需要再包一層 div |

## 無障礙

- 錯誤訊息要說明怎麼修正，例如「請輸入完整的電子郵件，例如 name@example.com。」
- 控制項邊框用 `border.control`，對比 3:1（DR-011）。

## 規則

- 一組 radio 或 checkbox 放在 `ww-fieldset` 裡，用 `<legend>` 寫題目。用 JS 產生的選項清單也一樣：放進 fieldset，或包一層 `ww-stack ww-stack--sm`。
- `ww-check` 與 `ww-switch` 是 block 元素，放在任何容器裡都一個一行。要排成一列時，包一層 `ww-cluster`。
- 錯誤訊息預先寫在頁面上並加 `hidden`，驗證失敗時移除 `hidden`、在控制項加 `aria-invalid="true"`。全域的 `[hidden]` 規則保證它真的隱藏。
- `ww-field` 與 `ww-fieldset` 放進 `ww-grid` 時不會被拉高：內容靠上排列，選項間距不變。
