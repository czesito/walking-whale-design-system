# Walking Whale　設計系統合併確認 16

[手機下載單檔 HTML](../ww-cis-review-16.zip) · [HTML 原檔](../ww-cis-review-16.html) · [候選原始碼 ZIP](../ww-cis-source-16.zip)

這是設計分支的交付檢查點。品牌思想與個性採用[品牌核心](../../../content/brand.md)及[語氣](../../../content/voice.md)。回覆只處理這份設計系統候選版的合併決定。開啟、勾選、複製或下載檔案都不會自行變更分支。

## 確認範圍

- 目標為 `czesito/walking-whale-design-system`。對照的 `main` 為 `7e31e31839f31f13d1e1bfff9953ce26f4669d3b`。
- 合併候選包有 502 份檔案。保留 243 個現行檔案路徑和全部 7 個既有套件匯出入口。`main` 根目錄的變更日誌、20 份決策文件和一份範圍規格留在既有歷史中。完整的移出清單見 [candidate.json](candidate.json)。
- 交付只取用核准的候選檔案樹。分支上的 `proposals/`、訪談、比較稿和校樣產生工具留在這個分支。候選版另把校樣專屬樣式與網頁驗證器的問卷入口分離，重新產生所有受影響的檔案及素材包。
- 簡報版型、功能和原版字體保留。這一版只更新其中的品牌示例。樣板後續處置與公司官網的設計、文案、實作、客服分開處理。
- 原始碼包的 SHA-256 為 `a4f5100642a2ae5dc56a97da57f0a26bf1133c1c550e5fd676e1049730fa3729`。檔案內容清單的摘要在 `candidate.json` 的 `payload` 欄位。這份資料只對應上述版本，不能直接將設計分支的整棵檔案樹併入正式版。

## 驗證

在原始碼包解壓縮後的根目錄，使用 Node.js 20 以上執行 `npm run check` 和 `npm run site`。從 [examples/work/](../../../examples/work/README.md) 試用文章索引、案例、核對與交接、元件手冊和文件。瀏覽器驗證使用 Chrome 與 WebKit，視窗寬 320、390、768 和 1280 px。

從設計分支驗證本次交付時，於本目錄執行下列命令。`source.py` 只讀 Git 物件，輸出到儲存庫以外的新目錄。下列 `OUT` 代表空白的外部工作區路徑。需要 Python 3.10 以上、resvg-py 0.5.0 與 Node.js。互動檢查另需 Python Playwright、Chrome 與 WebKit。下載的單檔已內嵌字型與授權。

```sh
python source.py OUT/current
python verify.py OUT/current
node build.mjs --check
python package.py --check
node test-model.mjs
python test.py
```

打包工具從指定提交產生檔案清單，獨立目錄內保留 `candidate.json`、`inventory.json` 與 ZIP。請一併比對 `payload` 和原始碼包的摘要。若目標分支已有新提交，先重新核對範圍。提交至 `main` 會觸發設計系統本身的 Pages 工作流程。
