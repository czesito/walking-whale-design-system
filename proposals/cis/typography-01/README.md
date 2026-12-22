# Walking Whale　英文排印校樣 01

[單檔 HTML](../ww-en-typography-01.html)　[手機下載 ZIP](../ww-en-typography-01.zip)　[窄版樣張](mobile.png)　[寬版樣張](preview.png)

用瀏覽器開啟解壓縮後的 HTML。先按「合看」讀一遍英文短文，再回各題試排。選「原位比較」可在同一位置切換樣字。分組目錄能一次採用該組未答題目的建議，也能復原上次整組套用。完成後按「回覆」與「複製回覆」。只有明確按下暫存才會寫入本機。

## 建議稿

[英文主標誌](../../../assets/wordmark/walking-whale-wordmark-stacked.svg) 使用定稿 B5 × G3 的完整輪廓，尺寸依校樣而定，四周留半個骨架高。[基礎識別的九項選擇](../foundation-02/choices.json) 保持原樣。這份提案只比較螢幕上的英文排印。以下尺寸用來試讀，正式系統仍沿用現有規格。

| 用途 | 字體 | 窄版 px | 寬版 px | 行高 | 字距 em |
| --- | --- | ---: | ---: | ---: | ---: |
| 扉頁 | Marcellus 400 | 42 | 64 | 1.10 | −0.01 |
| 篇名 | Marcellus 400 | 34 | 48 | 1.18 | 0 |
| 章名 | Marcellus 400 | 26 | 34 | 1.18 | 0 |
| 小節 | Marcellus 400 | 21 | 25 | 1.18 | 0 |
| 導言 | Libre Baskerville 400 | 19 | 19 | 1.46 | 0 |
| 正文 | Libre Baskerville 400 | 17 | 17 | 1.62 | 0 |
| 引句 | Libre Baskerville 400 | 22 | 25 | 1.36 | 0 |
| 題前編號與分類 | IBM Plex Mono 400 | 13 | 13 | 1.40 | +0.06 / +0.14 |
| 圖說 | Inter 400 | 14 | 14 | 1.48 | 0 |
| 圖號與日期 | IBM Plex Mono 400 | 13 | 13 | 1.40 | 0 |

在品牌主張裡，優先把 people 留在第一個意群。標題若能一行排完就保留整行。在連續閱讀時，19 px 導言和 17 px 正文的實際行高相差 0.2 px。長文欄寬建議 52 ch，按這份 Libre Baskerville 字型的數字 0 換算約為 631 px。正文段距為 1 em，段首小標用 600，強調詞用真正的斜體。〈A note in the margin〉為虛構校樣。

## 題目與連動

題號固定。六組分別處理標題層級（01–04）、標題細節（05–07）、長文閱讀（08–12）、段落層級（13–17）、題記與引句（18–21）、圖說與編號（22–25）。每題調整的排印項目與理由列在 [questions.js](questions.js)，數值與組合見 [scale.js](scale.js)。

| 上游選擇 | 對後續的影響 |
| --- | --- |
| 02 扉頁沿用篇名 | 略過 03、04，繼承 05、06 |
| 13 沿用正文 | 略過 14。若選大導言，14 的建議改成較緊，讓實際行高接近正文 |
| 18 省去題前行 | 略過 19。只有編號時，隱藏分類專用字距 |
| 20 引句放在段落裡 | 略過 21 |
| 22 圖說用 13 px | 24 隱藏小一級，讓編號維持至少 13 px |

未答、另有想法、尚未決定和純文字回覆各自保留。合看時暫用的建議不計入已答。收起的題目保留在目前頁面的草稿裡，匯出與本機暫存只收有效回答。舊選項若不適用，對應備註需手動確認。進度採各題對數權重加總，旁列實際題數。

## 重建與檢查

從儲存庫根目錄執行。一般建置使用 Node.js 和已提交的字型度量。桌面與手機檢查另用 Python Playwright、Chrome 與 WebKit。

```sh
node proposals/cis/typography-01/build.mjs
node proposals/cis/typography-01/build.mjs --check
node scripts/validate-output.mjs proposals/cis/ww-en-typography-01.html
node scripts/copy-lint.mjs proposals/cis/ww-en-typography-01.html
node proposals/cis/typography-01/test.mjs
python proposals/cis/typography-01/test.py
python proposals/cis/typography-01/preview.py
python proposals/cis/typography-01/package.py
```

沿用 [foundation-01 的字型](../foundation-01/fonts/) 與 [digital-01 的字型](../digital-01/fonts/)。HTML 包含字型、授權文字與備用向量外框。只有來源字型或樣字字元集改變時才需要用 fontTools、Brotli 與 uharfbuzz 執行 `fontdata.py`，然後重新建置。無指令碼的檔案預覽器可閱讀靜態校樣，互動填答需要能執行 JavaScript 的瀏覽器。
