# DR-020 對外一律用英文名 Walking Whale

- 狀態：已採納
- 日期：2026-12-12
- 決策者：Czesio
- 修訂：[DR-012](DR-012-domain-and-naming.md) 第 2、3 點；[DR-010](DR-010-wordmark-vector.md) 的中文橫式版本；[DR-002](DR-002-brand-lines.md) 定位句的中文版

## 背景

DR-012 規定中文對外內容用「走路鯨魚」，logo 也依頁面語言切換中英橫式 wordmark。實際做頁面時，中英名稱並存讓同一份輸出出現兩個名字，品牌辨識分散；英文正式名稱在 repo 裡寫成 Walking Whale Co., Ltd.，和 Czesio 平常使用的 Walking Whale Ltd. 不一致。

## 決策

1. **對外內容一律用 Walking Whale**，中文內容也一樣。中文內容裡依中英混排規則加半形空格，例如「Walking Whale 是慎選合作對象的系統夥伴」。
2. **英文正式名稱是 Walking Whale Ltd.**，用在需要公司型態的地方：頁尾版權列、英文合約與發票、公司欄。不再寫 Walking Whale Co., Ltd.。
3. **頁尾版權列**不分語言寫「© 年份 Walking Whale Ltd.」。
4. **中文名只用在法律文件**：「走路鯨魚數位體驗有限公司」用在中文合約、發票、報價單，依登記資料書寫。「走路鯨魚」不用在對外內容。
5. **Logo 一律用英文橫式 wordmark**，不分頁面語言；簡報封面、頁角也一樣。中文橫式 wordmark **停用**，`assets/` 裡的檔案保留作為紀錄，不用在新的輸出。
6. 定位句的中文版跟著改為「Walking Whale 是慎選合作對象的系統夥伴」，其餘四句品牌語句不變。
7. 文案 lint 的用字表加上「走路鯨魚 → Walking Whale」，對外內容出現中文名會被標出。
8. 中文標題的 20 字上限改成和簡報文字預算相同的計算方式：一個英文單字或數字算一個字。否則「Walking Whale」會被算成 12 個字，定位句當標題時（24 字）無法通過。

## 理由

- 一個名字比兩個名字容易被記住，也避免同一份文件裡中英名稱交錯。
- 英文名在台灣的客戶與合作對象之間本來就通行；法律文件依登記資料書寫，兩者各有用途，不需要在對外內容裡並列。
- 只用一個 wordmark 也讓 topbar 與頁尾的尺寸、對齊在中英頁面上完全一致。

## 影響

- `content/brand.md` 的命名表與規則、`content/voice.md`、`SKILL.md`、`foundations/logo.md`、logo、topbar、drawer、footer、contact、hero 的範例改寫；官網（`site/`）的 logo 與版權列改為英文。
- `dist/deck-zh.html` 的封面、結尾與頁角改用英文橫式 wordmark。
- 英文 wordmark 比中文寬（最小尺寸時 236px，中文是 155px）。480px 以下 topbar 的語言切換改放在 drawer，避免 logo 被擠到最小尺寸以下（見 DR-023）。
- 驗證器的中文標題長度改為以單字計算英文。
- `TRADEMARKS.md` 仍列出兩個名稱，因為兩者都受保護；英文公司名改為 Walking Whale Ltd.。
- 決策紀錄與規格保留當時的寫法，不回頭修改。

## 不採用的選項

- **維持中英並用**：同一個頁面出現兩個名字，辨識分散。
- **刪除中文 wordmark 檔案**：已經對外使用過，留著作為紀錄比較安全，刪除也不會減少維護成本。
- **英文正式名稱用 Walking Whale Co., Ltd.**：Czesio 確認以 Walking Whale Ltd. 為準。
