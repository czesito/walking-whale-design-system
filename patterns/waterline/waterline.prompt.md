# 水面留白 Waterline

使用場合為對外首頁、章節封面、分享圖與短片署名。保留一側完整紙面給標題與敘述，另一側由水線帶出主體。正式標誌放在水線之外。

- `ww-waterline` 是裁切框。`ww-waterline__body` 保留實際可選取文字，`ww-waterline__art` 內是無文字的 SVG。窄螢幕會讓圖像移到文字下方。
- 可直接使用靜態範例，也可在組頁時呼叫 [surface.mjs](surface.mjs) 的 `surface({src, animate: true})`。`src` 是可信的圖片網址或 data URI。使用 3∶2 橫向圖，主體在中段靠上。圖片應為裝飾，另在正文說明有意義的內容。
- 需要一次開場時在外框加入 `data-ww-tide`，在動作區放 `playback()`，於頁尾載入 [opening.js](opening.js)。總長 3.8 秒，支援暫停、繼續、重播與減少動態偏好。無腳本直接顯示定格。
- 分享圖用 `ww-waterline--share` 或 `ww-waterline--square`。輸出前確認字型已載入、主體和標誌留白完整。深色版使用 `ww-waterline--night` 和 Pearl 標誌。
- `ww-waterline__signal` 在插圖中使用銅橘，深底文字和影片焦點用珍珠白。繁中頁面加 `ww-hant`，以 `ww-hant__phrase` 保留語意換行。
- [靜態範例](waterline.html)展示水線取景，依閱讀任務決定是否使用。
