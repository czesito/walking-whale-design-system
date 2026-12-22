# Walking Whale　版面與圖形 01

## 從這裡開始

- 用瀏覽器開啟 `START.html` 看七章手冊。字型、主標誌和圖版都在檔案內。第 4 章可切換圖層與底色，第 5 章可比較不同尺寸，第 6 章可操作紀錄卡。檔案預覽器若停用腳本，請改用瀏覽器。
- `Comparison.html` 是純英文對照頁。桌面並排，手機直排。要看實際大小請先將瀏覽器縮放設回 100%。
- `SPECIFICATION.md` 說明圖文格線、視覺層級、線稿、分類圖形和元件的檢查順序。
- `patterns/plate/plate.html` 是最小的圖文版面。可複製後替換範例文字與書冊圖。保留目錄結構，讓相對路徑能讀到樣式和字型。
- `proposals/cis/structure-01/rules.txt` 是可貼進設計文件的摘要。`materials/spec.json` 的 `standard` 為目前採用的規則，`studies` 收錄試作數值。這些數值採 CSS px，`lineRanges` 依 960 × 600 畫板單位計算。

## 修改圖形

`materials/studies` 內有書冊、瓷碗、電路板各一張紙白與反白圖版。SVG 已寫入顏色和底色，可直接開啟。群組用 `data-pass="shade"` 和 `data-pass="structure"` 標出明暗與結構。先隱藏明暗檢查線條。需要輪廓版時再隱藏結構。引線與文字由手冊另外疊上，原始圖可獨立使用。

`materials/symbols` 收錄九張分類圖形。每個尺寸有自己的構圖與線寬。內嵌在 HTML 時，筆畫可跟隨 `currentColor`。若透過 `img` 嵌入，顏色留在 SVG 自身。分類圖形不代替主標誌、品牌小圖示或工程圖。

`materials/guides` 有三張空白畫板。複製所需尺寸，把路徑放進 `art` 群組，隱藏 `guides` 群組後檢視原寸。輸出供檢查的 SVG 時，移除整個 `guides` 群組並修改 `title`。根元素已設定線寬、平端、圓接、`fill="none"` 和 `stroke="currentColor"`。輸出標準形狀與路徑，展開樣式和變形。

先複製檔案到新的工作目錄再修改。重新匯出會重建指定目錄中同名的 SVG。若需要手冊同步改變，請改繪製原稿。手冊的圖版由 `book.mjs`、`bowl.mjs`、`circuit.mjs` 繪製，標註位置及圖說在 `subjects.mjs`，小圖形在 `symbols.mjs`。

## 重新製作

以下命令從解壓縮後的根目錄執行。已有的兩份 HTML 和所有 SVG 都可直接開啟。重新產出需 Node.js 20 或更新版。打包和測試另用 Python 3.10 或更新版。

```sh
node proposals/cis/structure-01/build.mjs --sheet Comparison.html
node proposals/cis/structure-01/build.mjs --check
node proposals/cis/structure-01/export.mjs output
python proposals/cis/structure-01/package.py --directory release
```

新手冊位於 `proposals/cis/ww-cis-structure-01.html`，原先的 `START.html` 保留。`output` 會有新版的 `spec.json` 和 18 張 SVG。`release` 會有兩個 ZIP。此包內含編譯好的 `dist/ww.css`，另附圖文與版面 CSS 供參照。要更動設計系統的規則，請使用完整的設計系統儲存庫修改原始檔並執行 `npm run build`。

若已安裝 Python Playwright、Chrome 和 Playwright WebKit，可執行以下檢查。`check_symbols.py` 以 32 倍解析度量測實際筆畫外緣，量測容許差為 1/32 px。它只檢查結構、筆畫和留白。辨識度需要在情境裡另外判斷。

```sh
python proposals/cis/structure-01/test.py START.html
python proposals/cis/structure-01/check_symbols.py materials/symbols
python proposals/cis/structure-01/check_symbols.py materials/symbols --engine webkit
```

## 授權

程式與品牌素材見 `LICENSE` 和 `TRADEMARKS.md`。字型隨附於 `assets/fonts/reading`，同一資料夾內有四份字型授權聲明。
