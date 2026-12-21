# Walking Whale　基礎識別校樣 02

[手機用單檔 ZIP](../ww-cis-foundations-02.zip) 解壓後，直接在瀏覽器開啟 [HTML](../ww-cis-foundations-02.html)。按「放大字形」可以看兩個版本的 W、A、E，按「合看」可在相同位置切換字標與底色。只勾選答案或填寫備註才會進入回覆。頁面不儲存或傳送答案，關閉前請先複製。

## 這次要決定的事

前一輪選用 Marcellus 排標題。這次只看它與[定稿標誌](../../../foundations/logo.md)放在一起是否協調。

- **A 是正式稿。** 直接嵌入原始向量外框，保留兩個 W 的交叉和字腳的粗細變化。
- **B 是對照稿。** 鯨骨與 A 相同。以 Marcellus 正體對齊原 H 的字高與基線，再逐對調整字距，使整行墨跡同寬。試樣僅供評估，沒有獨立的標誌檔案。
- **目前建議保留 A。** 粗細分明的字腳與鯨骨彼此呼應。兩個 W 的重複讓署名容易辨認，標題保有開闊的刻字感。定稿與使用方式仍依 [DR-020](../../../decisions/DR-020-primary-logo.md) 執行。

| 同一句標題 | A 與內文合看 |
| --- | --- |
| ![原字標與試排比較](pair.png) | ![定稿標誌與選定的英文排印](together.png) |

## 沿用的條件

[第一輪選擇](choices.json)沿用[校樣 01](../foundation-01/README.md) 的選項代號，建置時檢查九項能否同時生效。這些設定只用在校樣內。

- 四周各留半個骨架高。標誌寬 160 px 時，每邊 22 px。寬 220 px 時，每邊 30 px。
- 珍珠白底，深藍文字及引線，潮藍次要字和標題中的一個重點詞，骨色只作裝飾線。綠色限有文字說明的狀態。
- 標題用 Marcellus 正體 400。內文用 Libre Baskerville 400，行高 1.62 倍。編號、日期用 IBM Plex Mono，圖說用 Inter。各層文字齊左。
- 17 px 是本次內文試排字級。反白及單黑僅測試單色層次。紙本尺寸與油墨效果仍須實印。

## 問卷與驗證

`direction` 選擇保留 A 時，略過 `focus`。偏好 B 時只追問字標細節，偏好保留字標調整排印時只追問標題。未答與未決不會代選。隱藏答案不列入回覆，失效選項的備註待重新確認。頁首進度使用與第一輪相同的 external-questionnaire 計算程式。

`outlines.py` 以 fontTools、Brotli、uharfbuzz 讀取校樣 01 與既有字庫的本地檔案。HTML 僅內嵌本次樣字的輪廓。若未改樣字，可直接從 `outlines.json` 建置。離線測試使用 Python Playwright。

```sh
python proposals/cis/foundation-02/outlines.py
node proposals/cis/foundation-02/build.mjs
node proposals/cis/foundation-02/build.mjs --check
node scripts/validate-output.mjs proposals/cis/ww-cis-foundations-02.html
node scripts/copy-lint.mjs proposals/cis/ww-cis-foundations-02.html
python proposals/cis/foundation-02/test.py --channel chrome --widths 320 390 768 1280
python proposals/cis/foundation-02/test.py --webkit --widths 393 1280
python proposals/cis/foundation-02/package.py
```

參考 Stanford 的[標誌字樣](https://identity.stanford.edu/visual-identity/stanford-logos/wordmarks/)與[排印用字](https://identity.stanford.edu/design-elements/typography/)分工，以及 [Marcellus 的字體設計說明](https://github.com/google/fonts/blob/main/ofl/marcellussc/DESCRIPTION.en_us.html)。標誌使用比例和 B 的試樣間距都取自 Walking Whale 自己的圖稿。
