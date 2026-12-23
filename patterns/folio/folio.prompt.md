# 案例圖版 Folio

用於作品集、服務索引、案例內頁與長文。首頁一次展示一張圖版，閱讀頁可沿用同一組編號和圖說。

- `ww-folio` 設定外框，`ww-folio__wrap` 保留頁面邊界。`ww-folio__spread` 依可用寬度切換雙欄與單欄。`ww-folio__heading` 放標題，`ww-folio__prose` 限制內文行長。
- 圖與物件取自核准的素材。想像的物件要在圖說標明為示意圖。引線採斜線接水平托線，意義用文字重述，縮小時仍可讀。
- 案例翻頁由讀者操作，先顯示物件，再顯示引線。把當前篇號和總數同時呈現。閱讀內容不可依賴動畫或計時。
- 服務項目使用原生 `details`，標題摘要在收合時也可閱讀。
- [案例與長文](../../examples/work/index.html)提供索引和轉介範例。章節導覽見[窄欄與寬頁](../../components/chapter-nav/chapter-nav.html)。

## 插圖與初談

編號指出圖上的部位，旁邊要有等價的文字說明或按鈕。初談並讀雙方的觀察，使用[故事索引](../../components/story-switch/story-switch.prompt.md)切換主題。

服務內容依 [content/services.md](../../content/services.md)。示意人物、對話和工作細節須清楚標明。引用真實合作內容前先查證與取得同意。
