# 文章排版 Article typography

## 何時使用

- 文章、案例、說明文件的正文。

## 何時不用

- 介面文字與短句。請用 `ww-ui` 或 `ww-sm`。

## Class 與屬性

| Class 或屬性 | 用途 |
|---|---|
| `ww-prose` | 正文外框（定義於 type.css）。內部的 h2 到 h4、清單、引用、分隔線、連結自動套用樣式 |
| `ww-article-head` | 文章開頭：kicker、h1、meta、短線 |
| `ww-meta` | 等寬字的中繼資料列；每個項目用 `<span>`，分隔點由 CSS 產生 |

## 規則

- 文章標題用 `<h1>`，內文段落標題從 `<h2>` 開始。
- 中文強調用 `<em>`，會顯示為粗體與 Tidal 色，不會變成斜體（DR-007）。

## 英文閱讀排印

英文文章、案例和長文依 [DR-022](../../decisions/DR-022-english-reading.md) 使用下列設定。

在頁面載入 `css/reading-fonts.css` 和 `dist/ww.css`。單篇使用 `<article lang="en" class="ww-reading">`。把 `ww-prose` 放在裡面，讓文章外框的可用寬度決定標題字級，內文另設 52ch 上限。沿用窄、寬兩個端點，標題與引句在外框 28rem 到 56rem 之間連續變化。

- 大字用 `ww-hero`。標題以 `ww-em` 將一個詞換成潮藍正體。連續的 `ww-reading__phrase` 之間保留一個普通空格，需要換行時優先在詞組之間折行。
- `ww-kicker__no` 放在 `ww-kicker` 開頭，輸入 `No. 02` 和句首大寫分類。分隔線與分類大寫由 CSS 處理。
- 篇名用 h1，下一個元素為 `ww-prose`，其中依序放 `ww-lede`、h2、段落和 h3。正文 `em` 採原生斜體。第四層用 `<span class="ww-reading__run-in" role="heading" aria-level="4">` 放在段首。
- 獨立書摘用 `ww-reading__quote`。圖說用 `ww-figure__caption`，先放 `ww-figure__no` 包住圖號和日期，再放文字。
- 深色樣張加 `ww-on-dark`，並改用 Pearl 版定稿標誌。

直接複製[可編輯的英文樣文](reading-en.html)，保留字型、標誌和樣式表的相對路徑。完整數值見[英文閱讀規格](../../foundations/typography.md#英文閱讀排印)。

## 案例與文章

[DR-031](../../decisions/DR-031-reading-and-registers.md) 定下英文案例 C1、K1、J1 與長文 T1、H1、V1、E1、F1。從[英文閱讀組裝](../../proposals/cis/transfer-12/edition.mjs)取得 `data-cover="c1" data-summary="k1" data-join="j1" data-toc="t1" data-meter="h1" data-quote="v1" data-notes="e1" data-share="f1"` 和相應章節結構。一般短文不必放齊這些元素。

把具體問題放在篇首，依序說明問題、判斷與可試的事。數字旁的試用入口應保留原本的閱讀位置。補註就地展開，引句靠線。讀者可以取用有出處的摘要。
