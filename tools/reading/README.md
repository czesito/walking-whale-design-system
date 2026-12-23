# 英文閱讀排印

兩個色版都從 [reading-en.html](../../components/prose/reading-en.html) 產生。一般文章可直接依 [USAGE.md](USAGE.md) 替換內容。下列步驟供更新設計系統的範例與下載包時使用。

在儲存庫根目錄執行。建置使用 Node.js，打包只用 Python 標準函式庫。瀏覽器比對需要 Python Playwright、Chrome 和 WebKit。

```sh
npm run build
npm run check
python tools/reading/package.py
python tools/reading/package.py --check
python tools/reading/test.py
```

- `specimens/reading-en.html` 與 `specimens/reading-en-reverse.html` 使用相對路徑載入同一份字型和樣式。
- `assets/downloads/Walking-Whale-English-Reading-v1.zip` 內有兩份獨立 HTML。每份各自內嵌一個色版的標誌、樣式表、字型與授權文字，沒有填答控制項。
- `assets/downloads/Walking-Whale-English-Reading-source-v1.zip` 保留可編輯 HTML、CSS、設計數值、SVG、字型和授權文件。解壓縮後從 `specimens/` 開啟。
- 以可編輯原稿為基準，核對正色、反白和離線版本的文字、排印與字型載入。
