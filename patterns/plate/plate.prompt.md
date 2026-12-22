# 圖文編排

適合用一張圖說清楚一個物件的結構或一項觀察。數值和用法見[版面規格](../../foundations/space.md)。[最小範例](plate.html)可直接預覽。

1. 外框用 `ww-composition`，下一層放 `ww-columns`。文字在前，圖在後。預設主文較寬，`ww-columns--plate` 給主圖較多空間。需要等量比較時才用 `ww-columns--pair`。
2. 文字外框為 `ww-columns__first ww-reading`，圖為 `ww-columns__second ww-illustration`。前後欄各自的內容保持原本的閱讀順序。需要時加 `ww-columns--center` 讓短文和主圖在垂直方向置中。
3. 圖版用 `ww-engraving`，預設主色畫輪廓，紙色切開前後景。細節分成 `data-pass="structure"` 和 `data-pass="shade"`。拿去明暗層後，仍需看得出物件及其構造。
4. 圖說用 `ww-illustration__caption`，編號和日期放第一個 span。若有定位需求，沿用 [DR-015](../../decisions/DR-015-leader-line-annotation.md) 的引線和下方清單。只有一張、不需要引用的圖可以直接用文字說明。
5. 反白在外層加 `ww-on-dark`。要讓線稿和底色一致，別把紙白寫死在路徑裡。圖版不替代品牌標誌，不把年層當底紋。

## 插圖用色

[DR-028](../../decisions/DR-028-illustration-ink.md) 採用第 08 輪的銅橘與人物原印。留隙仍是圖版的基本畫法。可直接取用[獨立向量檔](../../assets/downloads/Walking-Whale-Illustrations-09.zip)。

- 在內嵌 SVG 上加 `ww-copper`。主筆畫用 `data-cut="flag"`，小面積細節用 `data-cut="point"`。保留 `currentColor`，其餘輪廓和排線不變。
- 深藍紙色加 `data-ground="deep"`，初談圖示用 `scene`。三層海洋剖面用 `sea`，保留水光和中層鯨身的原有明暗。暖紙上的白字用 `paper`。
- 人物替代圖不加 `ww-copper`。主標誌、操作圖示和客服沿用各自的配色。
- [首頁上色工具](../../proposals/cis/actions-09/pigment.mjs)會先核對線稿。案例圖上的局部變化仍須搭配按鈕、結果文字或圖說。
