# 頂部導覽 Topbar

## 何時使用

- 既有頁面和一般站點導覽。若需要全列章名與素頁選單的章節導覽，請整組採用 [chapter-nav](../chapter-nav/chapter-nav.prompt.md)。本頁的 860 px 斷點只用於舊版頂欄。

## 何時不用

- 產品內頁的工具列。頁面導覽與資料操作應有各自的名稱和位置。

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

## 無障礙

- 導覽包在 `<nav aria-label>` 裡。
- 選單按鈕要有 `aria-label` 與 `aria-expanded`。
- 語言連結加上 `lang` 屬性。

## 規則

- Topbar 的動作按鈕用 `ww-btn--secondary ww-btn--sm`。第一個畫面的 primary 留給 Hero，一個畫面只有一個 primary。
- 單頁網站的導覽連到區塊錨點（`href="#services"`），不加 `aria-current`。
- Logo 使用 `ww-logo ww-logo--stacked ww-logo--sm` 和固定色的英文主標誌，寬 160px。
