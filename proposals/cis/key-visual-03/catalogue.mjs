import {groups,library} from "./index.mjs";
import {revisions} from "./revisions.mjs";
const cards=(group,position)=>[
 "## "+String(position+1).padStart(2,"0")+"　"+group.name,
 "",
 "| 現有英文稿 | 建議先試的改法 | 訪談時想知道的事 |",
 "|---|---|---|",
 ...group.parts.map(key=>{
  const {zh,en}=library.find(row=>row.name===key);
  const [edit,ask]=revisions[key];
  return `| [${zh} · ${en}](existing/${key}.jpg) | ${edit} | ${ask} |`;
 })
].join("\n");
export const catalogue=[
 "# Walking Whale　元件與版型改版圖錄",
 "[回到提案](README.md) · [六款新稿](components.png) · [離線圈選](../ww-cis-key-visual-03.zip)",
 "這裡收錄 30 組元件與 11 種版型。點名稱看原有英文範例的截圖。每一項都有一個可先試的改法，供選稿時對照。要改哪幾項、改到什麼程度，先聽過實際的使用經驗再排。",
 "原稿按用途分組。動態用靜止畫面辨認所在位置。表單和大版面擷取局部，信箱以範例代替。標誌、字體與品牌小圖維持定稿，這裡只討論用法。",
 ...groups.map(cards)
].join("\n\n")+"\n";
