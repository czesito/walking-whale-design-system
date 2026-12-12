# 圖解 Diagram

## 何時使用

- 網頁上的流程圖、架構圖、角色關係圖、時序圖。一律用 Mermaid 寫，放進 `ww-figure`（DR-022）。
- 簡報裡的圖用 slides/flow 與 slides/chart，不用這個元件。

## 何時不用

- ASCII 圖或用框線字元（─ │ ┌ └）畫的圖。驗證器會擋。
- 資料圖表（長條圖、折線圖）。網頁還沒有資料圖表元件。
- 需要指出截圖或照片的局部時，用 figure 的引線標註（DR-015）。

## Class 與屬性

| Class 或屬性 | 用途 |
|---|---|
| `ww-diagram` | 加在 `<figure class="ww-figure">` 上 |
| `ww-diagram__canvas` | 加在 `ww-figure__media` 上，通常配 `ww-figure__media--plain`（白底）；渲染後的 SVG 放在這裡 |
| `ww-diagram__src` | `<pre>`，裡面放 Mermaid 原始碼。永遠隱藏，由 `js/ww-mermaid.js` 換成 SVG |
| `ww-diagram__legend` | 角色圖例，`<ul>`；每項加 `ww-diagram__key` 與 `--ours`、`--partner`、`--official`、`--user` |
| `ww-diagram__text` | 文字版本，用 `<details>`，`<summary>` 寫「文字版本」或 Text version |
| `ww-figure--scroll` | 寬的圖：保持原尺寸，手機上左右滑動（見 figure 元件） |
| `:::ours` 等 | Mermaid 裡的節點角色，見下表 |
| `WW.diagrams(root)` | 動態加入的圖解，呼叫一次即可渲染 |

## 四種角色

在 Mermaid 原始碼的節點後面加 `:::角色`。顏色由 `ww-mermaid.js` 在執行時從 token 讀取，作者不寫顏色。

| 角色 | 用在誰身上 | 外觀 |
|---|---|---|
| `ours` | 我方：Walking Whale 負責的部分 | Abyss 底、Pearl 字 |
| `partner` | 夥伴：外部廠商、金流、簡訊、雲端服務 | info wash 底、Tidal 框 |
| `official` | 法律／官方：主管機關、申報、合約 | Sediment 底、Slate 虛線框 |
| `user` | 使用者：客戶的團隊、終端使用者 | success wash 底、Biolum ink 框 |

沒有角色的節點用白底、Abyss 細框。flowchart 與 stateDiagram 支援角色；其他圖種用預設樣式。

## 無障礙

- 每張圖都要有 `<figcaption>` 與 `ww-diagram__text`。文字版本寫出和圖相同的內容，不是「見上圖」。驗證器會檢查。
- 渲染後的 SVG 會加上 `role="img"`，並以 figcaption 當 `aria-label`；Mermaid 原始碼裡有 `accTitle` 時以它為準。
- 顏色不是唯一的線索：節點文字寫明角色，`official` 另外用虛線框。
- 寬的圖用 `ww-figure--scroll` 時，`ww-figure__media` 要加 `tabindex="0"`、`role="region"` 與 `aria-label`。

## 規則

- 原始碼裡不寫 `classDef`、`style`、`linkStyle`、`%%{init}%%` 與 hex 色碼，驗證器會擋。需要新的角色時，回到本 repo 加進 `ww-mermaid.js`。
- 頁面載入 `dist/ww-mermaid.js`（獨立頁面內嵌成 `<script>`）。它只在頁面上有 `ww-diagram` 時才從 jsDelivr 載入 Mermaid v11；要固定版本或改用自己的來源，在 script 加 `data-ww-mermaid-src="…"`。
- 執行時的例外：Mermaid 會在 SVG 裡寫入 `<style>` 與 `style` 屬性。驗證器只檢查靜態 HTML，所以抓不到；這是頁面上唯一允許的執行時 inline style，範圍只限 `ww-diagram__canvas` 內由 `ww-mermaid.js` 產生的 SVG。靜態 HTML（包括 Mermaid 原始碼）仍然不能有 style 與顏色，頁面自己的程式也不寫 inline style（DR-016、DR-022）。
- 寬的圖會自動縮小到容器寬度，但不小於原寸的 75%；再小字會低於 13px，這時 `ww-mermaid.js` 改成原寸並左右捲動（加上 `is-wide`，canvas 自動變成可用鍵盤捲動的 region）。確定一定很寬的圖（例如六步以上的橫向流程），直接用 `ww-figure--scroll` 並在圖說加上「可左右捲動」。
- 節點文字要短：中文 8 字以內、英文 4 words 以內；換行用 `<br>`。
- 外部載入會讓 jsDelivr 知道頁面被開啟。對隱私敏感的頁面，改用自己主機上的 Mermaid（`data-ww-mermaid-src`）。

## 最小範例

```html
<figure class="ww-figure ww-diagram">
  <div class="ww-figure__media ww-figure__media--plain ww-diagram__canvas">
<pre class="ww-diagram__src">flowchart LR
  U[您的團隊]:::user --> W[Walking Whale]:::ours --> G[主管機關]:::official</pre>
  </div>
  <figcaption class="ww-figure__caption"><span class="ww-figure__no">Fig. 01</span>申報流程（範例）</figcaption>
  <details class="ww-diagram__text">
    <summary>文字版本</summary>
    <p>您的團隊把資料交給 Walking Whale，由我們整理後向主管機關申報。</p>
  </details>
</figure>
<script src="dist/ww-mermaid.js"></script>
```
