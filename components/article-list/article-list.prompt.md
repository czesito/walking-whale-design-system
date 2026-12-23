# 文章列表 Article list

## 何時使用

- 文章、筆記、更新紀錄的索引頁。
- 案例與文章索引圖文並讀，標籤按需打開。若有續讀位置，最近一篇放在搜尋前。見[尋找、續讀和轉介](../../foundations/applications.md#尋找續讀和轉介)。

## 何時不用

- 案例。案例請用 Case list 模式。

## Class 與屬性

| Class 或屬性 | 用途 |
|---|---|
| `ww-article-list` | 加在 `<ol>` 上 |
| `ww-article-item` | 一篇文章，整列可點 |
| `ww-article-item__date` | 日期，等寬字 |
| `ww-article-item__main` | 標題、摘要、標籤 |
| `ww-article-item__title` | 標題；裡面的 `<a>` 會延伸到整列 |
| `ww-article-item__excerpt` | 摘要，一到兩句 |
| `ww-article-item__tags` | 標籤清單，放 `ww-chip` |

## 規則

- 日期格式：中文 2026-10-07，英文 Oct 7, 2026（content/zh-tw.md、content/en.md）。

## 英文搜尋結果

依 [DR-030](../../decisions/DR-030-plates-stories-and-fields.md)，有可辨識的原圖時使用 R1，只有文字與編號時使用 R2。兩種可在同一組資料中並存。

- [sample-library](article-list.html) 的 `.ww-library__item` 以可讀名稱連到內容。圖面放進 `.ww-library__thumb`。縮圖若與標題重複，設為輔助視覺即可。
- 文字版直接省去 `.ww-library__thumb`，名稱與編號從同一條左緣開始。表格資料仍用原生表格。
