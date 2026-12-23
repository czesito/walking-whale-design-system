# Walking Whale　繁中網頁與共用互動 14

[試字、試按與填答](../ww-cis-review-14.zip) · [完整網頁校樣](../ww-cis-hant-14.zip) · [網頁元件包](../../../assets/downloads/Walking-Whale-Web.zip)

**採用結果**　繁中網頁採 A 源流明體「月」TW Medium 與本輪共用互動。見[排印規範](../../../foundations/typography.md#繁體中文網頁)和[互動規範](../../../foundations/motion.md)。網頁文案另議。

本目錄是設計系統的校樣。兩個網頁壓縮檔各有一個可離線開啟的 HTML。對話使用預寫回應，課表、查詢和排桌是操作示例。關閉檔案後不保留輸入。直接聯絡只會開啟郵件程式，信中不會帶入對話。這份回覆只確認排印和共用互動。

## 怎麼看

1. 想先看沒有工具列的版本，開啟 `ww-cis-hant-14.html`。從水面往下讀，試試服務剖面和初談索引，再讀「按下確認之前」。英文主標誌保持原樣，中文品牌名放在頁尾。
2. 在 `ww-cis-review-14.html` 上方切換 A、B、C。按「試按」可放大看「見」的筆畫、比較正色與反白、試按鈕、暫停或重播動態。點任何一款字回到原處，切換不會替您作答。
3. 同意整體搭配時，按「填答」選一款字，再按「看回覆」和「複製回覆」。需要調整才展開相關問題。可留備註、回去改選或手動全選。請在關閉檔案前複製。
4. 要核對某一項，從「試按」進入「清單」。可搜尋 33 個元件和 11 個頁面模式，展開用途與來源路徑。元件包的 README 另有 44 個可編輯的 HTML 入口。

## 排印提案

首頁上方的兩行只說明替誰工作、提供什麼服務。入水後才讀到「先與人同行，再著手系統」。推薦 A 的理由是筆畫收尾清楚，和英文標誌的刻字感接得上。正文、圖說、留白與圖稿固定，切換時只更動標題用字。

| 款式 | 標題 | 觀察位置 |
|---|---|---|
| A | [源流明體「月」](https://github.com/ButTaiwan/genryu-font) TW Medium | 水面短標和深藍底的大字，注意收筆 |
| B | [Noto Serif TC](https://github.com/google/fonts/tree/main/ofl/notoseriftc) 500 | 章名接正文，單看字級與字重的差異 |
| C | [源雲明體「月」](https://github.com/ButTaiwan/genwan-font) TW Medium | 放大筆畫交會處，再看手機的小標題 |

正文採 Noto Serif TC 400，17 px、行高 1.85、每行最寬 34 em。工具與圖說採 [Noto Sans TC](https://github.com/google/fonts/tree/main/ofl/notosanstc)，英文標題、正文及索引沿用 Marcellus、Libre Baskerville 和 IBM Plex Mono。校樣提供所需的繁中字形子集與 OFL 授權。正式長文、姓名與其他動態內容需要完整字集或系統後備字型。

## 試一次工作

在「案例片段」打開課表，篩選「剩一位」，先替兩位暫留，再改成一位。核對中連按不會多留一位。可復原，也可以在「試試中斷和名額衝突」選擇例外，再看原紀錄和剩餘名額。

- [操作規範](../../../foundations/applications.md) · [時間與暫停](../../../foundations/motion.md) · [中英文排印](../../../foundations/typography.md)
- 一般動作用分筆箭頭，確認用落款，內文連結有底線。工具欄位的提示留在原處。分筆與勾慢收，結果可以立即操作。
- 寬稿排出全部章名。窄稿用右上角的素頁，頁首只留關閉，當前章名加底線。長文不自動輪播，初談的示範輪播第一次操作就停止。
- [網頁樣式](../../../css/web.css)與[校樣工具列](../../../css/guide.css)獨立於共用元件。`build.mjs` 僅將這兩份樣式加入需要的單檔，不會加入簡報或一般元件包。

## 從設計系統根目錄重建

```sh
npm run build
node proposals/cis/interactions-14/build.mjs
python proposals/cis/interactions-14/package.py
python tools/web/package.py
npm run check
node proposals/cis/interactions-14/build.mjs --check
node proposals/cis/interactions-14/test-model.mjs
python proposals/cis/interactions-14/package.py --check
python tools/web/package.py --check
python proposals/cis/interactions-14/test.py
```

一般重建使用隨附字形。文案增添新字時，先用裝有 fontTools 和 Brotli 的 Python 執行 `python proposals/cis/interactions-14/fonts.py <外部快取目錄>`。原始字檔依固定版本與 SHA-256 檢查，快取放在儲存庫外。瀏覽器檢查使用 Python Playwright、Chrome 和 WebKit，直接開啟本地 HTML。共用元件包的 `css/fonts.css` 可從 Google Fonts 載入字型，與兩個全離線校樣分開。
