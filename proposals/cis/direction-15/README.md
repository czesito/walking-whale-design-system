# Walking Whale　品牌共識 15

[手機下載單檔 HTML](../ww-cis-review-15.zip) · [HTML 原檔](../ww-cis-review-15.html)

這份閱讀稿整理品牌的出發點、合作判斷與個性。八段內容分別標示命名事實、已確認的說法和設計者的理解。接著用三個假設情境檢查這些理解如何影響選擇。最後一頁分開列出對外主張、定位、工作內容、品牌簽名與內部工作原則。

## 閱讀和回覆

- 從「目錄」可以看每段的重點。整份相符時，按「填答」選第一項就完成。
- 讀到想修的地方，按「圈選修正」，把建議寫在原段旁。這也會選取相應的修正項目。回覆頁可以調整圈選與備註。
- 如果內容成立，但需要把另一件事說得更重，選擇「我會把另一件事放在最前面」。可以只改重心，也能同時修正內容。
- 草稿只留在開啟的頁面。請在關閉前檢視回覆，將文字複製回原對話。合併另行決定，官網文案留到合併後再逐段討論。

## 維護

內容在 [chapters.mjs](chapters.mjs)，問題與條件在 [choices.js](choices.js)。頁面套用[繁中網頁排印](../../../foundations/typography.md#繁體中文網頁)，以源流明體「月」TW Medium 排標題，思源宋體排正文，思源黑體排操作文字。兩張圖版沿用設計系統圖稿。HTML 已內嵌此稿所需的字形和授權文字，讀者自行輸入的內容可使用裝置後備字型。

在設計系統根目錄執行以下檢查。瀏覽器測試使用 Python Playwright、Chrome 與 WebKit，直接開啟本機 HTML。

```sh
npm run build
node proposals/cis/direction-15/build.mjs
python proposals/cis/direction-15/package.py
node proposals/cis/direction-15/build.mjs --check
node proposals/cis/direction-15/test-model.mjs
python proposals/cis/direction-15/package.py --check
python proposals/cis/direction-15/test.py
```

調整文字後若增加新字，先執行 `python proposals/cis/interactions-14/fonts.py <外部快取目錄> proposals/cis/direction-15/text.mjs`。字型來源採固定版本，下載檔案經摘要檢查。一般網頁使用[網頁元件包](../../../assets/downloads/Walking-Whale-Web.zip)裡的字型範圍。
