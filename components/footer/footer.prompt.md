# 頁尾 Footer

## 何時使用

- 每一個公開頁面的最下方。

## 何時不用

- 文章內的區塊結尾，請改用 CTA 模式。

## Class 與屬性

| Class 或屬性 | 用途 |
|---|---|
| `ww-footer` | Sediment 底，頂部 2px Abyss 線 |
| `ww-footer__grid` | 品牌欄加三欄連結，860px 以下兩欄 |
| `ww-footer__brand` | logo 與品牌簽名 |
| `ww-footer__line` | 品牌簽名，用 tagline |
| `ww-footer__title` | 欄位標題，等寬字 |
| `ww-footer__links` | 連結清單 |
| `ww-footer__legal` | 版權與網域，等寬字 |

## 規則

- 版權列不分語言都寫「© 年份 Walking Whale Ltd.」（DR-020）。中文法定名稱只用在合約與發票。
- Logo 用英文橫式 wordmark。連結 ww.css 的頁面用 `<img>` 加 `-abyss.svg`；獨立頁面用 `<svg class="ww-logo">` 加 `<use href="#ww-wordmark">`（見 logo 元件，DR-021）。
- 品牌簽名用 tagline 原句，不改寫（content/brand.md）。
- 官方聯絡信箱是 agiblida@gmail.com（content/brand.md）。
