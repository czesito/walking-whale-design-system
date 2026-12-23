import {writeFileSync} from "node:fs";
import {model,raw,file,read,logic,engine} from "./model.mjs";
import {page} from "./view.mjs";
import {title} from "./chapters.mjs";
import {sheet,checked} from "../../../tools/graphics/atlas.mjs";
import {webStyle} from "../../../scripts/validate-output.mjs";
import {data} from "../../../tools/graphics/offline.mjs";

const script=read("interact.js");
const corpus=read("fonts/characters.txt");
const missing=new Set(Array.from(page+logic+script).filter(c=>/[\u4e00-\u9fff]/u.test(c)&&!corpus.includes(c)));
if(missing.size)throw Error("Update title subsets for "+[...missing].join(""));
const ranges="unicode-range:U+2000-205F,U+3000-303F,U+3400-9FFF,U+FF00-FFEF;";
const face=[["GenRyu","GenRyuMin2 TW","500"],["NotoSerif","Noto Serif TC","400 700"],["NotoSans","Noto Sans TC","400 700"]];
const type=data("text/css",face.map(([font,family,weight])=>
  `@font-face{font-family:"${family}";font-weight:${weight};font-style:normal;font-display:swap;src:url("${data("font/woff2",raw("fonts/"+font+".woff2"))}") format("woff2");${ranges}}`
).join("\n"));
const licenses=["GenRyuMin2TW","NotoSerifTC","NotoSansTC"].map(k=>k+"\n"+read("fonts/"+k+"-OFL.txt")).join("\n\n");
const icon=data("image/png",raw("../../../assets/icon/walking-whale-favicon-32.png"));
const body=`${page}
<script>${read("../../../dist/ww.js")}</script>
<script>
(()=>{"use strict";
${logic}
${script}
})();
</script>`;
const html=sheet(title,body,"ww-web ww-hant ww-controls ww-proof","zh-Hant")
 .replace(/<style data-ww-system>([^]*?)<\/style>/,(_,core)=>`<style data-ww-system="web-guide">\n${webStyle(core,"web-guide")}\n</style>`)
 .replace("</head>",()=>`<link rel="stylesheet" href="${type}">\n<link rel="icon" href="${icon}">\n</head>`)
 .replace('<script type="text/plain" id="notices">',()=>'<script type="text/plain" id="notices">\n'+licenses+"\n");
const filename="../ww-cis-review-15.html";
checked(html,filename);
if(!html.includes(engine)||model.catalog.length!==10)throw Error("Check questionnaire runtime and chapters");
if(process.argv.includes("--check")){
 if(raw(filename).toString("utf8").replaceAll("\r","")!==html)throw Error("Rebuild "+filename);
}else writeFileSync(file(filename),html);
console.log(filename,Buffer.byteLength(html),"bytes");
