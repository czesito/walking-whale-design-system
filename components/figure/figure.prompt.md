# 圖與引線標註 Figure and annotation

## 何時使用

- 有圖說的圖片、截圖、架構圖。
- 服務與教學的互動圖版先拆兩版，採短引線和書旁小註。下列斜線接托線用於靜態標註。
- 需要指出局部時，用 `ww-figure--annotated`（DR-015）。

## 何時不用

- 純裝飾的圖片，不需要圖說。
- 同一張圖超過 5 個標註。請拆成兩張。

## Class 與屬性

| Class 或屬性 | 用途 |
|---|---|
| `ww-figure` | 加在 `<figure>` 上 |
| `ww-figure__media` | 圖片外框，Sediment 底；`--plain` 改為白底 |
| `ww-figure__caption` | 圖說，用 `<figcaption>` |
| `ww-figure__no` | 圖號，例如 `Fig. 01` |
| `ww-figure--annotated` | 引線標註的圖 |
| `ww-annot` | 標註用的 SVG，viewBox 寬度固定為 1200 |
| `ww-annot__item` | 一個標註；標籤在左側時加 `ww-annot__item--end` |
| `ww-annot__line` | 引線：斜線加水平托線，一個 path |
| `ww-annot__dot` | 標記點，r=6 |
| `ww-annot__title` | 標題，放在托線上方約 12 單位 |
| `ww-annot__sub` | 說明，放在托線下方約 30 單位 |
| `ww-annot__marker` | 窄寬度時的編號：一個 circle（r=34）加一個 text |
| `ww-annot__legend` | 窄寬度時的編號清單，`<ol>`，每項 `<strong>` 加 `<span>` |

## 無障礙

- SVG 加 `role="img"`，並用 `<title>` 與 `<desc>` 描述圖的內容。
- 圖寬小於 640px 時，引線與標籤自動收起，改顯示編號與清單。標籤是 SVG 文字，會隨圖縮放，這個寬度以下會小於 13px。

## 規則

- 位置全部用 SVG 座標表達，不使用 style 屬性（DR-016）。
- 托線長度要蓋過說明文字：中文約每字 25 單位，英文約每字 14 單位。

## 服務與工具教學圖版

依 [DR-030](../../decisions/DR-030-plates-stories-and-fields.md)，服務剖面與工具教學可以用 D1 分層、L1 短引線、G3 書旁小註。最小結構見 [sample-sheets](figure.html)。在頁尾載入 `dist/ww.js`。

- `figure.ww-sheets[data-ww-plates]` 包住圖、控制和圖說。`.ww-sheets__art` 裡的 SVG 以展開時的座標繪製。每個 `data-ww-plane` 寫合起時的垂直位移，單位為 viewBox 單位。圖稿本身的變形放在下一層。
- `data-ww-layer="0"` 從 0 起對應 `button[data-ww-pick]`。同一按鈕在圖下要有名稱。每層依序提供一個 `[data-ww-caption]`。選中的文字進入 `.ww-sheets__note[data-ww-note]`。沒有腳本時保留全部文字。
- `data-ww-pointer` 的五個數字依序是落點 x、y，編號邊緣 x、y，以及落點所屬圖層的位移。兩條重疊的 path 和一枚圓點保持可見的間隙。
- `input[data-ww-gap]` 使用 0 至 100，另提供 `data-ww-stack` 與 `data-ww-separate` 兩個可讀動詞。使用者不必抓住引線。動態可中斷，開啟減少動態時直接定位。
- [英文首頁](../../proposals/cis/ww-cis-home-11.html)示範深色底，[Class desk](../../proposals/cis/ww-cis-fieldbook-11.html#desk)示範工具的展開說明。文章以靜態圖版為日常用法。
