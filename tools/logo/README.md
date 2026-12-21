# Logo 產生工具

[DR-021](../../decisions/DR-021-b5-g3.md) 的唯一母檔為 [walking-whale-logo.svg](../../assets/source/walking-whale-logo.svg)。核准的檔案已包含英文字樣外框，由同一份圖稿產生各色版與骨架圖版。

## 一般更新

在 repo 根目錄使用 Python 3.10 以上。預設只更新直式主標誌的 SVG、圖版使用的骨架 SVG 和 `assets/manifest.json`，不需字型。`--check` 只比對，不寫檔。

```sh
python tools/logo/build_logo.py
python tools/logo/build_logo.py --check
python tools/logo/approval_v2.py
```

需要透明 PNG 時，另裝下列套件。交付版使用相同版本，方便重現輸出。

```sh
python -m pip install resvg-py==0.5.0
python tools/logo/build_logo.py --png
python tools/logo/build_logo.py --png --check
npm run build
npm run check
```

`--png` 會同步更新寬 1600px 的深藍、珍珠白和純黑檔案。`npm run build` 會把主標誌與骨架放進兩份自帶圖稿的範例簡報。

## 核對

1. `build_logo.py` 會比對母檔的 SHA-256。新的定稿經確認後，才更換母檔與 `APPROVED` 的值，並核對骨架裁切範圍及簡報的 viewBox。
2. 用瀏覽器開啟 `specimens/index.html` 的 Logo 區塊，以及 `dist/deck-en.html` 和 `dist/deck-zh.html`。檢查淺底、深底、頁角、封面與結尾，尤其是英文襯線和尾尖。
3. 黑白表頭請按 [Logo 規格](../../foundations/logo.md) 試印。

## 定稿交付

[離線下載頁](../../proposals/logo/ww-logo-final-v2.html) 和 [完整 ZIP](../../assets/downloads/Walking-Whale-Logo-v2.zip) 記錄同一次定稿。兩份交付檔保留原樣，日常建置不會覆寫。下載頁內的 ZIP 與獨立檔案相同。包內 SVG 與對應的正式 SVG 相同，PNG 寬 3200px，印刷版 PDF 的圖文寬 76 mm，只使用黑版。另附 76 和 88 mm 兩種尺寸的 A4 試印頁。

`approval_v2.py` 核對確認頁的 SHA-256、鯨骨路徑與每個字的精確座標。歷史校樣 01 至 03 改讀[封存的第一版](../../proposals/logo/ww-logo-reference-v1.svg)，避免以新版反覆套用放大及放平的調整。

若需重建第二版交付包，先完成一般更新，再執行以下命令。所有圖稿來自固定的第二版母檔，A4 試印頁的說明文字使用庫內的授權字型。

```sh
python -m pip install resvg-py==0.5.0 fonttools==4.61.1 brotli pypdf==6.12.2 reportlab==5.1.3
python tools/logo/release_v2.py
python tools/logo/release_v2.py --check
node scripts/validate-output.mjs proposals/logo/ww-logo-final-v2.html
node scripts/copy-lint.mjs proposals/logo/ww-logo-final-v2.html
```

## 舊檔相容

原有的兩個向量 `walking_whale_icon.svg` 與 `walking_whale_icon_curled.svg` 留給 DR-010 的舊輸出。一般更新不會改寫這些檔案、橫式標誌或 icon。

只有維護舊檔時才使用原本的兩組字型參數。此模式會另外重建中英文橫式檔案與 curled icon 的 SVG。`--cjk-font` 可以重複傳入子集。字型各依其 SIL OFL 授權使用，不放進 repo。

```sh
python -m pip install fonttools brotli uharfbuzz resvg-py==0.5.0
python -B tools/logo/build_logo.py --latin-font path/to/CormorantGaramond-SemiBold.ttf --cjk-font path/to/NotoSerifTC-SemiBold.otf --png
```
