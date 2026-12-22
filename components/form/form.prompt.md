# 表單 Form controls

## 英文識別 09 試用

[試用稿](../../proposals/cis/actions-09/README.md) 保留兩種邊界。封面第一句用 `ww-writing ww-writing--cover`，只有一條長底線。工具欄位與對話用 `ww-writing`，四邊完整。既有表單用法不變。

- 工具有可見標籤，欄位和提示用 ID 關聯。輸入字級至少 16 px。不要用 placeholder 代替標籤。封面與聊天的訊息框可用視覺隱藏的標籤，另有明確可讀的送出動作。
- 首頁是對話邀請。按送出才進入對話。只有空白時停用送出。使用輸入法選字或按 Shift 與 Enter 換行時，保留草稿。
- 需要修正時，用 `aria-invalid`、可讀說明與焦點指出欄位。保留前一次儲存值。成功時以文字搭配記號，讓人看得出是否可以復原。
- [英文試稿](../../proposals/cis/actions-09/index.mjs)提供單行與多行結構。[輸入與復原](../../proposals/cis/actions-09/reader.js)及[封面與對話](../../proposals/cis/actions-09/contact.js)只作為離線操作示意。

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
