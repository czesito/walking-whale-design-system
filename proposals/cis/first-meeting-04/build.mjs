import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {sheet,checked} from "../../../tools/graphics/atlas.mjs";
import {data} from "../../../tools/graphics/offline.mjs";
import {read,pad,each,key,icon,logo,rule} from "./ui.mjs";
import {service,processPlate,casePlate,team,firstQuestions} from "./chapters.mjs";
import {guide} from "./assistant.mjs";
import {signature,invitation} from "./signature.mjs";
import {drawer,bench} from "./bench.mjs";
import {surface,launcher,graphics} from "./surface.mjs";
import {model,logic} from "./model.mjs";
import {question,result,directory,bar,locations} from "./frame.mjs";
import {indexDoc} from "./register.mjs";
const draft=process.argv.includes("--draft");
const target=new URL("../ww-cis-first-meeting-04.html",import.meta.url);
const index=new URL("components.md",import.meta.url);
const check=process.argv.includes("--check");
const favicon=data("image/png",readFileSync(new URL("../../../assets/icon/walking-whale-favicon-32.png",import.meta.url)));
const label="Walking Whale　從第一句開始 04";
const plates=[
 ["entry","水面封面與初談入口"],["approach","光線和品牌主張"],["service","S1　一座泳池，三層工作"],
 ["objects","S2　三件器物"],["ask","S3　從問題開始"],["process","P1　工作筆記"],["pair","P2　雙方對談"],
 ["evidence","D1　單篇案例"],["list","D2　案例並讀"],["team","M1　海洋生物"],["letters","M2　字母合圖"],
 ["guide","初談試填"],["note","可轉介的筆記"],["desk","工作工具"]
];
function staticCopy(){
 const previews=each(plates,([file,caption])=>{
  const path=new URL("print/"+file+".webp",import.meta.url);
  if(draft&&!existsSync(path))return "";
  return `<figure class="ww-fw__stack">
    <figcaption>${caption}</figcaption>
    <img class="ww-engraving" src="${data("image/webp",readFileSync(path))}" alt="${caption}">
   </figure>`;
 });
 return `<noscript><div class="ww-fw__frame ww-fw__intro ww-fw__stack">
  ${logo()}<h1>從第一句開始</h1>
  <p>這是靜態閱讀版。要試玩、改答與複製回覆，請先解壓縮，再用支援 JavaScript 的瀏覽器開啟 HTML。也能直接回覆想討論的代號。</p>
  ${previews}
  ${each(model.items,q=>`<h2>${q.title}</h2><p>${q.lead}</p><p>${q.rows.map(r=>r[1]).join("、")}</p>`)}
 </div></noscript>`;
}
const code=[graphics,logic,"const caseQuestions="+JSON.stringify(firstQuestions)+";",
 ...["base","player","assistant","interaction","review"].map(f=>read(f+".js"))].join("\n");
const standard=`<footer class="ww-fw__frame ww-fw__credits ww-fw__stack" id="credits">
 <span class="ww-logo-slot ww-logo-slot--sm">${logo(true)}</span>
 <details>
  <summary>操作、品牌決定與資料說明</summary>
  <div class="ww-fw__stack">
   <p id="gesture-help">桌面滑鼠移入即能推浪。手機從圓點或引線起手，往任何方向拖，從其他地方往上滑就下潛。輕點版只要點水面，任何地方都能滑。用鍵盤選到引線後，左右鍵移浪，按住 Shift 再按上下鍵可調高度。</p>
   <p>兩種入口都可從目錄試。選擇「試看」只改畫面。表單的單選和複選才列入回貼。暫停會停下持續的動態，仍能手動切換。對話是本機的腳本，請只用虛構資料。</p>
   <div lang="en" class="ww-fw__stack">
    <p class="ww-fw__cap">About the name</p>
    ${each(Object.values((await import("../key-visual-03/model.mjs")).words.origin),p=>`<p class="ww-fw__prose">${p}</p>`)}
   </div>
   <p>對外沿用原主張，先讓夥伴多年養成的本事被看見。「先聽懂，才做得準」和「鯨群」留在內部，對外稱 partners。</p>
   <p>泳課情境、對話、人物和名冊均為虛構。三個案例只引用<a href="https://walking-whales.com/" target="_blank" rel="noreferrer">公開英文首頁</a>的專案範圍，插圖是情境示意。此檔不會傳送或保存回覆，關閉或重整前請先複製。</p>
  </div>
 </details>
 <div class="ww-fw__flow">
  ${key("開始填答",'data-visit="service"',"button")}
  ${key("查看回覆","data-results","link")}
 </div>
 <p class="ww-fw__aside">Walking Whale　·　CIS 04　·　從第一句開始</p>
</footer>`;
const content=`${bar}
<main id="main" tabindex="-1">
 ${staticCopy()}
 <p id="font-note" class="ww-fw__frame" role="alert" hidden>字體載入失敗，請使用完整瀏覽器開啟。</p>
 <div id="tour" hidden>
 ${surface}
 <div class="ww-fw__dark">${service}${processPlate}${casePlate}</div>
 ${team}
 ${signature}
 ${invitation}
 ${bench}
 </div>
 <div id="flow" hidden>${each(model.items,question)}</div>
 ${result}
</main>
${launcher}
${standard}
${directory}
${guide}
${drawer}
<script>
(()=>{
"use strict";
${code}
})();
</script>`;
const html=checked(sheet(label,content,"ww-fieldwork").replace("</head>",`<link rel="icon" type="image/png" href="${favicon}">\n</head>`),"ww-cis-first-meeting-04.html");
if(check){
 if(readFileSync(target,"utf8").replaceAll("\r","")!==html)throw Error("Regenerate the study");
 if(readFileSync(index,"utf8").replaceAll("\r","")!==indexDoc)throw Error("Regenerate the component register");
}else{
 writeFileSync(target,html);
 writeFileSync(index,indexDoc);
}
console.log("Study 04",model.items.length,"questions,",Buffer.byteLength(html),"bytes");
