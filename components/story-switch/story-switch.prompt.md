# 故事切換

同一個主題有兩到三個平行的實例時，把所有入口放在故事之前。讓讀者選自己熟悉的情境。每個入口都要有可獨立理解的文字。圖是輔助線索。

## 組裝

載入 `css/reading-fonts.css`、`dist/ww.css` 和頁尾的 `dist/ww.js`。[範例](story-switch.html)包含兩個可獨立切換的元件。

- 在 `.ww-stories` 加 `data-ww-stories`。在 `.ww-stories__tabs` 提供整組的 `aria-label`。每個 `.ww-stories__tab` 都是按鈕，有唯一的 `id` 和指向對應文章的 `aria-controls`。圖放進 `.ww-stories__drawing`，相同意義已由文字表達時設為 `aria-hidden="true"`。
- 每個 `.ww-stories__panel` 的 `id` 要與按鈕指向一致。預設第一篇，可以在另一顆按鈕加 `data-ww-default`。沒有程式時所有文章依原順序呈現，保留 `.ww-stories__fallback` 標題。
- 要分兩次閱讀時，為分段內容加 `data-ww-frame="0"` 與 `data-ww-frame="1"`。按鈕 `data-ww-show="1"` 前進，`data-ww-show="0"` 重讀。`data-ww-go` 可直接指向同組故事的識別碼。不分段的文章可省略這些屬性。
- 可以從其他位置用一般頁內連結指向整組，另以 `data-ww-story-link` 指定要先顯示的文章識別碼。例如由服務連到相應的初談。這個動作不會改動其他組。
- Tab 進入目前選項。左右鍵、Home 與 End 可切換。以 `aria-selected` 和可見線條標示目前選項。重讀或換故事會回到第一段。
- `ww:story` 會帶出 `panel`、`tab`、`frame` 和 `source`。需要配合固定頁首調整位置時，加 `data-ww-position` 並自行處理 `source` 為 `step` 的事件。切換時保留焦點。一般文章維持手動。

## 首頁與文章的索引

[DR-030](../../decisions/DR-030-plates-stories-and-fields.md) 採用 S1 書側索引，並保留 S3 折頁。可直接取用 [sample-story-index](story-switch.html)。

- S1 在 `.ww-stories.ww-voices` 加 `data-style="s1" data-ww-index`。窄欄在文章上方排列。寬度達 608 px 時，索引放在左側，鍵盤也可用上下鍵移動。
- S3 用 `.ww-fold` 和 `details`。每段有清楚的 `summary`。限定一次只開一段時，為同一組指定相同的 `name`，不同組用不同名稱。
- 首頁初談才加 `data-ww-rotate="9000"`。提供 `button[data-ww-cycle]`，在 `data-ww-start` 與 `data-ww-pause` 填入當頁語言的開始與暫停字樣。以 `data-ww-pages` 包住要宣讀的段落。自動換篇時設為靜音，由人選擇時再禮貌宣讀。
- `source="cycle"` 專供輪播更新。不得移動焦點或捲動視窗。使用者第一次操作這組故事或從另一處指定故事後立即停留。減少動態、頁面暫停、離開視窗或開啟對話框時不輪播。
