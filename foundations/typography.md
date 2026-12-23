# 字體

## 英文閱讀排印

英文文章、案例與長篇說明採用 [DR-022](../decisions/DR-022-english-reading.md) 核准的合樣 02。可下載[離線閱讀版](../assets/downloads/Walking-Whale-English-Reading-v1.zip)或[可編輯素材包](../assets/downloads/Walking-Whale-English-Reading-source-v1.zip)。[珍珠白底](../specimens/reading-en.html)與[深藍反白](../specimens/reading-en-reverse.html)均由[同一份原稿](../components/prose/reading-en.html)產生。

下表以瀏覽器根字級 16 px 為例。文章外框寬 448 px 以下用窄版，896 px 以上用寬版。中間連續變化，表中的中版是外框 672 px 時的數值。行高為字級的倍數。

| 角色 | 字體與字重 | 窄版 px | 中版 px | 寬版 px | 行高 | 字距 em |
|---|---|---:|---:|---:|---:|---:|
| 扉頁大字 | Marcellus 400 | 42 | 53 | 64 | 1.10 | −0.01 |
| 篇名 h1 | Marcellus 400 | 34 | 41 | 48 | 1.18 | 0 |
| 章名 h2 | Marcellus 400 | 26 | 30 | 34 | 1.18 | 0 |
| 小節 h3 | Marcellus 400 | 21 | 23 | 25 | 1.18 | 0 |
| 導言 | Libre Baskerville 400 | 19 | 19 | 19 | 1.46 | 0 |
| 正文 | Libre Baskerville 400 | 17 | 17 | 17 | 1.62 | 0 |
| 段首小標 | Libre Baskerville 600 | 17 | 17 | 17 | 1.62 | 0 |
| 獨立書摘 | Libre Baskerville 400 | 22 | 23.5 | 25 | 1.36 | 0 |
| 題前編號 | IBM Plex Mono 400 | 13 | 13 | 13 | 1.40 | +0.06 |
| 題前分類 | IBM Plex Mono 400 | 13 | 13 | 13 | 1.40 | +0.14 |
| 圖號與日期 | IBM Plex Mono 400 | 13 | 13 | 13 | 1.40 | 0 |
| 圖說 | Inter 400 | 14 | 14 | 14 | 1.48 | 0 |

### 用字與留白

- 短標、長標和正文共用左起線。以 `ww-reading__phrase` 標示詞組，詞組間保留空格。能排成一行時維持整行，窄欄優先在詞組之間換行。
- 主張中的 people 使用潮藍正體。正文強調使用 Libre Baskerville Italic 400。第四層標題與段落第一行相接。
- 篇名下方留 20 px。章名前 36 px、後 12 px。連續段落相隔 1 em（17 px），正文最寬 52 ch（隨附字型約 631 px）。
- 編號與大寫分類放在篇名之前，兩者分別設定字距。圖號與日期同一行，圖說另起一行。
- 珍珠白底用深藍主字、潮藍次要字與骨色細線。深藍底的字和標誌用珍珠白。標誌遵循[主標誌規格](logo.md)。

### 套用

```html
<link rel="stylesheet" href="css/reading-fonts.css">
<link rel="stylesheet" href="dist/ww.css">
<article class="ww-reading" lang="en">
  <p class="ww-kicker"><span class="ww-kicker__no">No. 02</span>Field notes</p>
  <h1><span class="ww-reading__phrase">A note</span> <span class="ww-reading__phrase">in the margin</span></h1>
  <div class="ww-prose">
    <p class="ww-lede">Two books share a title, an author, and a shelf.</p>
    <h2>The second copy</h2>
    <p>The librarian sets both books on the desk.</p>
  </div>
</article>
```

樣式表放在頁面的 `head`，文章放在 `body`。保留 `css/reading-fonts.css` 到 `assets/fonts/reading/` 的相對位置。這四套字型和授權文字隨檔提供。數值見 [`reading` 群組](../tokens/tokens.json)，結構見[文章排版](../components/prose/prose.prompt.md)。

