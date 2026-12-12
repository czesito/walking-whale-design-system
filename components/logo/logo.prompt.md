# 標誌 Logo

## 何時使用

- Topbar、頁尾、簡報封面、文件抬頭。

## 何時不用

- 不要重新排列、拉伸、加陰影或改色。需要其他色版時，用 assets/ 裡現成的檔案。
- 不要把 currentColor 版本放進 `<img>`，在 img 中它會變成黑色。

## Class 與屬性

| Class 或屬性 | 用途 |
|---|---|
| `ww-logo` | 加在 `<img>` 或內嵌的 `<svg>` 上，以高度決定大小。自己設定顏色：Abyss，在 `ww-on-dark` 裡是 Pearl |
| `ww-logo--on-dark` | 在 `ww-on-dark` 以外的 Abyss 底上改成 Pearl |
| `ww-logo--sm` | 28px，橫式的最小尺寸 |
| `ww-logo--md` | 36px |
| `ww-logo--lg` | 56px |
| `ww-logo--xl` | 96px |
| `ww-logo--stacked` | 直式，寬 220px（最小 160px） |
| `ww-defs` | 放 `<symbol>` 的隱藏 `<svg>`，每頁一個，加 `aria-hidden="true"` |

## 無障礙

- `alt` 或 `aria-label` 一律寫「Walking Whale」，中文頁也一樣（DR-020）。純裝飾時 `alt=""` 或 `aria-hidden="true"`。
- 內嵌的 `<svg class="ww-logo">` 加 `role="img"` 與 `aria-label`；如果外層連結已有 `aria-label`，改加 `aria-hidden="true"`。

## 規則

- 一律用英文橫式 wordmark，不分頁面語言。中文橫式已停用（DR-020）。
- 連結 `ww.css` 的頁面用 `<img>` 加 `-abyss.svg`（Abyss 底用 `-pearl.svg`）。
- 獨立頁面與 artifact 用 symbol：`dist/ww-logo.svg` 有 `ww-wordmark`（橫式英文，viewBox `0 0 3387.19 401.78`）與 `ww-mark`（骨架標誌，viewBox `0 0 1086.09 401.78`）。把用到的 symbol 放進 `<svg class="ww-defs">` 一次，topbar、drawer、footer 都用 `<use href="#ww-wordmark">` 引用。外層 `<svg>` 一定要寫同一個 viewBox，寬度才會跟著高度算出來（DR-021）。
- 連結 `ww.css`、同網域的頁面也可以直接引用外部檔案：`<use href="dist/ww-logo.svg#ww-wordmark">`。從本機磁碟（file://）開啟時，Chrome 不載入外部 `<use>`。
- 不要把 currentColor 版本放進 `<img>` 或轉成 base64，在 img 中它會變成黑色。
- 不要把 logo `<use>` 放在沒有 `ww-logo` 的 `<svg>` 裡：它會跟著外層文字變色，例如連結的綠色。驗證器會擋。

## 最小範例

連結 `ww.css` 的頁面：

```html
<img class="ww-logo ww-logo--sm" src="assets/wordmark/walking-whale-wordmark-horizontal-en-abyss.svg" alt="Walking Whale">
```

獨立頁面（symbol 的內容從 `dist/ww-logo.svg` 複製，或直接從 `dist/doc-zh.html` 開始）：

```html
<svg class="ww-defs" aria-hidden="true"><symbol id="ww-wordmark" viewBox="0 0 3387.19 401.78">…</symbol></svg>
<a class="ww-topbar__brand" href="/"><svg class="ww-logo ww-logo--sm" viewBox="0 0 3387.19 401.78" role="img" aria-label="Walking Whale"><use href="#ww-wordmark"></use></svg></a>
```
