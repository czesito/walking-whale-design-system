# Walking Whale　版面與圖形 01

英文主標誌與閱讀排印已定稿。本輪將[版面、留白、線條和資訊層級](../../../foundations/visual-language.md)整理成可重用的規格。三組物件、九張分類圖形和一張可操作的紀錄卡用來驗證這些規格。所有案例均為本次繪製的虛構示例。

[下載離線手冊](../ww-cis-structure-01.zip)　·　[下載可編輯素材](../ww-cis-structure-source-01.zip)　·　[手機預覽](mobile.png)　·　[反白圖版](drawing.png)　·　[規格摘要](rules.txt)

<img src="family.png" alt="從三種圖版到九張原寸分類圖形">

## 看哪裡

解壓縮後，在瀏覽器開啟 HTML。手冊本身可離線閱讀。只有在點選設計參考連結時，才會開啟外站。無須填答或回傳資料。

| 章 | 可以比較什麼 |
|---|---|
| 01　起點 | B5 × G3 主標誌、英文扉頁、圖說與一張書冊圖版 |
| 02　版面 | 開啟格線。切換三種構圖與可用寬度，量出每欄的實際寬度 |
| 03　留白 | 開關量測色帶，觀察篇名、章名與正文的間距 |
| 04　圖版 | 切換紙色、反白與單墨。分開檢視輪廓、結構、明暗與引線 |
| 05　小圖形 | 對照 16、24、32 px，檢視原寸重畫與等比縮小的差異 |
| 06　元件 | 操作三筆紀錄，還原狀態，檢查拿掉顏色以後能否辨認 |
| 07　使用規範 | 分清採行和試作的範圍，複製製作規格 |

## 設計系統

[DR-023](../../../decisions/DR-023-composition.md) 應用在 [layout](../../../components/layout/layout.prompt.md) 和 [plate](../../../patterns/plate/plate.prompt.md)。新增的圖文容器採用 4、8、12 欄。欄寬決定圖文比例，圖寬決定標註形式。英文文章繼續使用 [DR-022](../../../decisions/DR-022-english-reading.md)。

研究對象包括 [IBM 的格線](https://www.ibm.com/design/language/2x-grid/)和[操作圖示規格](https://www.ibm.com/design/language/iconography/ui-icons/design/)，以及 [Pentagram 為 MIT Media Lab 設計的識別](https://www.pentagram.com/work/mit-media-lab)。本次比例由走路鯨魚的既有間距、52 ch 行長、標本卡、引線與年層推導。圖版和小圖形均在本目錄從向量路徑產生。

## 製作與驗證

從儲存庫根目錄執行。CSS 有變動時先執行 `npm run build`。`build.mjs` 在輸出前會執行 HTML 和文字檢查。素材包內另有[編輯說明](USAGE.md)。

```sh
node proposals/cis/structure-01/build.mjs
python proposals/cis/structure-01/package.py
python proposals/cis/structure-01/package.py --check
node proposals/cis/structure-01/export.mjs materials
python proposals/cis/structure-01/check_symbols.py materials/symbols
python proposals/cis/structure-01/check_symbols.py materials/symbols --engine webkit
python proposals/cis/structure-01/test.py
```

瀏覽器測試需要 Python Playwright、Chrome 和 Playwright WebKit。測試含窄版觸控、鍵盤、停用剪貼簿和儲存空間、無腳本閱讀、格線切換、各尺寸圖形及紀錄狀態。PNG 僅供預覽，手冊以實際排版、文字和 SVG 呈現。