## 繁體中文網頁

從[中英排印範例](../components/type/type.html)取用 `sample-zh`。中文整頁或文章外層同時標示 `lang="zh-Hant"` 與 `ww-hant`。標題保留語意停頓，正文優先讓讀者辨明主詞、動作和例外。頁首保留英文主標誌，頁尾再以小字署中文名。

| 用途 | Class | 字級 px | 行高 | 字距 em |
|---|---|---:|---:|---:|
| 扉頁大字 | `ww-hant__display` | 36–60 | 1.28 | 0.035 |
| 篇名 | `ww-hant__title` | 30–44 | 1.34 | 0.035 |
| 章名 | `ww-hant__heading` | 24–32 | 1.34 | 0.035 |
| 小節 | `ww-hant__sub` | 20–24 | 1.34 | 0.035 |
| 導言 | `ww-hant__lead` | 19 | 1.66 | 0.015 |
| 正文 | `ww-hant__prose` | 17 | 1.85 | 0.02 |
| 圖說與註解 | `ww-hant__note` | 14 | 1.62 | 0.015 |
| 類別 | `ww-hant__label` | 14 | 1.55 | 0.09 |
| 索引與日期 | `ww-hant__no` | 13 | 1.48 | 0.06 |

- 繁中網頁標題採[源流明體「月」](https://github.com/ButTaiwan/genryu-font) TW Medium，字重 500。內嵌西文使用 Marcellus。正文用 Noto Serif TC 400，操作文字和圖說用 Noto Sans TC，索引用 IBM Plex Mono。數值見 [hant](../tokens/tokens.json)，樣式見 [type.css](../components/type/type.css)。
- 正文最寬 34 em，段間 1 em。章名前後留 36 和 12 px。中文標題不加句號，標點用全形。優先在詞組之間斷行，必要時用 `ww-hant__phrase` 包住一個短詞組。窄欄或放大時仍允許長詞組換行。
- 中文強調維持正體。產品名稱如 LINE 或 WhatsApp 用 `<span lang="en">`，前後留半形空格。中文正文內的英文用 Libre Baskerville 0.94 em，標題內的英文用 Marcellus 1.04 em。英文整段保留自己的 `lang="en"` 和 `ww-reading`。
- 表單欄位至少 16 px，中文字至少 13 px。刻度、可用數量與進度必須附文字。使用者輸入的資料可能含有校樣以外的字，標題字型按字碼範圍載入，缺字依序交給 Noto Serif TC 與系統明體。

## 載入與版面

- 完整中英文頁面依序載入 [css/fonts.css](../css/fonts.css) 和 [dist/ww.css](../dist/ww.css)。前者已引入 [css/hant-fonts.css](../css/hant-fonts.css)，請保留到 [assets/fonts/hant](../assets/fonts/hant) 的相對路徑。已另行載入西文和思源字體的頁面可單獨引入這份標題字型表。網頁用字見[封裝說明](../tools/web/README.md)。若只需離線英文，首份樣式表改用 [css/reading-fonts.css](../css/reading-fonts.css) 並帶上對應檔案。
- 全站英文主標與 h1 至 h3 用 Marcellus 400。正文、導言和 h4 用 Libre Baskerville。介面用 Inter，編號用 IBM Plex Mono。文章以內文欄寬計算字級，一般頁面以視窗寬度計算，兩者共用同一組上下限。
- `ww-hero` 一頁一次，`ww-lede` 放導言，`ww-body` 放單段文字，`ww-prose` 放多段內文。標題換色用 `ww-em`。深藍底的區域加 `ww-on-dark`，在淺色與深色兩種情境各檢查一次。
- `ww-ui` 用於操作，`ww-sm` 用於輔助文字，`ww-kicker` 放在章名前，`ww-label` 標示欄位，`ww-mono` 用於編號與代碼。一般元件規格見 [css/type.css](../css/type.css)，語言切換值見 [lang-zh.json](../tokens/lang-zh.json)。
