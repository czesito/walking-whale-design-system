# 一件工作，四個入口

[在瀏覽器開啟英文範例](index.html)。保留原始碼包的目錄結構，直接用瀏覽器開啟檔案即可。介面內的操作和資料都供示意，關閉後不會送出預約或訊息。

- [文章索引](index.html#index)　從九篇內容裡找一件日常工作，打開一篇文章。可試標籤、搜尋、續讀、摘要與轉介。
- [案例](index.html#case)　讀到最後一個名額時，從數字旁進入工作清單，再回到原文。[長文](index.html#essay)另有隨讀索引、年層和可收合補註。
- [工作清單](index.html#desk)　開啟 Filters，縮小範圍。先按 Select，核對名單後再操作。到[交接](index.html#shift)體驗延遲、中斷、資料改變和逐筆復原。沒有結果與未收到回覆各保留兩種情境。
- [元件手冊](index.html#manual)　從任務或名稱找元件。先看靜態預覽，再開啟對應的中英文範例和組裝規範。需要引用時可複製來源路徑。
- [紙本](index.html#papers)　兩種提案封面共用其餘七頁。用 A4、實際大小預覽。這些範例展示編排與閱讀順序，金額、條款與簽名欄只供示意。

## 原始檔

`index.html` 保留文章、圖版、清單與文件的標記。`guide.js` 是取用元件的索引和短範例。`work.js` 在瀏覽器中模擬工作流程。共用元件以 `components/`、`patterns/` 及同名 `.prompt.md` 為準。資料存取、核准、送出與權限由應用端處理。

實作可先查[應用規格](../../foundations/applications.md)。在根目錄執行 `npm run check`。完整互動測試使用 `python examples/work/test.py`，需安裝 Python Playwright、Chrome 和 WebKit。
