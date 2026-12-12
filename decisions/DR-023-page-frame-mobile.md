# DR-023 頁框在手機上：導覽一定有 drawer，閱讀進度可以縮小

- 狀態：已採納
- 日期：2026-12-12
- 決策者：Czesio（提出問題；細節採用 Claude 的提案）

## 背景

`ww-topbar__nav` 在 860px 以下隱藏。長文件如果只放了 topbar，手機上就沒有章節導覽。把閱讀進度（`ww-index`）放進 topbar 時，20 層年層加文字在 400px 會換行，撐破頂欄，最後只能拿掉。另外，改用英文 wordmark 後（DR-020），logo 在最小尺寸時寬 236px，原本的 topbar 在 400px 放不下語言切換，logo 會被擠小。

## 決策

1. topbar 有 `ww-topbar__nav` 時，一定要有 `ww-topbar__menu` 按鈕，用 `data-ww-open` 開啟一個重複同樣導覽的 `ww-drawer`。驗證器檢查。
2. 新增 `ww-topbar__progress`：加在 topbar 裡的 `ww-index` 上，永遠單行；860px 以下只留百分比數字，年層與標籤收起。topbar 裡的 `ww-index` 沒有這個 class 時，驗證器報錯。
3. 480px 以下 topbar 的語言切換隱藏，改由 drawer 的 `ww-drawer__foot` 提供。
4. 新增可以直接複製的長文件範本 `dist/doc-zh.html`、`dist/doc-en.html`（來源在 `templates/src/`）：字體連結、內嵌的 `ww.css`、`ww.js`、`ww-mermaid.js` 與 logo symbol，以及 topbar、閱讀進度、drawer、目錄、圖解、表格、頁尾。範本同樣要通過驗證器與文案 lint。

## 理由

- 規則能機械檢查，就不會再出現手機上沒有導覽的頁面。
- 數字本身就承載了閱讀進度（DR-014 要求狀態一定寫成文字），手機上只留數字不損失資訊。
- 一份完整的範本比分散的說明更不容易組錯。

## 影響

- `components/topbar/topbar.css`、topbar 與 drawer 的文件、`SKILL.md`「長文件」一節。
- `scripts/build.mjs` 產生並驗證 `templates/src/` 的範本。

## 不採用的選項

- **860px 以下改成第二列顯示導覽**：章節多時仍會溢出，也和現有的 drawer 重複。
- **在 topbar 下方另加一條進度線**：需要新的視覺元素，而年層已經是系統的進度語言（DR-014）。
