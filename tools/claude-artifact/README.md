# claude.ai Design System artifact

把本 repo 同步成 claude.ai 的 Design System artifact。artifact 只是發布管道，源頭仍是本 repo（DR-003）。

```sh
python3 tools/claude-artifact/build.py /path/to/out
```

產生 `out/project/` 下的品牌書（README 與各節）、`tokens.json`、每個元件與頁面模式的 `README.md` 與 `preview.html`、`components/bundle.css`（即 `dist/ww.css`）與封面。然後用 Artifact 工具發布到既有的 artifact。

- [DR-021](../../decisions/DR-021-b5-g3.md) 的主標誌、骨架和 [DR-025](../../decisions/DR-025-footfall-icon.md) 的兩色小圖 SVG 直接內嵌在元件預覽，也複製到 `project/assets/Logos/`。`BLOBS` 只列已上傳的資產。發布管道需要遠端資產時，使用當版檔案的實際上傳 ID，避免引用同檔名的舊圖。
- 品牌書的開頭在 `readme.template.md`，封面在 `cover.html`。
- 元件預覽取自各範例的中文區塊。圖文編排使用原版的英文圖版。標記了 `sample-zh` 的範例優先取用這個區塊。
- 組裝前確認要引用的內容已提交。輸出內的來源連結固定指向建置時的 Git 提交。手冊中的行為說明要搭配互動元件的 `dist/ww.js` 使用，預覽為靜態片段。
