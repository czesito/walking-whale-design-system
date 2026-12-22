import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {data} from "../../../tools/graphics/offline.mjs";
import {checked,sheet} from "../../../tools/graphics/atlas.mjs";
import {art} from "./art.mjs";
import {each,rule,logo} from "../first-meeting-04/ui.mjs";
const dir=process.argv[2];
const figures=[
 ["a","fin","A　浮鰭","把尾鰭直接放在水紋裡。送出後，引線帶著目光到右下角，對話留在珍珠白紙面上。"],
 ["b","lens","B　水珠","訪客可以借用一句範例。送出後，水珠漾開，聊天窗把深藍的水下帶到眼前。"],
 ["c","orb","C　轉身","讓訪客看見自己寫的話移入視窗。線球在接話時展成尾鰭，雙方靠署名和排印彼此區分。"]
];
const beforeAfter=(k,i)=>`<img class="ww-engraving" alt="${k} ${i?'接話後':'送出前'}" src="${data("image/png",readFileSync(join(dir,k+i+".png")))}">`;
const content=`<main class="ww-fw__frame ww-fw__intro ww-fw__stack">
 <div class="ww-fw__axis"><span class="ww-logo-slot">${logo()}</span><div><p class="ww-fw__cap" lang="en">Interaction studies　/　05</p><h1>從封面到右下角</h1></div></div>
 ${each(figures,([k,shape,name,s])=>`${rule}
 <div class="ww-fw__flow"><canvas width="132" height="132" data-shape="${shape}" aria-hidden="true"></canvas>
  <div class="ww-fw__stack ww-fw__stack--tight"><h2>${name}</h2><p>${s}</p></div>
 </div>
 <div class="ww-fw__spread">${beforeAfter(k,0)}${beforeAfter(k,1)}</div>`)}
 ${rule}
 <div class="ww-fw__axis"><p class="ww-fw__cap" lang="en">Walking Whale　/　Chat</p><p class="ww-fw__aside">桌面版　·　左圖為封面，右圖為送出第一句後的對話。所有內容皆為示例。</p></div>
 </main>
 <script>(()=>{${art}
 for(const canvas of document.querySelectorAll("[data-shape]")){
  const plate=document.createElement("canvas");
  sea.sculpture(plate,{t:1.65,shape:canvas.dataset.shape,large:true});
  canvas.getContext("2d").drawImage(plate,0,0,132,132);
 }
 })();</script>`;
writeFileSync(join(dir,"overview.html"),checked(sheet("Walking Whale　客服試聊三款",content,"ww-fieldwork"),"overview.html"));
