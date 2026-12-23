# 目錄 Table of contents

## 何時使用

- 超過四個段落的長文。

## 何時不用

- 短文。

## Class 與屬性

| Class 或屬性 | 用途 |
|---|---|
| `ww-toc` | 加在 `<nav aria-label>` 上 |
| `ww-toc__title` | 標題，等寬字 |
| `ol > li > a` | 段落連結，編號由 CSS 產生 |
| `aria-current="true"` | 目前所在的段落 |

## 規則

- 和 `ww-split--aside` 搭配，放在正文左側；窄螢幕時移到正文上方。

## 英文長文

依 [DR-031](../../decisions/DR-031-reading-and-registers.md)，T1 在寬頁保留頁側索引，窄頁用目前章名開啟。H1 的 20 道年層與數字同步。分母只計入可捲動的正文。跳轉後焦點要落在看得見的章名，避免固定導覽遮住目標。對照[英文案例與長文](../../proposals/cis/ww-cis-edition-12.html#essay)。
