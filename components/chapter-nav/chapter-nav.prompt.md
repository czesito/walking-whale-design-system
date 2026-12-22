# 章節導覽

適合需要在章節間來回的公司首頁、長文或提案。採用 [A 潮線](../../decisions/DR-027-chapter-navigation.md)。[中英範例](chapter-nav.html)可直接開啟。

## 組裝

1. 載入 `css/reading-fonts.css`、`dist/ww.css`，在頁尾載入 `dist/ww.js`。複製範例中的 `header`，保留 `data-ww-chapters`。一頁有多組時，分別給對話框、觸發按鈕和頁內錨點相符且唯一的識別碼。
2. 在 `.ww-chapters__links` 放一份章節連結。`data-ww-surface` 是選用的第一個連結，只放在側欄，編為 00。其餘從 01 起算。`data-ww-here` 定義目前位置的短提示。以 `aria-current="location"` 指出章節。需要依捲動位置選章，可以在頁首加 `data-ww-track`。
3. 一般頁面使用 `ww-chapters`，需要固定時加 `ww-chapters--sticky`，深色底加 `ww-chapters--dark` 並換用珍珠白的圖檔。側欄本體維持珍珠白。章名就寫在連結裡，別在按鈕旁重複一份清單。
4. 首頁在封面與頁尾使用完整主標誌。重複導覽可用 `assets/mark/walking-whale-navigation-abyss.svg` 或 `-pearl.svg` 的鯨骨回頂連結。這個圖檔只供導覽。保護區和主標誌用法見[識別規範](../../foundations/logo.md)。
5. 寬度超過 1024 px、章名都能排在一行且主要指標精細時顯示整排連結。主要指標為觸控、欄寬至多 1024 px 或文字放不下，都會使用右上角選單。窄螢幕改成寬螢幕時收起側欄，焦點回到目前章節的連結。沒有 JavaScript 時讓章名換行，仍可直接使用。

## 互動

- 觸發按鈕包含 `aria-expanded`、`aria-controls` 和 `aria-haspopup="dialog"`。關閉按鈕、向右滑、點外側及 Esc 都可回到原位。對話框開啟時，焦點留在裡面。點頁內連結後，焦點移到目標段落。
- 從右展開 580 毫秒，收回 315 毫秒，選章收合 235 毫秒。遵從減少動態偏好。頁面有暫停功能時，在外層設定 `data-paused`。
- 自訂捲動的頁面可監聽 `ww:navigate`。`detail` 內含 `link`、`target` 和 `drawer`。呼叫 `preventDefault()` 後，接手定位、焦點與目前章節。一般連結不需設定。
