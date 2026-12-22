import {readFileSync,writeFileSync} from "node:fs";
import {sheet,checked} from "../../../tools/graphics/atlas.mjs";
import {data} from "../../../tools/graphics/offline.mjs";
import {bar,question,result,zoom,files} from "./form.mjs";
import {model,title,logic} from "./model.mjs";
import {read,faviconLink,each} from "./lib.mjs";
const dictionary=each(files,k=>`<img data-file="${k}" alt="${k}" src="${data("image/webp",readFileSync(new URL("print/"+k+".webp",import.meta.url)))}">`);
const guide=read("../key-visual-03/ocean.js").split("function surface(")[0]+"\n"+read("guide.js");
const content=`${bar}
<main id="main" tabindex="-1">
 <noscript><div class="ww-fw__frame ww-fw__intro ww-fw__stack">
  <h1>英文首頁合樣</h1>
  <p>這是靜態閱讀版。請用支援 JavaScript 的瀏覽器開啟本檔試看、略過題目和複製答案。也可以直接回覆題名與選項。</p>
  ${each(model.items,q=>`<h2>${q.title}</h2><p>${q.lead}</p><ul>${each(q.rows,r=>`<li>${r[1]}。${r[2]}</li>`)}</ul>`)}
  <h2>頁面對照</h2></div>
 </noscript>
 <div id="flow" hidden>${each(model.items,question)}</div>
 ${result}
 <div id="photos">${dictionary}</div>
</main>${zoom}
<script>
(()=>{
"use strict";
document.getElementById("photos").hidden=true;
const guide=(()=>{${guide}
return sculpture;})();
${logic}
${read("review.js")}
})();
</script>`;
const name="ww-cis-home-review-06.html",target=new URL("../"+name,import.meta.url);
const page=checked(sheet(title,content,"ww-fieldwork ww-entrance ww-revisit","zh-Hant").replace("</head>",faviconLink+"\n</head>"),name);
if(process.argv.includes("--check")){
 if(readFileSync(target,"utf8").replaceAll("\r","")!==page)throw Error("Rebuild "+name);
}else writeFileSync(target,page);
console.log(name,model.items.length,"questions,",Buffer.byteLength(page),"bytes");
