import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";

const file=p=>new URL(p,import.meta.url);
const info=JSON.parse(readFileSync(file("candidate.json"),"utf8"));
const {archive,base}=info;
const raw=readFileSync(file("../"+archive.name));
if(raw.length!==archive.bytes||createHash("sha256").update(raw).digest("hex")!==archive.sha256)
 throw Error("The release in this decision does not match the reviewed source.");

export const title="Walking Whale　設計系統合併確認 16";
export const question="要把這份候選版合併到 main 嗎？";
export const short=archive.sha256.slice(0,12);
const code=s=>'<span class="ww-hant__no" lang="en">'+s+'</span>';
const name=code('walking-whale-<wbr>design-system');
const primary=code("main");
const sha=archive.sha256.match(/.{8}/g).join("<wbr>");
export const sections=[
 {id:"use",name:"交付內容",title:"從一件工作開始找",
  note:"誰會用這套規範，拿到後可以怎麼開始。",
  tag:"33 個元件　／　11 種頁面模式",
  body:[
   "假設明天有一位新夥伴，要準備第一次會面。他先讀到「先與人同行，再著手系統」，接著看到一個可以照著做的例子。",
   "對方說想試 AI，還說不上要做什麼。我們可以先問「上一次您得問過同事才敢答應，是什麼時候？」先聽那位同事知道什麼，再找出一個值得雙方查證的問題。",
   "同一份手冊也能找到初談記錄的排法、欄位和回應方式。用到哪一件，就打開那一件的範例，複製路徑或取用原稿。"
  ],
  more:"給 Codex 和設計師的入口",
  detail:[
   "先看 "+code("README.md")+" 或 "+code("SKILL.md")+"，再按任務取用規範。品牌核心、命名與語氣在 "+code("content/")+"。中英文排印、色彩、標誌和動態在 "+code("foundations/")+"。",
   "工作範例從 "+code("examples/work/<wbr>index.html")+" 開始。可試文章轉介、最後一個名額、換班和紙本列印。素材包包含主標誌、小圖、網頁元件、圖庫、插圖及英文閱讀排印。"
  ]},
 {id:"scope",name:"合併範圍",title:"哪些會進入正式版",
  note:"保留現行路徑和樣板。校樣與訪談留在設計分支。",
  tag:"只更新設計系統",
  body:[
   "若您同意，我會把這次確認的檔案整理成 "+primary+" 上的一次提交。直接讀取最新版的工具會看到新規範。既有流程也會啟動設計系統公開說明頁和下載區的更新。",
   "設計分支保留歷次問卷、提案和比較稿。主分支的最新版會移出 "+info.omitted.length+" 份歷史文件，仍能從先前提交查閱。",
   "簡報和其他既有樣板先保留。簡報沿用原版型和字體，這次只校正其中的品牌示例。樣板要不要先下架、何時重做，留到合併後。"
  ],
  more:"保留的路徑與移出的檔案",
  detail:[
   "對照 "+primary+" 的 "+code(base.slice(0,12))+"，保留全部 "+info.retained+" 個現行檔案路徑與 "+info.previousExports+" 個既有套件匯出入口。移出的內容有 20 份決策文件、一份早期範圍規格和變更日誌。",
   "原有程式、素材和下載路徑繼續供使用者取用。公開設計系統的檢查和發布流程維持原設定。"
  ]},
 {id:"version",name:"版本與界線",title:"這次只到設計系統",
  note:"核對候選檔、驗證結果與官網後續順序。",
  tag:"候選版　"+code(short),
  body:[
   "本次範圍是 "+name+"。我已從獨立副本重建設計系統，檢查 71 組色彩對比，並在 Chrome 和 WebKit 測試手機、平板與桌面尺寸。",
   "合併以後，我會先完整讀過公司官網現有的前端，再與您逐段完成設計稿和文案。接著才改前端，最後才加入 AI 客服等新功能。"
  ],
  more:"核對原始碼包與驗證範圍",
  detail:[
   code(archive.name.replace("source-","source-<wbr>"))+" 含 "+info.files+" 份檔案，約 "+(archive.bytes/1e6).toFixed(1)+" MB。合併時會保留原有 Git 歷史。若主分支另有更新，我會先核對差異。",
   "我測試了目錄與鍵盤操作、離線閱讀、圖庫、元件手冊、名額和換班流程。測試以瀏覽器模擬不同寬度，未涵蓋每款實機。",
   "原始碼包的 SHA-256 校驗值為<br>"+code(sha)
  ]}
];
