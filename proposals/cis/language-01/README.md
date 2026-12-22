# Walking Whale　共用視覺語言 01

**已收到回饋。** [DR-024](../../../decisions/DR-024-visual-language.md) 採用 P2 留隙、依內容取景、M2 接面、U2 分筆。四個操作均能辨認。延伸圖稿與品牌小圖示見[下一輪](../icons-01/README.md)。

以下保留當時的提案和比較選項。這一輪沿用 [B5 × G3](../../../decisions/DR-021-b5-g3.md)、[英文排印](../../../decisions/DR-022-english-reading.md)與[圖文格線](../../../decisions/DR-023-composition.md)。原繪的共用路徑移至 [tools/graphics/reference](../../../tools/graphics/reference)，校樣輸出維持原樣。

[下載離線提案與問卷](../ww-cis-language-01.zip)　·　[手機預覽](mobile.png)　·　[九張圖版](directions.png)　·　[回看第一輪](../structure-01/README.md)

<img src="proposal.png" alt="相機、鋼筆與剖梨共用一條水線，下方展示分類和操作圖示">

## 建議如何分工

以三種不同結構的物件來看「接合」這件事。鏡頭與機身靠套環接合，筆尖與筆握在套筒相接，梨的果皮沿著果肉生長。相同的取景方式能否讓它們看起來屬於同一個品牌，是這一輪要決定的事。

| 層次 | 設計建議 | 也可以比較 |
|---|---|---|
| P　圖版 | P2 留隙。用紙白分開接合的兩個面，在轉折處保留少量排線 | P1 細刻與 P3 墨面 |
| F　開篇取景 | F2 水線。水平線上保留材質，線下用少量輪廓續完物件 | F1 全貌與 F3 局部，或依內容決定 |
| M　分類 | M2 接面。在筆尖、鏡圈、果皮留一個識別點 | M1 輪廓、M3 剪影或純文字 |
| U　操作 | U1 連線。常用動作保留清楚的筆畫和動詞 | U2 分筆、U3 實心或純文字 |

水線的定位是章節開場的取景實驗。工程圖、精確數量和實際物件尺寸仍須忠於原稿。分類圖形用於物件和文字之間。小尺寸品牌圖示維持另案規劃。

## 回饋的路徑

解壓縮後，用瀏覽器開啟唯一的 HTML。可直接看建議組合或選擇要比較的範圍。最短 2 題，最多 9 題。合看、切換圖稿與範例操作都不會寫入回答。無須登入或連線，答案只留在目前開啟的頁面。請於關閉前複製預覽文字。

| 固定題號 | 影響的決定 | 顯示與過濾方式 |
|---|---|---|
| `route` | 是否採用整組提案、局部比較或整體重想 | 所有路徑的第一題。整組採用和整體重想會略過各組比較 |
| `plate` | 主圖的繪製方式 | 依 `route` 顯示 |
| `frame` | 要不要固定一種取景 | 依 `route` 顯示，沿用 `plate` 有效選擇，未定時明示試排 |
| `category` | 類別是用圖還是用字，以及共用的形式 | 依 `route` 顯示 |
| `tool` | 操作圖示的筆畫選擇 | 依 `route` 顯示，提供可還原的範例 |
| `clarity` | 需優先修正的操作 | 只有比較操作時出現。選擇只用文字會略過 |
| `direction` | 另找方向時要保留或捨棄哪些特徵 | 整體重想時可看全部。其餘依前四組排除已解決或無關的選項。未回答的比較保留可能的追問 |
| `prior` | 先前交付項目是否值得再看 | 所有路徑都能檢視實際標誌、排印、格線、第一輪圖版與紀錄卡 |
| `issues` | 先前稿件的具體修改位置 | 依 `prior` 勾選範圍過濾。沒有意見、未細看、未定或只選其他時略過 |

舊選項失效時，仍有關的勾選會留下，舊備註會暫停列入回覆。只寫備註可以回貼，勾選題仍標為未答。網址、範例的搜尋內容、試按紀錄和隱藏答案都不會輸出。

## 製作與檢查

從設計系統根目錄執行。前兩個命令只需 Node.js 20 或更新版。打包用 Python 3，產生預覽與瀏覽器測試使用 Python Playwright、Chrome 和 Playwright WebKit。

```sh
node proposals/cis/language-01/build.mjs
node proposals/cis/language-01/test.mjs
python proposals/cis/language-01/package.py --preview
python proposals/cis/language-01/package.py --check
python proposals/cis/language-01/test.py
```

`board.mjs` 用相同的排版和向量路徑產生兩張英文對照表。`export.mjs` 可將 63 個原寸小圖形輸出到指定的試作目錄，再用前一輪的邊界工具量測。實際辨識仍需由閱讀和操作回饋判斷。

```sh
node proposals/cis/language-01/export.mjs studies
python proposals/cis/structure-01/check_symbols.py studies/symbols
python proposals/cis/structure-01/check_symbols.py studies/symbols --engine webkit
```

本目錄重用設計系統內的問卷計算程式與第一輪圖版。主標誌、字型與程式碼的使用範圍見 [TRADEMARKS.md](../../../TRADEMARKS.md) 和 [LICENSE](../../../LICENSE)。
