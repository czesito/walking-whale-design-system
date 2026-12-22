import {readFileSync,writeFileSync} from "node:fs";
import {sheet,checked} from "../../../tools/graphics/atlas.mjs";
import {data} from "../../../tools/graphics/offline.mjs";
import {each} from "../first-meeting-04/ui.mjs";
import {bar,question,result,stills} from "./frame.mjs";
import {title,read,model,logic} from "./model.mjs";
import {scene,help} from "./stage.mjs";
import {art} from "./art.mjs";
const name="ww-cis-entrance-05.html";
const target=new URL("../"+name,import.meta.url);
const favicon=data("image/png",readFileSync(new URL("../../../assets/icon/walking-whale-favicon-32.png",import.meta.url)));
const code=[art,logic,...["base","physics","chat","passage","preview","review"].map(k=>read(k+".js"))].join("\n");
const content=`${bar}
<main id="main" tabindex="-1">
 ${stills()}
 <p id="font-note" class="ww-fw__frame" role="status" hidden>嵌入字體載入失敗。請改用完整瀏覽器開啟。</p>
 ${scene}
 <div id="flow" hidden>${each(model.items,question)}</div>
 ${result}
</main>
${help}
<script>
(()=>{
"use strict";
${code}
})();
</script>`;
const html=checked(sheet(title,content,"ww-fieldwork ww-entrance")
 .replace("</head>",`<link rel="icon" type="image/png" href="${favicon}">\n</head>`),name);
if(process.argv.includes("--check")){
 if(readFileSync(target,"utf8").replaceAll("\r","")!==html)throw Error("Rebuild "+name);
}else writeFileSync(target,html);
console.log(name,model.items.length,"questions,",Buffer.byteLength(html),"bytes");
