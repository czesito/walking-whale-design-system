# Walking Whale　共用元件與插圖配色 08

[三份離線 HTML](../ww-cis-system-08.zip) · [五款插圖對照](inks.png) · [40 秒手機操作預覽](tour.mp4) · [元件原始檔與範例](../../../assets/downloads/Walking-Whale-Components-08.zip) · [設計決策](../../../decisions/DR-027-chapter-navigation.md)

## 用手機試看

下載校樣 ZIP 後解壓縮，分別在能執行 JavaScript 的瀏覽器裡開 HTML。三份檔案各自包含圖、字體、樣式和程式，無須連線或啟動服務。部分檔案預覽器只能讀到靜態文字，可以先看影片和插圖總表。

| 開啟的檔案 | 可以試什麼 |
| --- | --- |
| [Illustrations](../ww-cis-illustrations-08.html) | 中文校樣。點第一題的「放回版面看」，在同一處比較 07、建議搭配和試色。選一款起點，只改想分開看的地方。 |
| [Homepage](../ww-cis-home-08.html) | 英文首頁。保留 07 用色，改用三件共用元件。試試右上角 Menu、不同情境的初談和七個案例。 |
| [Components](../ww-cis-components-08.html) | 元件手冊。在寬桌機可主動縮窄範例。用鍵盤切換情境，再展開說明複製 HTML。 |

## 先看色彩

海洋剖面、五種生物、三個初談圖示與交會線、七個案例操作沿用既有圖稿。切換時只改圖裡的顏色。原本的珍珠白、深藍閱讀區、標誌、排印、綠色狀態和選中底線都保留。這份問卷的 P0 到 P4 是本輪試色代號。圖版畫法仍沿用 [P2 留隙](../../../foundations/visual-language.md)。

<img src="inks.png" alt="從原印、雙藍、銅橘、藍橘到手彩的插圖比較" width="960">

| 代號 | 觀察重點 |
| --- | --- |
| P0 原印 | 保留原稿的深淺順序，作為其他四款的共同基準。 |
| P1 雙藍 | 用亮藍和靛藍拉開前後。建議先用在案例的操作位置，免得暖色讓人以為發生錯誤。 |
| P2 銅橘 | 在帆、音符或席位上加少量暖色。建議先看海洋剖面和初談的小圖。 |
| P3 藍橘 | 冷色刻出紋理，暖色指出不同物種的特徵。建議先試人物替代圖。 |
| P4 手彩 | 讓海床、翅膜和殼室有較大面積的色彩，拿來比較哪裡開始搶過線條或文字。 |

- 左右拖圖分辨原印和試色。鍵盤可用滑桿。「放大」可切換兩倍和三倍，以觸控或滑鼠平移，改用下方滑桿比色。
- 「採用建議的四區搭配」一次套入上述建議。第二題決定要重看哪幾區。「整套維持原印」略過其餘配色題。總共 3 到 10 題，皆可跳答。
- 「合樣」只看有效選擇。待定區會明確標記。上一題改選後，不相關的回答先收起來，舊備註須再確認。回覆只放在這份文件的記憶體中。關閉或重整前請複製文字，貼回原對話。

## 三件共用元件

| 元件 | 這輪採用的用法 |
| --- | --- |
| [章節導覽](../../../components/chapter-nav/chapter-nav.prompt.md) | 一份章名。寬桌機整列，平板和窄欄從右上角開 A 潮線。元件寬度以 1024 CSS px 為試用界線，還會考慮主要指標和章名是否排得下。 |
| [故事切換](../../../components/story-switch/story-switch.prompt.md) | 可以由服務直接進入初談，三段虛構故事能換讀、接續和重讀。可用左右方向鍵、Home 和 End。 |
| [案例標籤](../../../components/project-meta/project-meta.prompt.md) | 編號、行業、任務。閱讀標籤維持靜態。操作留在案例圖版。 |

使用元件素材包時請保留相對目錄。開啟 `index.html` 可看連到實際樣式和程式的手冊，另有三份獨立中英結構範例。官網目前只校英文。中文範例只用來檢查結構與換行，中文正式排印留待單獨校對。

首頁為離線提案。使用前一輪公開內容與虛構示例，對話在頁面內示範，沒有接上線上客服、資料庫或送件服務。實際案例的介面細節仍需在正式上線前逐案確認。拍攝影片使用瀏覽器操作同一批 HTML，時鐘、觸點與轉場只用於錄影。

## 重建

從儲存庫根目錄執行。網頁建置需 Node.js 20 以上，打包採 Python 3。瀏覽器測試與圖版輸出使用 Python Playwright、Chrome 和 WebKit，影片另用 FFmpeg。

```sh
npm run build
node proposals/cis/system-08/build.mjs
node proposals/cis/system-08/test.mjs
python proposals/cis/system-08/test.py
python proposals/cis/system-08/package.py --overview
python proposals/cis/system-08/film.py
npm run check
python proposals/cis/system-08/package.py --check
```

- 只改首頁時可以在 `build.mjs` 後加 `--site`。三份單檔的輸出一致性用 `--check` 驗證。
- `test.mjs` 驗證分支、改答、進度、備註與輸出。可選傳入外部問卷計算程式的路徑，另做內容比對。
- `test.py` 可以用 `--site`、`--review`、`--guide` 和 `--kit` 指向已解壓的交付物。`--quick` 用於下載後的快速複驗。`--only` 可單獨檢查一組行為。
- [第 07 輪](../home-07/README.md)保留五款選單的原始比較。第 03 輪仍依當時的 41 件清單產生歷史題目。
