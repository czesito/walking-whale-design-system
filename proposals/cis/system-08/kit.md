# Walking Whale · Shared components 08

解壓後保留資料夾結構。先開啟 `index.html`，也可以直接打開下面三份範例。這個素材包可獨立使用，無須安裝套件或啟動服務。

| 用途 | 範例 | 使用說明 |
| --- | --- | --- |
| 章節導覽 | [chapter-nav.html](components/chapter-nav/chapter-nav.html) | [章名與潮線](components/chapter-nav/chapter-nav.prompt.md) |
| 故事切換 | [story-switch.html](components/story-switch/story-switch.html) | [按鍵、分段和接續](components/story-switch/story-switch.prompt.md) |
| 案例標籤 | [project-meta.html](components/project-meta/project-meta.html) | [編號、行業和工作](components/project-meta/project-meta.prompt.md) |

## 取用方式

1. 英文閱讀字體由 `css/reading-fonts.css` 載入。`dist/ww.css` 包含系統樣式和元件，`dist/ww.js` 提供互動。範例已按順序載入這三個檔案。保留 CSS 和字體之間的相對位置。
2. 複製範例的 `sample-en` 到 `end-sample` 之間的內容，依目標檔案位置更新識別圖檔路徑。每一組的 ID 都要唯一。若需與本頁章節連動，請更換 `href` 的目標，並設定目前位置。
3. 原始 CSS、原始行為程式與中文使用說明在各自的元件目錄。使用 `dist` 時不要重複載入個別程式。案例標籤只需樣式。
4. 首頁和手冊可另從[本輪資料夾](https://github.com/czesito/walking-whale-design-system/tree/design/visual-refactor/proposals/cis/system-08)取得。現有中文範例用於檢查結構，中文排印將另外校對。

導覽用鯨骨取自 B5 × G3 主標誌。僅供已完整署名的 Walking Whale 內容作為重複導覽識別。正式署名仍需完整主標誌。詳見[設計紀錄](decisions/DR-027-chapter-navigation.md)和[標誌規範](foundations/logo.md)。完整設計規範中的歷史連結請在原始儲存庫查看。

程式碼依 [LICENSE](LICENSE) 授權。名稱、品牌和圖檔權利見 [TRADEMARKS.md](TRADEMARKS.md)。內附四份字型授權聲明，保留於 `assets/fonts/reading/`。
