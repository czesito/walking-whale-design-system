# Walking Whale　案例、長文與清單 11

[三份離線 HTML](../ww-cis-reading-11.zip) · [看設計合樣](reading.png) · [50 秒手機操作](tour.mp4) · [第 10 輪採用規範](../../../decisions/DR-030-plates-stories-and-fields.md)

五點的課還能多收一個人嗎？接起電話的人要在幾秒內回答。用同一件事試三種讀法，看看一位新夥伴能否讀懂我們做的判斷、帶給同事討論，然後自己上手操作。

## 從這裡開始

下載 ZIP、解壓縮，以瀏覽器開啟 `Walking-Whale-11-Review.html`。三份檔案都可以獨立使用，字體、圖版和互動程式都已內嵌。

| 檔案 | 可以試什麼 |
| --- | --- |
| [Review](../ww-cis-review-11.html) | 中文問卷，內含英文案例、長文和課表。第一題按「完整試讀」可直接試用整套建議，最後能用自己選的版本再試一次。 |
| [Fieldbook](../ww-cis-fieldbook-11.html) | 同一套英文內容，拿掉問卷說明，適合直接交給讀者試。 |
| [Homepage](../ww-cis-home-11.html) | 檢查第 10 輪的服務剖面與初談索引。保留水面、下潛、潮線選單與聊天試作。 |

### 一個空位，三個任務

1. **讀案例**。在 *One place left* 找 17:00 和 18:00 的比較。五點這堂課有 24 個位置，21 個已訂，2 個暫留，還剩 1 個。試著說給沒讀過的人聽，為什麼光看已訂人數會答錯。
2. **試課表**。按 **Open the 17:00 class**，依序試 **Hold one place**、**Undo hold** 和 **Return to the case**。觀察名額能否跟著改變，回去後能否接著讀。在 **Class desk** 可以另試找課、排序、篩選、改數量、勾選多筆、逐筆核對及復原。打開 **How do we count a place?** 可以把人數和水道拆開看。
3. **讀長文**。從 **Essay** 進入 *Before we say yes*。這篇談兩班人交接時，下一位需要拿到哪些資訊。挑一節跳過去，展開補註，試試看文末的摘錄夠不夠轉給同事。

沿用 Walking Whale 英文官網介紹的 Otter Swim Club 合作範圍，包含會員、課程預約與場館整合。來電、對話、18 堂課、時段、人數、暫留規則與介面皆為這次設計的示例。長文中的跨行業情境同樣為示例。文稿沒有引用客戶訪談逐字稿。所有操作只作用於目前開啟的頁面，重整即可回到原始資料。

## 這輪想聽的判斷

| 範圍 | 建議先試 | 想確認的事 |
| --- | --- | --- |
| 案例 | C1 問題先行、K1 三個重點、J1 數字旁試用 | 短時間內能否看懂夥伴遇到什麼事，以及我們選擇怎麼處理。 |
| 長文 | T1 隨讀索引、H1 年層、V1 靠線、E1 原處展開、F1 帶走摘要 | 讀者中途查資料、換章或轉給同事後，還能不能找到脈絡。 |
| 清單 | B1 緊湊並讀、Z1 常用條件在外、O1 原列展開、M1 直接勾、A2 先讀清單 | 同時保留看數字的速度和改資料前的核對機會。 |

批次操作以當下的篩選結果為限。被篩掉的勾選會解除並顯示提示。按 **Review selection** 先讀時段與課名，確認才標記已核對。這裡的「已核對」只記錄閱讀狀態，不會替任何人預約。每次可復原最近一批。

問卷依回答顯示 2 至 17 題，含 13 組、34 款實際比較。可選部分組別、全部比較，或直接採用建議。切換試用款式只改畫面。按「選」或勾選選項才會記錄，未決的地方仍標明暫用。選擇單筆操作會略過批次確認。切換分支後，已無關的答案和備註會退出回覆。

按「回覆」檢查內容，點題名可以回頭改。按「複製回覆」貼回對話，若裝置限制剪貼簿可用「手動全選」。**請在關閉或重新整理前複製**。搜尋、課表操作、試讀位置都不會進入回覆。

## 上一輪確定了什麼

[DR-030](../../../decisions/DR-030-plates-stories-and-fields.md) 記錄第 10 輪採用的圖版、故事與欄位。上表的 13 項仍是第 11 輪建議。代號只在該輪和該題有效。

- **What we build** 採 D1 拆開兩版、L1 短引線與 G3 書旁小註。點編號換層，橫拖圖面、操作滑桿或按鍵可以看合起與分開的狀態。直滑仍可捲頁。
- **Before we build** 採 S1 書側索引。初次進入畫面每九秒換一則，這個時間是試排值。第一次點按、以鍵盤移入或從服務跳入指定故事即停止。回來時保留剛才那則，按 **Play stories** 可再啟動。偏好減少動態時由讀者自行切換。文章索引也由讀者掌控。
- [圖版](../../../components/figure/figure.html)、[S1 與 S3](../../../components/story-switch/story-switch.html)、[R1 與 R2](../../../components/article-list/article-list.html)、[選項與數量](../../../components/form/form.html) 有可取用的 HTML 範例。

## 組裝與檢查

在儲存庫根目錄執行。組頁使用 Node.js 20 以上。離線瀏覽器檢查和合樣圖使用 Python、Playwright、Chrome 及 WebKit。影片另需 FFmpeg。

```sh
npm run build
node proposals/cis/reading-11/build.mjs
node proposals/cis/reading-11/test.mjs
python proposals/cis/reading-11/test.py
python proposals/cis/reading-11/package.py --overview
python proposals/cis/reading-11/film.py
npm run check
node proposals/cis/reading-11/build.mjs --check
python proposals/cis/reading-11/package.py --check
```

- `test.mjs` 驗證分支、進度與資料相符。可傳入問卷計算程式路徑核對內嵌版本。
- `test.py` 支援 `--site`、`--book`、`--review` 指向已解壓的三份文件，`--quick` 用於交付複驗。瀏覽器測試包含離線、受限剪貼簿、重整、減少動態、觸控模擬及多種頁寬。
- `package.py` 逐一核對三份單檔與 ZIP 內的位元組。合樣圖使用同一套元件與示例資料。`film.py` 操作文件錄製直式影片，觸點提示只出現在影片。
