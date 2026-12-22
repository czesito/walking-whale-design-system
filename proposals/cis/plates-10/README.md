# Walking Whale　圖版、故事與校樣 10

[三份離線 HTML](../ww-cis-plates-10.zip) · [設計合樣](plates.png) · [44 秒操作預覽](tour.mp4) · [英文控制項規範](../../../decisions/DR-029-controls.md)

## 從胸鰭旁的一道白縫開始

同一條鯨魚，在印刷師眼裡可能有一道不該出現的白縫。要讓別人也看懂他在意的幾毫米，可以把兩層油墨分開、讓人親手套準，再去看線條的交界。這是 **Two inks, one whale** 的起點。虛構的印刷工坊把三個問題放進同一件工作裡。

1. 互動能不能幫人看懂一個專業判斷？
2. 讓訪客找到下一個故事，和讓熟悉工作的人回頭核對另一個觀點，適合用同一種入口嗎？
3. 保存嘗試失敗，下一班的人還能放心接手嗎？

<img src="plates.png" alt="雙色藍鯨的分層圖、套準和放大鏡，首頁水紋與文章索引，以及紙樣、份數和儲存結果" width="950">

## 先開哪一份

解壓縮後，在能執行 JavaScript 的瀏覽器開啟任一份 HTML。字型、插圖、樣式與程式都在檔案裡。無須安裝、連線或啟動服務。若裝置只提供檔案預覽，請改用瀏覽器或先看影片。

| 檔案 | 試用方式 |
| --- | --- |
| [Walking-Whale-10-Review.html](../ww-cis-review-10.html) | 中文問卷。「整套試用」可直接切換圖版、首頁初談、工坊故事、工具和聊天。第一題可以只挑想細看的組別。 |
| [Walking-Whale-10-Print-Room.html](../ww-cis-room-10.html) | 虛構的英文工坊文章。讀到 Printer，按 Try the adjustment。對好十字後按 Open the fin proof，直接調整這張校樣。 |
| [Walking-Whale-10-Homepage.html](../ww-cis-home-10.html) | 英文首頁。保留原有水面、潮線導覽、插圖配色和對話節奏。試用 S2，看看三個初談入口如何從服務接到案例。 |

## 互動圖版

第 10 輪建議從 **D1 拆開兩版、L1 短引線、G1 圖下索引** 開始。合樣圖另外示範寬圖的 L0，方便比對圖外文字和圖內編號。三種操作都可以從圖下的按鈕、滑桿和圖例進入。選第一個動作，仍可保留另外兩個。

| 操作 | 想讓讀者找到的細節 | 試法 |
| --- | --- | --- |
| D1 Layers | 深藍版裡為銅橘胸鰭留下的空位 | 左右拖動，或按 Join layers 和 Separate。 |
| D2 Register | 印在不同位置的兩個十字 | 把偏移調到零，或按 Align inks。刻度只表示示意圖裡的位移。 |
| D3 Loupe | 白邊、刻線和套準十字 | 拖動鏡面，按方向鍵，或在 Eye、Fin、Corner 之間切換。Shift 配方向鍵可加大步幅。 |

- L0 保留外側托線與名稱。當圖寬小於 640 px 時，回到編號與圖下清單。L1 讓號碼避開落點。L2 只牽出正在讀的位置。放大時把編號移開，留出鏡心。
- G1 把三個短名稱放在說明之前。G2 一次列出完整圖例。G3 先讀註解，再從下方選細節。獨立工坊在列印時展開完整圖說和三段人物觀點。
- 線條、圖版和引線都依同一份幾何資料更新。手指直滑時保留頁面捲動。減少動態時直接到位。未啟用腳本仍可閱讀圖說、三段意見與問卷題目。

## 同一組入口，兩種讀法

首頁初談用 **S2 水紋** 邀人多看一個行業。工坊用 **S1 書側索引** 讓名字與一句話先出現。兩題都能比較 S0 原圖籤和 S3 折頁。入口有可讀的名稱。圖籤可以用方向鍵、Home 和 End。折頁可在原處展開或合起。

## 試一次失敗

在工具裡尋找 fin 或 03。試一個找不到的名稱，再按 Show all。建議 R1 圖錄、P1 紙樣、Q2 加減並保留鍵入、A1 結果留在動作下方。每張印樣有各自的草稿。

輸入 51 會看到就地修正。選一個 1 到 50 之間的整數，勾選 Simulate one failed save，按 Save proof。保留草稿後可以 Try again，成功後可用 Undo 回復前次保存。這些都是本頁的示意資料，重新整理即還原。沒有連接實際工單、對話服務或印刷設備。

## 這次已採用與仍在比較的項目

[DR-029](../../../decisions/DR-029-controls.md) 整理第 09 輪採用的 N0 分筆、C1 落款、L0 底線、F2 嵌題、V1 就地改正與 M2 慢收。依「都用分筆」的補註，封面和小窗都試同一支向右箭頭。英文控制項範例見[按鈕與連結](../../../components/button/button.html)和[表單](../../../components/form/form.html)。圖版、故事和其他欄位仍是這一輪的提案。代號請連同題名使用。

問卷依回答顯示 2 到 13 題。切換試用款式不會代答，需按「選」或勾選下方選項。未答的比較保留「暫用」。改答時，無關的題目、失效選項及相關備註都會退出回覆。恢復舊選項後可以重新確認備註。試打的文字、工坊紙樣、份數與聊天記錄不會進入回貼內容。

按「回覆」檢查文字，可點題名修改，再按「複製」。若裝置不允許存取剪貼簿，可用「手動全選」。離開或重新整理前請先複製。

## 組裝與驗證

在儲存庫根目錄執行。網頁使用 Node.js 20 以上。瀏覽器測試與打包用 Python、Playwright、Chrome、WebKit。錄影另用 FFmpeg。

```sh
npm run build
node proposals/cis/plates-10/build.mjs
node proposals/cis/plates-10/test.mjs
python proposals/cis/plates-10/test.py
python proposals/cis/plates-10/package.py --overview
python proposals/cis/plates-10/film.py
npm run check
node proposals/cis/plates-10/build.mjs --check
python proposals/cis/plates-10/package.py --check
```

- `test.mjs` 驗證幾何、進度與有效答案。可傳入一份問卷計算程式的檔案路徑，比對內嵌版本。
- `test.py` 可用 `--site`、`--review` 和 `--room` 指定解壓後的檔案。`--quick` 可做下載複驗。觸控測試另用 Chromium 的觸控事件模擬，覆蓋從 SVG 子圖形起拖的情況。
- `film.py` 直接操作離線文件，以固定時間軸錄製觸點。影片裡的手勢提示只出現在錄影中。靜態合樣也取用相同的圖稿、元件與狀態。

試稿供 Walking Whale 內部評估。首頁案例的操作局部仍用示意資料，正式使用前需逐案核對。
