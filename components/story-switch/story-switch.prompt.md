# 故事切換

同一個主題有兩到三個平行的實例時，把所有入口放在故事之前。讓讀者選自己熟悉的情境。每個入口都要有可獨立理解的文字。圖是輔助線索。

## 組裝

載入 `css/reading-fonts.css`、`dist/ww.css` 和頁尾的 `dist/ww.js`。[範例](story-switch.html)包含兩個可獨立切換的元件。

- 在 `.ww-stories` 加 `data-ww-stories`。在 `.ww-stories__tabs` 提供整組的 `aria-label`。每個 `.ww-stories__tab` 都是按鈕，有唯一的 `id` 和指向對應文章的 `aria-controls`。圖放進 `.ww-stories__drawing`，相同意義已由文字表達時設為 `aria-hidden="true"`。
- 每個 `.ww-stories__panel` 的 `id` 要與按鈕指向一致。預設第一篇，可以在另一顆按鈕加 `data-ww-default`。沒有程式時所有文章依原順序呈現，保留 `.ww-stories__fallback` 標題。
- 要分兩次閱讀時，為分段內容加 `data-ww-frame="0"` 與 `data-ww-frame="1"`。按鈕 `data-ww-show="1"` 前進，`data-ww-show="0"` 重讀。`data-ww-go` 可直接指向同組故事的識別碼。不分段的文章可省略這些屬性。
- 可以從其他位置用一般頁內連結指向整組，另以 `data-ww-story-link` 指定要先顯示的文章識別碼。例如由服務連到相應的初談。這個動作不會改動其他組。
- Tab 進入目前選項。左右鍵、Home 與 End 可切換。切換後以 `aria-selected`、底色和底線共同指出目前選項。重讀或換故事會回到第一段。
- `ww:story` 會帶出 `panel`、`tab`、`frame` 和 `source`。需要配合固定頁首調整位置時，加 `data-ww-position` 並自行處理 `source` 為 `step` 的事件。切換時保留焦點。不要自動輪播。

## 閱讀試樣

[第 10 輪](../../proposals/cis/plates-10/README.md)把原圖籤、書側索引、水紋和折頁分別放進首頁初談與工坊文章。這些試稿不會改變現有頁面的預設切換方式。
