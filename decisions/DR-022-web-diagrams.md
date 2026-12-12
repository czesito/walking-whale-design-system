# DR-022 網頁圖解：Mermaid 加 token 主題，附文字版本

- 狀態：已採納
- 日期：2026-12-12
- 決策者：Czesio（提出做法；細節採用 Claude 的提案）

## 背景

網頁沒有圖解元件。實際頁面的做法是從 CDN 載入 Mermaid v11、放進 `ww-figure`，在執行時讀 `--ww-*` token 上色，每個頁面各寫一次。過程中有兩個坑：Mermaid 的 `classDef` 不接受 `rgba()`，半透明的 token 要先混合到卡片底色、換成不透明的 hex；Mermaid 執行時會在 SVG 裡寫入 `<style>` 與 style 屬性，驗證器只檢查靜態 HTML，抓不到。

## 決策

1. 新增 `diagram` 元件與 `js/ww-mermaid.js`（輸出為 `dist/ww-mermaid.js`）。流程圖、架構圖、角色關係圖一律用 Mermaid，不用 ASCII 圖。
2. Helper 只在頁面有 `ww-diagram` 時載入 Mermaid（預設 jsDelivr 的 `mermaid@11`，可用 `data-ww-mermaid-src` 改成固定版本或自己的主機），在執行時從 token 產生主題；字體跟著每張圖的語言（DR-006）。
3. 四種節點角色：`ours`（我方）、`partner`（夥伴）、`official`（法律／官方）、`user`（使用者）。顏色由 helper 從 token 混合成不透明 hex，作者只寫 `:::角色`。`official` 另外用虛線框，顏色不是唯一的線索。
4. 每張圖都要有 `<figcaption>` 與文字版本 `ww-diagram__text`（`<details>`）。渲染失敗或沒有 JS 時，畫布收起，文字版本自動展開。
5. 圖以原寸呈現，寬的圖縮小到容器寬度，但不小於 75%；再小時改成原寸並左右捲動（`is-wide`），canvas 自動成為可用鍵盤捲動的 region。
6. **允許的例外**：Mermaid 寫進 SVG 的 `<style>` 與 `style` 屬性。範圍只限 `ww-diagram__canvas` 裡由 `ww-mermaid.js` 在執行時產生的 SVG。靜態 HTML 的規則不變（DR-016）。
7. 驗證器新增檢查：`ww-diagram` 的結構、figcaption 與文字版本；原始碼裡不能有 `classDef`、`style`、`linkStyle`、`%%{init}%%` 與 hex；`<pre>` 裡出現框線字元（U+2500–257F）時要求改用 Mermaid。

## 理由

- 實際頁面已經證明這個做法可行，收進系統後只需要維護一份。
- 作者不寫顏色，主題與角色色就不會漂移；例外的範圍明確，驗證器仍能守住靜態 HTML。
- 文字版本讓圖的內容對螢幕閱讀器、搜尋與列印都可用。

## 影響

- `components/diagram/`、`components/figure/` 的 `ww-figure--scroll`、`dist/ww-mermaid.js`。
- 外部 CDN 會知道頁面被開啟，載入的程式也不在本 repo 控制內。對隱私敏感或需要離線的頁面，用 `data-ww-mermaid-src` 指向自己主機上的固定版本。
- Mermaid 原始碼放在 `<pre>`，copy lint 不檢查節點文字，作者需要自己注意中英空格與標點。

## 不採用的選項

- **build 時預先渲染成靜態 SVG**：要在 repo 加入 headless 瀏覽器相依，與「零相依」的 build 原則衝突；獨立頁面也需要在執行時渲染。
- **自己畫 SVG 圖**：每張圖都要手算座標，維護成本高。
- **允許作者寫 classDef**：顏色會漂移，驗證器也無法判斷顏色是否在允許的組合內。
