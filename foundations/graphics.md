# 圖形與圖版

[下載完整圖庫](../assets/downloads/Walking-Whale-Graphics-v1.zip)　·　[離線查找頁](../specimens/graphics.html)　·　[機器可讀清單](../assets/graphics/manifest.json)　·　[決策 DR-024](../decisions/DR-024-visual-language.md)

先定義圖要傳遞什麼。圖版讓讀者看見一件事，分類回答「這是什麼」，操作告訴人「按下去會做什麼」。例子裡的鋼筆是一件物品，鉛筆則表示編輯。它們放在一起，也要能從筆尖與筆身辨認。

## P2　圖版

留隙是畫法，取景跟內容走。先找物件最重要的接點，例如筆握與筆尖，再用一小段紙色分開兩個面。墨面承擔主輪廓，排線跟著轉折。深色底把紙色和墨色交換，保留相同的空白。依情境在三種取景中選擇，版型不預選水線。

| 讀者正在做的事 | 可採用的取景 | 什麼時候換一種 |
|---|---|---|
| 辨認完整物件或比較多個選項 | [全貌](../assets/graphics/illustrations/pen-whole-pearl.svg) | 重點落在接點、細節太小時，可切到局部 |
| 讀到新的觀點或發現另一層意思 | [水線](../assets/graphics/illustrations/pen-waterline-pearl.svg) | 水線會切過重要資訊，或只是為了裝飾時，移除這條線 |
| 了解結構、關節或變化發生的位置 | [局部](../assets/graphics/illustrations/pen-detail-pearl.svg) | 容易失去方位時，先交代全貌 |

三種取景可以出現在開頭、內頁或摘要，也可以整份文件只用其中一種。物件不足以幫助理解時，直接用文字。精確的工程圖與需核對數量的紀錄，維持原有證據、比例和數量。

本批 18 個檔案由 3 件物件、3 種取景及 2 種底色組成。`illustrations` 下的 SVG 自帶背景與顏色，畫板為 960 × 600。保持比例，避免二次裁切切斷辨認線索。

### 插圖配色

留隙描述接點的畫法。另依 [DR-028](../decisions/DR-028-illustration-ink.md) 決定用色。在服務剖面、初談和案例操作中，以銅橘標出帆面、音符或選到的桌位等細節。人物用原印。操作箭頭、品牌標誌和客服形象保留各自用途。

[下載 27 張 SVG](../assets/downloads/Walking-Whale-Illustrations-09.zip)。圖面含適用底色。案例各有兩個狀態，編號順序對應英文首頁。動態網頁的做法見[圖文編排](../patterns/plate/plate.prompt.md)。

## M2　分類

與英文名稱並列時，留下最能認出物件的那個接面。相機留下鏡頭的一圈紙白，鋼筆讓筆尖與筆握分離，梨在果皮處加重。延伸到書冊、瓷碗和電路板時，分別處理書溝、圈足及接腳。圖形負責類別。是否已處理，由另一個狀態欄和文字說明。

## U2　操作

先找動作裡原本存在的轉折。查找分開鏡圈與握柄，返回分開箭頭與軸線，下載把箭頭和承接物分開。格狀檢視只加重一格。方向折線、減號這類一筆能交代的動作，保留連續線條。狀態切換必須同時更新動詞與可讀名稱。

| 群組 | 六個動作 |
|---|---|
| 查找與檢視 | Search、Filter、Sort、Grid view、List view、Open externally |
| 移動與導覽 | Back、Forward、Expand、Collapse、Undo、Redo |
| 編輯與確認 | Add、Remove、Edit、Copy、Confirm、Close |
| 儲存與分享 | Download、Upload、Share、Link、Bookmark、Archive |

## 原寸和放置方式

| 畫板 | 線寬 | 每邊最少留白 | 適合放在 |
|---|---|---|---|
| 16 px | 1.25 px | 1.5 px | 文字、欄位和短標 |
| 24 px | 1.5 px | 2 px | 一般工具列和清單 |
| 32 px | 2 px | 3 px | 大尺寸分類、獨立動作 |

每個尺寸都有獨立路徑。選擇離用途最近的原寸稿，讓相鄰筆畫保留空白。筆端為平端，轉角為圓接，邊界以著墨範圍量測。圖示與觸控區分別計算，單一操作區至少 44 × 44 px。

- 在離線圖庫點一個圖示，再選原寸。複製行內 SVG 到按鈕或文字旁。行內稿使用 `currentColor`、`aria-hidden="true"` 和 `focusable="false"`。外層應提供可見文字或操作名稱。
- 圖示檔也能單獨開啟。用 `img` 載入的 SVG 以檔案自身顏色顯示，深色底優先使用行內稿。獨立的內容圖像請按上下文補上替代文字。
- 舊頁面的 `ww-icon` 設定圓端、固定線寬和相對字級，會改變新稿的原寸和間隙。新稿直接保留檔內幾何屬性。
- 如需共用 SVG 符號，圖庫的 `symbols.svg` 內含 90 個符號。把需要的 `symbol` 內嵌至頁面或在同源站台載入。下例假設已內嵌 `ww-search-24`。

```html
<button class="ww-btn ww-btn--secondary" type="button">
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <use href="#ww-search-24"></use>
  </svg>
  Search
</button>
```

## 狀態與維護

`manifest.json` 中的 `reference` 是上輪確認的查找、篩選、格狀檢視、確認、相機、鋼筆與梨。`extension` 是依此方向新增的 23 款。兩組皆通過尺寸與邊界檢查。新圖形的辨識度仍須在實際情境中檢驗。

新增圖形時，先和容易混淆的動作並排，以淺底、反白及三個原寸檢視。先確認名稱、動詞與可辨認的輪廓，再處理接點和分筆。

1. 在 [drawing.mjs](../tools/graphics/drawing.mjs) 的 `groups` 新增代號與中英文名稱，在 `drawings` 分別繪製三個尺寸。另在 [notes.mjs](../tools/graphics/notes.mjs) 選一個適合比較的圖形，寫下兩者要保留的差別。既有七個基準圖、圖版和尺寸表共用 [reference](../tools/graphics/reference) 裡的原稿，留存上輪可比對的路徑。
2. 執行 `npm run build` 和 `npm run check`。建置同時更新個別檔案、共用符號、清單和離線圖庫。打開 `specimens/graphics.html`，從圖庫確認每個尺寸的文字與圖形。
3. 以 `python tools/graphics/test.py` 檢查實際著墨範圍，以 `python tools/graphics/package.py` 打包。新增一批圖形時，一併更新版本、數量檢查與圖庫說明。

品牌頭像與瀏覽器分頁共用 [B13 × D10 小圖](logo.md#頭像與分頁小圖)。只縮放同一份原稿，保留骨節細節。正式署名使用完整英文主標誌。
