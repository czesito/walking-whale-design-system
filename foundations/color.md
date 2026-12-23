# 色彩

> 海洋的深度、化石的溫度、科學的精準。
> 數值的唯一來源是 `tokens/tokens.json`。本文件說明怎麼用，對比數據見 [color-contrast.md](color-contrast.md)。

## 色盤

| Token | HEX | 角色 | 淺色背景上當文字 |
|---|---|---|---|
| `color.pearl` | #FBFAF6 | 頁面背景 | — |
| `color.white` | #FFFFFF | 卡片、表格 | — |
| `color.mist` | #F7F4EE | 區塊交替底色 | — |
| `color.sediment` | #E8E0D0 | 溫暖的編輯感底色 | — |
| `color.abyss` | #0D1F3C | 主色：標題、內文、logo、深色區塊 | 可以 |
| `color.abyss-raised` | #12345C | Abyss 的漸層搭配色、深色區塊的上層 | — |
| `color.tidal` | #2E5F7A | 次要色：次要文字、輔助區塊、資訊 | 可以 |
| `color.surface` | #A8C5D6 | 淺色資訊填色：圖表、資料欄位 | 不可以 |
| `color.bone` | #C8B99A | 裝飾線、分隔線、rule | 不可以 |
| `color.biolum` | #6DBFA0 | 稀少的訊號色 | 不可以 |
| `color.biolum-ink` | #2F7A60 | 狀態文字 | 可以 |
| `color.clay-ink` | #A05138 | 警告文字 | 可以 |
| `color.rust-ink` | #A8352A | 危險、錯誤文字 | 可以 |
| `color.slate` | #546174 | 次要中性文字：說明、圖說、metadata | 可以 |
| `color.steel` | #868F9E | 表單元件邊框 | 不可以（只用於邊框） |

## 語意 token

寫元件與頁面時用語意 token，不要直接用色盤 token。色盤 token 只在定義語意 token 時使用。

| 群組 | Token | 指向 |
|---|---|---|
| 文字 | `color.text.primary` | abyss |
| | `color.text.secondary` | tidal |
| | `color.text.muted` | slate |
| | `color.text.accent` | biolum-ink |
| | `color.text.emphasis` | tidal |
| | `color.text.on-dark` | pearl |
| | `color.text.on-dark-secondary` | surface |
| | `color.text.on-dark-label` | bone |
| | `color.text.on-signal` | abyss |
| 背景 | `color.background.page` / `card` / `wash` / `warm` | pearl / white / mist / sediment |
| | `color.background.deep` / `deep-raised` | abyss / abyss-raised |
| | `color.background.signal` | biolum |
| 邊框 | `color.border.decorative` / `decorative-soft` | Bone 55% / 30%，裝飾用，不受對比限制 |
| | `color.border.control` | steel，必須達 3:1 |
| Focus | `color.focus` | biolum-ink |
| 狀態 | `color.status.success` / `warning` / `danger` / `info` | biolum-ink / clay-ink / rust-ink / tidal |
| | `color.status.*-wash` | 對應的淡色底 |
| 插圖 | `color.illustration.accent` | 銅橘，沿用 `color.chart.3`，只放在圖面細節 |
| 圖表 | `color.chart.1` 到 `4`、`other` | 四個系列色加一個「其他」 |
| | `color.chart.grid` / `label` | Bone 35% / slate |

CSS 變數名稱是把路徑的點換成連字號，再加上 `--ww-` 前綴，例如 `color.text.primary` 對應 `--ww-color-text-primary`。

## 網頁與插圖

日常使用深藍與珍珠白，服務、初談和案例的重點加銅橘。人物圖保留原印。在元件裡使用 `--ww-color-illustration-accent`。它引用既有圖表銅橘，讓圖版用途可獨立維護。圖裡的暖色可以指出本次選中的桌位，需同時看得出桌號和對應結果。

內文連結保留底線。中英文共用操作區採用 `ww-controls`，淺底焦點用潮藍，深色底用珍珠白。綠色只搭配「已確認」等明確的狀態文字。一般前進、送出和確認依[控制項規格](../components/button/button.prompt.md)選擇形狀。

## 配色檢查

1. 日常使用珍珠白底與深藍文字。潮藍作次要文字或單詞強調。骨色只作裝飾細線。精細的圖、文字或必要的控件邊界須有足夠對比。
2. 只用[對比表](color-contrast.md)列出的組合。需要增加色彩搭配時，更新 `tokens/contrast-pairs.json` 並通過檢查。
3. Bone、Surface 和 Biolum 在 Pearl 上的對比低於 2.1:1，淺底不用它們排文字。狀態文字需要綠色時依底色選擇合格的組合。
4. 需要較淡的文字時使用 `color.text.muted`。半透明文字的對比會隨底色改變。
5. 圖表最多四個系列色。其餘系列併入 `color.chart.other`。刻度和軸標籤使用 `color.chart.label`。
6. 業務狀態與插圖的著色各有用途。保留相容的訊號色和焦點 token 供既有樣式載入。新頁面直接引用語意元件。
