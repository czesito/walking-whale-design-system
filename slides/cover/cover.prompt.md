# 封面 Cover

## 何時使用

- 第一頁。品牌語句、提案名稱或演講題目。

## Class 與屬性

| Class 或屬性 | 用途 |
|---|---|
| `ww-slide--cover` | 版型 |
| `ww-cover__brand` | 左上的 wordmark：`<svg viewBox="…"><use href="#ww-deck-wordmark"></use></svg>` |
| `ww-slide__display` | 大標，用 `<h1>`，中文不超過 20 字 |
| `ww-cover__meta` | 底部的 `<dl>`：對象、日期、版本 |

## 規則

- 加 `data-ww-chrome="off"`，封面不需要頁碼。
- 中英文簡報都用同一份英文主標誌。簡報內嵌的 `#ww-deck-wordmark` 使用 `viewBox="0 0 1740.36 585.32"`，封面寬 431px。保留 viewBox 讓停用腳本時也能正確顯示。

## 可以發揮的地方

- 底色可以換成 `ww-on-dark`；大標可以是一個問題，而不是公司名。
