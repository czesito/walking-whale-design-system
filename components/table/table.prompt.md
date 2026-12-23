# 表格 Table

## 何時使用

- 需要比較的結構化資料。

## 何時不用

- 排版。版面請用 `ww-grid` 或 `ww-split`。

## Class 與屬性

| Class 或屬性 | 用途 |
|---|---|
| `ww-table-wrap` | 外層，窄螢幕可橫向捲動 |
| `ww-table` | 2px Abyss 頂線、細線分隔 |
| `ww-num` | 數字欄，靠右、等寬數字 |
| `caption` | 表格標題，等寬字 |

## 無障礙

- 欄標題用 `<th scope="col">`，列標題用 `<th scope="row">`。
- 每一張表都要有 `<caption>`。

## 平台資料清單

[DR-031](../../decisions/DR-031-reading-and-registers.md) 適用於可核對、可選取的工作清單。一般文章表格保留上方的標記。

- 以 `ww-register` 承載清單。英文合樣使用 `data-list="b2" data-filters="z2" data-inspect="o2" data-select="m2" data-batch="a2"`。
- B2 為可數容量加上刻度，保留實際數字。Z2 將篩選收在一起，明示符合數量與已套用條件。O2 以側頁或底頁開啟明細。M2 按 Select 才開啟多選。A2 確認前列出真正會改動的資料。
- 可直接試[英文課表](../../proposals/cis/ww-cis-edition-12.html#desk)。完整結構見 [calendar](../../proposals/cis/transfer-12/edition.mjs) 和 [desk.mjs](../../proposals/cis/reading-11/desk.mjs)。[desk.js](../../proposals/cis/reading-11/desk.js) 操作的是記憶體中的示例。應用程式負責記錄、權限、資料一致性與持久化。
