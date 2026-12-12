# 通知 Toast

## 何時使用

- 動作完成後的短暫確認，例如「已儲存」。

## 何時不用

- 需要讀者回應的訊息。請改用頁面內的提示。
- 錯誤。錯誤要留在畫面上，請用 Error 或 Callout。

## Class 與屬性

| Class 或屬性 | 用途 |
|---|---|
| `ww-toast` | Abyss 底，固定在底部中央，加 `role="status"` |
| `ww-toast--static` | 只用於文件展示 |
| `ww-toast__icon` | 圖示 |
| `ww-toast__text` | 訊息 |
| `hidden` | 隱藏；`data-ww-toast="id"` 會顯示 4 秒（需要 js/ww.js） |
| `WW.toast(message, { duration, id })` | 從程式顯示動態訊息（需要 js/ww.js）。不指定 `id` 時共用一個自動建立的 toast；回傳一個提早關閉的函式 |

## 規則

- 一句話，不超過 20 個中文字。
- 動態訊息用 `WW.toast("已複製")`，不要自己再寫一套。它只用在成功的確認；失敗要留在畫面上，用 Error 或 Callout。

```js
WW.toast("已複製回傳文字");
```
