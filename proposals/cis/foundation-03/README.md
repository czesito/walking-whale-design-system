# Walking Whale　基礎識別校樣 03

[單檔問卷 ZIP](../ww-cis-foundations-03.zip) 解壓後直接在瀏覽器開啟 [HTML](../ww-cis-foundations-03.html)。英文排印沿用[校樣 02](../foundation-02/README.md) 的 B。此處僅為研究稿，正式標誌檔案維持原樣。

![B3 × G2 校樣](preview.png)

- 字標以最高處為基準等比例放大 8%，保留字形、步姿與英文字標上方的空白。
- 尾端沿原有脊椎分段旋轉。頭頂與尾端的貝茲曲線最高點同為 y ≈ 49.383。32 塊輪廓中，只有尾段和七塊下方小骨調整。頭骨、肋骨與腳部沿用母檔。
- 第一題固定 G3，比較五種疏密。第二題套用已選字距，移動兩個詞。B4 × G3 沿用 B 的間距比例。「上輪 B」保留原始字高、間距與尾勢。建議 B3 × G2。未選的預覽不會列入回覆。
- 兩題共有 20 種搭配。選擇另試字距並延後詞距時會略過第二題。回覆只供手動複製，不寫入儲存空間。
- 160 px 比較按每款可見圖文的最外緣等比例縮放，其他對照固定字高。單黑為螢幕預覽。

從儲存庫根目錄執行下列指令。測試需要 Python Playwright、Chrome 和 WebKit。

```sh
node proposals/cis/foundation-03/build.mjs
node proposals/cis/foundation-03/build.mjs --check
node scripts/validate-output.mjs proposals/cis/ww-cis-foundations-03.html
node scripts/copy-lint.mjs proposals/cis/ww-cis-foundations-03.html
python proposals/cis/foundation-03/test.py
python proposals/cis/foundation-03/package.py
```
