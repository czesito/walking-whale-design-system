# Walking Whale　英文主標誌定稿確認 02

[離線 HTML](../ww-cis-foundations-04.html) 和[單檔 ZIP](../ww-cis-foundations-04.zip) 只確認 B5 × G3。單選與備註留在本次開啟的頁面，請在關閉前複製回覆。

![B5 × G3](preview.png)

直接載入[校樣 03](../foundation-03/README.md) 已顯示的鯨骨、十二個字母外框和 B5 × G3 位置。字標為本款鯨骨寬度的 1.24 倍，Marcellus 相對第二輪等比例放大 8%，頭尾最高點齊平。可見輪廓的寬高比約為 2.987。

本頁不更改正式標誌。160 px 以整組可見圖文計算，僅檢查小尺寸清晰度。單黑為螢幕校樣。排印頁的文字與編號不屬於標誌本體。

從儲存庫根目錄執行以下指令。離線測試使用 Python Playwright、Chrome 與 WebKit。

```sh
node proposals/cis/foundation-04/build.mjs
node proposals/cis/foundation-04/build.mjs --check
node scripts/validate-output.mjs proposals/cis/ww-cis-foundations-04.html
node scripts/copy-lint.mjs proposals/cis/ww-cis-foundations-04.html
python proposals/cis/foundation-04/test.py
python proposals/cis/foundation-04/package.py
```
