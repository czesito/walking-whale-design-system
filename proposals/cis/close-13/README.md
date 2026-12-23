# Walking Whale　CIS 結案盤點 13

[手機問卷，內含盤點](../ww-cis-review-13.zip) · [英文合樣與兩套黑白樣張](../ww-cis-edition-13.zip) · [逐項差異資料](evidence.json)

**建議先整理一份乾淨的候選，再決定合併。** 在第一題按「打開盤點報告」就能先讀完整結果。可按任務、路徑或處理方式找全部 44 項。問卷最多 11 題，允許略過、改答與只留備註。解壓後用瀏覽器打開 HTML，關閉前複製回覆。兩份 HTML 都可離線開啟。

這份目錄用於評估與重現，和其他提案一起保存在設計分支。本輪不執行合併。未來交付給使用者的檔案樹只呈現現行規格、使用方法、素材、範例、授權和驗證工具。

## 現在有什麼

比較範圍固定於 [main 7e31e31](https://github.com/czesito/walking-whale-design-system/tree/7e31e31839f31f13d1e1bfff9953ce26f4669d3b) 與[完成第 12 輪時的設計分支 fe79ccc](https://github.com/czesito/walking-whale-design-system/tree/fe79cccb997dcaed8fff1c85bc839e3eee86b1db)。這次盤點及修復不算進比較基準。差異為 48 個提交，設計分支落後 0 個。新增 1,074 檔、修改 108 檔、刪除 0 檔。

| 範圍 | main | 設計分支 | 處理建議 |
| --- | ---: | ---: | --- |
| Git 追蹤檔案 | 265 | 1,339 | 以乾淨檔案清單組候選。提案目錄佔 851 檔、409.8 MiB |
| 元件與版型 | 30 + 8 | 33 + 11 | 依工作找範例及來源。6 個新目錄、17 個異動、21 個相同 |
| 基礎設計變數 | 119 | 147 | 新增 27 項英文閱讀與 1 項插圖重點色。一般頁和簡報的字體範圍另定 |
| 繁中覆寫 | 20 | 20 | 先沿用既有規格。正式校樣範圍由問卷決定 |
| 色彩對比 | 71 / 71 | 71 / 71 | 保留已驗證組合。這項只量測列出的色彩配對 |
| 簡報版型 | 16 | 16 | 保留 3:2 格式和引擎。封面、尾頁有改動，14 個其餘版型目錄相同 |
| ww.css 原始檔 | 73,974 B | 494,966 B | 分離日常樣式、實例、工作稿和問卷。先確認哪幾段被使用 |

### 44 項交付建議

這些是逐項檢視後的建議，不用 Git 是否改過檔案來判斷完成度。各項依據和建議入口見 [inventory.mjs](inventory.mjs)，問卷可查同一份資料。

- **13 項可沿用**。保留可用的預設和示例，驗證查得到、能引用。
- **15 項按情境選用**。說清楚一般控制、內容、既有產品相容與正式品牌輸出的分界。
- **10 項要補獨立實例**。`toc`、`pull-quote`、`tldr`、`figure`、`article-list`、`filter`、`loading`、`empty`、`error`、`table`。可按工作合併成數份實例，涵蓋隨讀與索引、圖解、操作與交接。
- **6 項等官網階段整合**。`hero`、`waterline`、`services`、`contact`、`case-list`、`team`。先保留 CIS 定義的共用規則和圖版素材。

商務文件屬於跨元件的應用。這次先確認可編輯的粒度與簡報的範圍。舊橫式識別、舊檔網址、既有 class、離線包、Pages 說明站與其他匯出入口，也需要核對使用者。外部實際有沒有人依賴這些路徑，僅從這個 repo 無法判定。

## 怎麼試

[應用規格](../../../foundations/applications.md)列出章節導覽、續讀、轉介、平台狀態和商務文件的現行做法。

1. [章節導覽](../../../components/chapter-nav/chapter-nav.html)在窄欄直接開素頁，不需設定試稿參數。可在問卷的「已確定，可以接著用」展開實例。桌機依空間顯示整列章名。
2. 打開英文合樣的 **Index**。試搜尋 `table`，進入案例，再用 **Pass this on** 檢查帶走的問題。標籤按需打開。最近一篇的閱讀位置僅留在目前頁面。
3. **Desk** 示範明細、篩選、選取與確認。**Try a shift change** 內的 **No results** 和 **Interrupted** 可依情境切換做法。所有操作都用示意資料。
4. **Guide** 依任務呈現 44 項。範例先行，路徑在程式碼前。舊稿存檔可從[比較版](../transfer-12/README.md)按需查閱。
5. **Papers** 可讀 8 張文件。在 **Proposal** 切換實物或數字封面。兩份 PDF 只有第 3 頁不同。報價與簽署均為排版示例。

### 簡報的實測

同一份 20 頁英文簡報，同樣的 1500 × 1000 舞台。僅在記憶體內切換字型。原稿與只換正文都通過。換標題後，第 11 頁的標題從一行變兩行，Chrome 和 WebKit 的內容區分別超出 18 px 與 17 px。保留新字體、縮短標題後兩者都通過。[量測資料](fit.json)與問卷裡的截圖可交叉比對。沒有改寫簡報的文案。

| [原稿](slide-base.png) | [換字](slide-both.png) | [修短](slide-fit.png) |
| --- | --- | --- |
| ![原字體與標題](slide-base.png) | ![引擎標出超出界線](slide-both.png) | ![修短標題後能排入](slide-fit.png) |

## 把校樣移出去會怎樣

以下都是隔離副本的試驗。實際的設計分支保留原稿。

1. 單獨移出 `proposals/` 後，`npm run check` 和 `npm run site` 都通過。多個完整範例也跟著移出。
2. 再移出 `decisions/`、`specs/` 和 `CHANGELOG.md`，檢查和文件站建置分別找不到變更紀錄和決策目錄。此時剩下 454 檔、18.05 MiB。這是試拆規模。
3. 在另一份副本修掉兩組建置依賴後，build、check、site 都通過。原本留下的 27 份檔案有 144 處相對連結指向被移出的 92 個目標。掃描 Markdown、HTML、CSS 的相對路徑，略過需先轉換路徑的頁面來源。沒有把外部網址、錨點及動態組合的路徑計入。
4. `npm pack --dry-run` 有 350 個檔案。沒有完整的內容指引、母檔、建置工具、`SKILL.md` 和 `foundations/`，不能當成 Codex 的完整來源包。

README 原本引用的 `v0.2.0` 在盤點時沒有同名遠端標籤或分支，安裝說明改為使用已驗證的完整提交碼。

本輪已處理素頁預設、應用規格和相關元件指引、英文閱讀包過期、公開說明頁缺圖庫及匯出工具遇到新增元件中止的問題。此處的站點是設計系統文件站。公司官網、使用中的技能副本與外部發布都沒有變更。

## 合併候選的驗收條件

- 由現況整理一份乾淨的來源樹，歸檔分支保留研究檔。直接壓成一筆提交仍會帶入當下的檔案內容。候選須先與屆時最新的 main 再核對。
- Codex 從任務找得到使用路徑、核准範例與限制。舊參考頁、選項代碼、歷程、重複包、舊指令與對外過時連結不進日常入口。
- 單獨拿候選內容即可重建，輸出不需從研究檔取值。連結、檔案、授權、使用端相容性、行動版、鍵盤、減少動態、A4 分頁及簡報尺寸都有測試。
- 能直接用這份內容組出一篇案例、一個會中斷的多筆清單與一份黑白報價。把實際檔案樹和仍有風險的地方交給品牌負責人決定，不以技術檢查代替核准。

## 工作順序

1. 先完成 CIS 與設計系統。先談繁中範圍，等共用缺口釐清後再從真實版面挑字與混排。
2. 接下來才完整閱讀官網既有前端，完善官網設計稿。
3. 設計確認後再修改官網前端。
4. 最後再實作 AI 客服等新功能。

## 重現與驗證

在 repo 根目錄執行。盤點需有兩個指定提交、Git、Node、npm 與支援 tar 安全解壓的 Python。瀏覽器及紙本測試另用 Playwright、Chrome、WebKit 與 PyMuPDF。命令中的外部輸出目錄應為新目錄。檔案可直接開啟。

```sh
npm run check
npm run site
python tools/reading/package.py --check
python proposals/cis/close-13/audit.py ../ww-13-audit
python proposals/cis/close-13/outputs.py ../ww-13-export
node proposals/cis/close-13/test-model.mjs
node proposals/cis/close-13/review.mjs --check
node proposals/cis/close-13/proof.mjs --check
python proposals/cis/close-13/deck.py ../ww-13-fit
python proposals/cis/close-13/test.py --images ../ww-13-fit
python proposals/cis/close-13/package.py
```

`audit.py` 產生 `evidence.json` 和隔離測試副本。`deck.py` 產生 `fit.json` 和三張簡報截圖。要重建 HTML，移除兩支組裝程式的 `--check`。重新產出下載包時，測試完成後執行 `python proposals/cis/close-13/package.py --proofs ../ww-13-fit`。
