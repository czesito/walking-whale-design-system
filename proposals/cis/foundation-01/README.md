# Walking Whale · 基礎識別校樣 01

這是定稿之後的第一次基礎識別校樣。維持既有標誌外框與主色，以相同的樣字比較不同的排印選擇。每一個建議都可以更換，未答的題目不會自動採用建議值。

下載[單檔問卷](../ww-cis-foundations-01.zip)，解壓後以瀏覽器開啟 [HTML](../ww-cis-foundations-01.html)。不需要本機服務。按「合看」可在淺底、深底、單黑三種條件下比較搭配。「回覆」只輸出自己選擇的選項及有效備註。答案不寫入檔案或瀏覽器儲存空間。

## 校樣判準

- **標誌**採用[定稿圖形與字標](../../../foundations/logo.md)。最小留白沿用半個骨架高。這次比較的是日常預留量。76 mm 為過去的試印寬度。
- **色彩**沿用[現行色票](../../../foundations/color.md)。比較次要色的用途、用色範圍與訊號色，不改動任何正式色值。
- **排印**先把三套英文字的 H 高度對齊。排段落時固定字級為 17 px，測試真實字寬與換行。實際字樣內嵌在檔案裡，原生斜體和正體分開載入。
- **閱讀與對齊**用同一段文字試行距。註記另測編號和圖說。合看頁只檢查基本元素之間的關係。

研究參考包括 [Wheeler 與 Meyerson 的識別設計流程](https://www.wiley.com/en-us/shop/graphic-design/designing-brand-identity-a-comprehensive-guide-to-the-world-of-brands-and-branding-6th-edition-p-9781119984818)、[農糧署的基本與應用規範分類](https://www.afa.gov.tw/cht/index.php?act=download&ids=30144)、[MIT 的留白原則](https://brand.mit.edu/logos-marks/mit-logo)、[Stanford 的色彩配置](https://identity.stanford.edu/design-elements/color/)、[UC Berkeley 的字體分工](https://brand.berkeley.edu/visual-identity/typography/)與 [MIT Technology Review 的編輯設計](https://www.pentagram.com/work/mit-technology-review)。不同機構的實際比例留給各自的標誌，Walking Whale 的尺寸依自己的母檔計算。

## 重建

從 repo 根目錄執行下列指令。互動版使用現有樣式和 external-questionnaire 計算程式。新增比較的 [Libre Baskerville](https://github.com/google/fonts/tree/main/ofl/librebaskerville) 和 [Marcellus](https://github.com/google/fonts/tree/main/ofl/marcellus) 隨附原始字型及授權。既有四個字族和計算程式取自前一輪已封裝的本地檔案，沒有匯入應用內容。

```sh
node proposals/cis/foundation-01/build.mjs
node proposals/cis/foundation-01/build.mjs --check
node scripts/validate-output.mjs proposals/cis/ww-cis-foundations-01.html
node scripts/copy-lint.mjs proposals/cis/ww-cis-foundations-01.html
python proposals/cis/foundation-01/test.py --channel chrome
python proposals/cis/foundation-01/test.py --webkit
python proposals/cis/foundation-01/package.py
```

測試使用 Python Playwright。如果編修無腳本預覽的樣字，另以安裝 fontTools、Brotli、uharfbuzz 的 Python 執行 `letterforms.py`，再重新建置。`letters.json` 是這些靜態字樣的向量輪廓。
