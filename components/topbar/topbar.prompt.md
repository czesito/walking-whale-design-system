# 頂部導覽 Topbar

## 何時使用

- 每一個公開頁面的最上方。

## 何時不用

- 產品內頁的工具列。v0.1 不涵蓋產品介面。

## Class 與屬性

| Class 或屬性 | 用途 |
|---|---|
| `ww-topbar` | 外框，捲動時黏在頂部（sticky），底部 1px Abyss 線；頁面有它時，錨點會自動留出它的高度 |
| `ww-topbar__inner` | 內層，搭配 `ww-container` |
| `ww-topbar__brand` | 包住 logo 的首頁連結 |
| `ww-topbar__nav` | 主要導覽，860px 以下隱藏 |
| `ww-topbar__link` | 導覽連結；目前頁面加 `aria-current="page"` |
| `ww-topbar__actions` | 右側動作區 |
| `ww-topbar__cta` | 加在 topbar 的動作按鈕上，860px 以下隱藏 |
| `ww-topbar__menu` | 加在選單按鈕上，860px 以下才出現，用 `data-ww-open` 開啟 Drawer |
| `ww-lang` | 語言切換，兩個連結；目前語言加 `aria-current="true"` |
| `ww-topbar__progress` | 加在放進 topbar 的 `ww-index`（閱讀進度）上：永遠單行；860px 以下只留數字，年層與標籤收起 |

## 無障礙

- 導覽包在 `<nav aria-label>` 裡。
- 選單按鈕要有 `aria-label` 與 `aria-expanded`。
- 語言連結加上 `lang` 屬性。

## 規則

- Topbar 的動作按鈕用 `ww-btn--secondary ww-btn--sm`。第一個畫面的 primary 留給 Hero，一個畫面只有一個 primary。
- 單頁網站的導覽連到區塊錨點（`href="#services"`），不加 `aria-current`。
- Logo 用英文橫式 wordmark、`ww-logo--sm`（28px，橫式的最小尺寸），中文頁也一樣（DR-020）。獨立頁面用 `<svg class="ww-logo"><use href="#ww-wordmark">`，顏色由 `ww-logo` 決定，不會被連結的綠色影響（DR-021）。
- 有 `ww-topbar__nav` 就一定要有 `ww-topbar__menu` 與 `ww-drawer`，drawer 裡重複同樣的導覽。860px 以下 topbar 的導覽會隱藏，沒有 drawer 時手機上就沒有導覽。長文件的章節導覽也一樣（DR-023）。驗證器會檢查。
- 480px 以下 topbar 裡的語言切換會隱藏：英文 wordmark 在最小尺寸時寬 236px，再放語言切換會把 logo 擠到最小尺寸以下。所以有語言切換的頁面，drawer 的 `ww-drawer__foot` 也要放一份。
- 閱讀進度放在 topbar 時，加 `ww-topbar__progress`，最多 20 層、`ww-layers--sm`。400px 寬時 logo、進度數字與選單按鈕剛好放得下。
- 完整的長文件範例：`dist/doc-zh.html`、`dist/doc-en.html`。
