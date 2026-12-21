# Walking Whale · 官網與數位識別打樣 01

先看[手機短片](motion/Walking-Whale-Mobile.mp4)，或下載[單檔回看](../ww-cis-digital-review-v1.zip)。解壓後用瀏覽器開啟 HTML，就能試用網站、比較兩種動態、逐題勾選並複製回覆。檔案不會傳送或保存答案，關閉前請先複製。

[完整素材包](../ww-cis-digital-v1.zip)解壓後從 `START.html` 開始。官網樣稿、片尾和回看單都可以獨立使用。導覽頁會從同一份資料夾載入圖檔和影片，請保留相對位置。

## 這一版要看什麼

主視覺沿用水面留白。水線在第一次進站時分開，讓版畫露出來。畫面留白的一側是能選取、能放大的文字。日常用珍珠白和深藍，Biolum 只放在少數引導視線的細節上。

- **首頁**使用英文定稿標誌和品牌主張。第一段提及電子零件與家族典藏，讓讀者先知道團隊做的是什麼。桌面讓水線接到頁首，手機讓線條從右邊進入。
- **動態**的預設版本在 3.8 秒後停在鯨首。回看單另有 5.2 秒的版本，鯨短暫出現後收回水線。兩版皆可暫停與重播，依裝置的減少動態偏好直接顯示最後一幀。
- **案例**由讀者左右翻頁，支援按鈕、觸控滑動與方向鍵。晶片、摺紙和線裝書有各自的輪廓，線條的節奏延續標誌中的肋骨。先出現圖版，再依序顯示觀察點、引線和圖說。
- **文章**用虛構的訂位情境〈A table for six〉示範長文、章節定位和圖解切換。試著從訂位紀錄切到現場確認，看看系統知道了什麼，還缺了什麼。
- **影片署名**保持標誌原樣，用水線揭開深藍色的最後一幕。HTML 可點擊重播。MP4 以每秒 30 幀輸出，無音軌。

這是設計分支上的互動樣稿，正式官網尚未更新。小尺寸識別另案處理。

## 檔案

| 用途 | 入口 |
|---|---|
| 單檔英文網站 | [ww-cis-digital-v1.html](../ww-cis-digital-v1.html) |
| 單檔中文回看與試播 | [ww-cis-digital-review-v1.html](../ww-cis-digital-review-v1.html) |
| 素材導覽 | [ww-cis-digital-guide-v1.html](../ww-cis-digital-guide-v1.html) |
| 12.5 秒網站實錄 | [手機 780 × 1688](motion/Walking-Whale-Mobile.mp4) · [桌面 1440 × 810](motion/Walking-Whale-Desktop.mp4) |
| 3 秒影片署名 | [HTML](motion/Walking-Whale-Signature.html) · [MP4 1920 × 1080](motion/Walking-Whale-Signature.mp4) |
| 6 組橫圖與方圖 | [PNG](sharing/) · [英文標題、檔名與替代文字](sharing/metadata.json) |
| 4 張版畫 | [來源及完整提示詞](Illustrations.md) · [WebP](plates/) |
| 設計系統 | [水面留白](../../../patterns/waterline/) · [案例圖版](../../../patterns/folio/) |

## 編輯和重建

可直接修改 `page.html`、`index.html`、`notes.html`、`footer.html` 和 `signature.html`。案例放在 `work.mjs`，餐桌圖在 `table.mjs`，分享圖在 `share.mjs`，導覽頁在 `guide.mjs`。`browser.js` 處理翻頁、閱讀和複製。`patterns/waterline/surface.mjs` 產生向量曲線，`opening.js` 控制播放。

正式設計系統以 Node 20 以上建置。在完整 repo 根目錄，修改版型後先執行 `npm run build` 和 `npm run check`。下載版附上相同的 `dist/ww.css`、`dist/ww.js`、版型、固定色標誌與驗證工具，可直接從下一段重建網站。回到完整 repo 再修改共用 CSS 並重新建置。

```sh
node proposals/cis/digital-01/build.mjs
node proposals/cis/digital-01/review/build.mjs
node proposals/cis/digital-01/build.mjs --check
node proposals/cis/digital-01/review/build.mjs --check
```

需要更換圖檔或影片時，可用 Python 3.10 以上、Playwright、Chromium 和 FFmpeg 重新輸出。下列指令從 repo 根目錄執行。若使用已安裝的 Chrome，在 Python 指令後加上 `--channel chrome`。分享圖用暫存目錄內的 HTML 產生，每一款單獨排版。

```sh
node proposals/cis/digital-01/build.mjs --share _site/share-proofs
python proposals/cis/digital-01/export.py --share _site/share-proofs --review --motion Mobile Desktop Signature
node proposals/cis/digital-01/review/build.mjs
python proposals/cis/digital-01/test.py
python proposals/cis/digital-01/test.py --webkit
python proposals/cis/digital-01/package.py
```

## 內容與使用

三個專案的公開範圍來自 [Walking Whale 官網](https://walking-whales.com/)。競賽名稱參考 [TISDC 官方網站](https://www.tisdc.org/en/)。頁內的設計提問由本次樣稿撰寫。所有版畫均標示為 AI 示意圖。未使用客戶私有文件、真實對話或實物照片。

離線版用錨點切換頁面。上線時，需讓每篇文章和案例有獨立網址，按 `sharing/metadata.json` 對應實際發布的預覽圖與替代文字。請先移除樣稿的 `noindex` 設定，再發布已批准的正式內容。

字體來自 Cormorant Garamond、Source Serif 4、Inter 和 IBM Plex Mono。前三者採用拉丁字集，保留正式斜體。字體授權隨附於 [fonts](fonts/) 和內嵌字型的頁面中。品牌圖稿沿用[原本的商標使用範圍](../../../TRADEMARKS.md)。
