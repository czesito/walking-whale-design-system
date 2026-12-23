# Logo 產生工具

英文主標誌的母檔為 [walking-whale-logo.svg](../../assets/source/walking-whale-logo.svg)。核准的檔案已包含英文字樣外框，由同一份圖稿產生各色版與骨架圖版。

頭像和分頁共用 [B13 × D10 母檔](../../assets/source/walking-whale-footfall.svg)。兩份母檔分開核對。

## 一般更新

在 repo 根目錄使用 Python 3.10 以上。預設更新主標誌、骨架圖版、小圖的 SVG 及 `assets/manifest.json`，不需字型。`--check` 只比對，不寫檔。

```sh
python tools/logo/build_logo.py
python tools/logo/build_logo.py --check
```

需要透明 PNG 時，另裝下列套件。交付版使用相同版本，方便重現輸出。

```sh
python -m pip install resvg-py==0.5.0
python tools/logo/build_logo.py --png
python tools/logo/build_logo.py --png --check
npm run build
npm run check
```

`--png` 會同步更新主標誌寬 1600 px 的深藍、珍珠白和純黑檔案，以及小圖的 PNG 和 ICO。`npm run build` 會把主標誌與骨架放進兩份自帶圖稿的範例簡報，並重建小圖取用頁。

## 核對

1. `build_logo.py` 會比對母檔的 SHA-256。新的定稿經確認後，才更換母檔與 `APPROVED` 的值，並核對骨架裁切範圍及簡報的 viewBox。
2. 用瀏覽器開啟 `specimens/index.html` 的 Logo 區塊，以及 `dist/deck-en.html` 和 `dist/deck-zh.html`。檢查淺底、深底、頁角、封面與結尾，尤其是英文襯線和尾尖。
3. 黑白表頭請按 [Logo 規格](../../foundations/logo.md) 試印。

## 共用小圖交付

完成一般更新後，從根目錄執行下列命令。包內的 `index.html` 和[小圖取用頁](../../specimens/brand-icon.html)相同。`--preview` 輸出正色和反白的圖版。瀏覽器測試使用 Python Playwright、Chrome、Playwright WebKit 及 Pillow。

```sh
python tools/icon/package.py --preview
python tools/icon/package.py --check
python tools/icon/test.py
```

## 主標誌交付

[主標誌素材包](../../assets/downloads/Walking-Whale-Logo-v2.zip)提供與母檔相符的 SVG、寬 3200 px 的透明 PNG、圖文寬 76 mm 的單黑 PDF，以及 76 和 88 mm 的 A4 試印頁。日常建置不會覆寫印刷交付檔。更新時須另行核對各色版的路徑、字距、尺寸與印刷色版。

## 橫式標誌的相容輸出

原有的兩個向量 `walking_whale_icon.svg` 與 `walking_whale_icon_curled.svg` 是橫式輸出所需的來源。一般更新不會改寫這些檔案或橫式標誌。

只有維護舊檔時才使用原本的兩組字型參數。此模式會另外重建中英文橫式檔案。小圖始終從新母檔產生。`--cjk-font` 可以重複傳入子集。字型各依其 SIL OFL 授權使用，不放進 repo。

```sh
python -m pip install fonttools brotli uharfbuzz resvg-py==0.5.0
python -B tools/logo/build_logo.py --latin-font path/to/CormorantGaramond-SemiBold.ttf --cjk-font path/to/NotoSerifTC-SemiBold.otf --png
```
