# DR-021 內嵌 logo：顏色由 ww-logo 決定，用 symbol 只放一次

- 狀態：已採納
- 日期：2026-12-12
- 決策者：Czesio（提出問題與修法方向；細節採用 Claude 的提案）

## 背景

SKILL.md 建議 artifact 把 currentColor 版的 SVG 直接寫進頁面，加上 `ww-logo`，「顏色跟著文字色」。但 `.ww-topbar__brand` 是 `<a>`，全域的 `a { color: text-accent }` 讓 topbar 的 logo 變成 Biolum ink 綠色，違反「淺色底用 Abyss」。為了顏色正確，實際頁面改用 `-abyss.svg` 的 base64 `<img>`，topbar、drawer、footer 各一份，每份約 107 KB，頁面多出 300 KB 以上。

## 決策

1. `.ww-logo` 自己設定顏色：預設 Abyss，在 `ww-on-dark` 裡是 Pearl；其他 Abyss 表面加 `ww-logo--on-dark`。顏色設在 logo 本身，不靠繼承，所以任何外層（連結、按鈕）都改不了它。
2. `npm run build` 產生 `dist/ww-logo.svg`：currentColor 的橫式英文 wordmark（`#ww-wordmark`）與骨架標誌（`#ww-mark`），各是一個 `<symbol>`，內容與 `assets/` 完全相同，不重新取樣。
3. 獨立頁面把用到的 symbol 放進 `<svg class="ww-defs" aria-hidden="true">` 一次，每個位置用 `<svg class="ww-logo" viewBox="…" role="img" aria-label="Walking Whale"><use href="#ww-wordmark"></use></svg>`。外層一定要寫 symbol 的 viewBox，寬度才會由高度算出。
4. 連結 `ww.css` 的頁面仍可用 `<img>` 加 `-abyss.svg`；同網域時也可以引用 `dist/ww-logo.svg#ww-wordmark`。元件範例的 topbar、drawer、footer 改用後者，展示新的寫法。
5. 驗證器新增檢查：logo 的 `<use>` 必須在 `svg.ww-logo` 裡；`svg.ww-logo` 要有 viewBox 與 `role="img"`＋`aria-label`（或 `aria-hidden`）；放在 toast、primary 或 signal 按鈕這類深色表面上時要加 `ww-logo--on-dark`。

## 理由

- 修在元件本身，currentColor 版放在哪裡都對，作者不需要記得例外。
- 一個 symbol 約 80 KB，取代三份 base64，獨立頁面約少 240 KB。
- symbol 的寫法和範例簡報（`ww-deck__defs`）一致。

## 影響

- `components/logo/logo.css` 加上顏色、`ww-logo--on-dark` 與 `ww-defs`。
- `SKILL.md` 的 artifact 一節改寫成「獨立頁面與 artifact」，附完整步驟；`dist/doc-zh.html`、`dist/doc-en.html` 是可以直接複製的範例。
- 元件總覽頁（`specimens/components.html`）由 build 內嵌一次 symbol，從本機磁碟開啟也看得到 logo。

## 不採用的選項

- **base64 `<img>`**：顏色正確，但每一處都重複一份資料。
- **縮減路徑精度**：四捨五入到小數一位只省約 20%，而且會改動鎖定的圖形，不值得。
- **在 `.ww-topbar__brand` 上設定顏色**：只修好一個位置，drawer、footer 與作者自己的連結仍然會錯。
