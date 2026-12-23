# 文字樣式 Type

## 何時使用

- 每一段文字都先決定它的角色，再選 class。

## 何時不用

- 自己調字級、行高或字距。所有數值都由 token 決定，中文會自動切換（DR-005、DR-006）。

## Class 與屬性

英文文章和長篇案例使用 [`ww-reading`](../prose/prose.prompt.md#英文閱讀排印)。該區的 `ww-hero` 和標題使用 Marcellus，`ww-em` 是潮藍正體，`ww-prose` 內的導言和正文使用 Libre Baskerville，正文強調用原生斜體。其他版面的角色如下。

| Class 或屬性 | 用途 |
|---|---|
| `ww-hero` | 最大的標題，用於 Hero，一頁一次 |
| `ww-em` | 標題中要強調的詞。英文標題用潮藍正體，中文標題以正體與色彩區分 |
| `ww-lede` | 標題下方的導言，一到兩句，Slate 色 |
| `ww-body` | 一般內文 |
| `ww-prose` | 文章正文的外框，見 prose 元件 |
| `ww-ui` | 介面文字：按鈕旁的說明、表格 |
| `ww-sm` | 說明與中繼資料，13px，Slate 色 |
| `ww-kicker` | 區塊標籤，見 kicker 元件 |
| `ww-label` | 表單與表格的標籤 |
| `ww-mono` | 等寬字：編號、日期、代碼 |
| `ww-on-dark` | Abyss 底的區塊，裡面的標題、內文、導言、kicker 自動換成淺色 |

## 規則

- `h1` 到 `h4` 不加 class 也有預設樣式。
- 繁中網頁在 `lang="zh-Hant"` 容器上加 `ww-hant`。標題採源流明體「月」TW Medium，正文用 Noto Serif TC，表單用 Noto Sans TC。載入 `css/fonts.css` 時保留相鄰的 `css/hant-fonts.css` 和 `assets/fonts/hant/`。參考[中英範例](type.html)的 `sample-zh`，從 `ww-hant__title`、`ww-hant__heading`、`ww-hant__sub` 到 `ww-hant__prose`，說明文字用 `ww-hant__note`。
- 標題內英文產品名標示 `lang="en"`。英文整段改用 `ww-reading`。基本樣式見 `css/type.css` 和 `components/type/type.css`，兩者都在 `dist/ww.css`。
