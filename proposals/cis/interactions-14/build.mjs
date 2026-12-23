import {writeFileSync} from "node:fs";
import {webStyle} from "../../../scripts/validate-output.mjs";
import {sheet,checked} from "../../../tools/graphics/atlas.mjs";
import {data} from "../../../tools/graphics/offline.mjs";
import {art,read,local,raw,file,faviconLink} from "./art.mjs";
import {page} from "./pages.mjs";
const ext="unicode-range: U+2000-205F,U+3000-303F,U+3400-9FFF,U+FF00-FFEF";
const faces=[
 ["GenRyu","WW Ryu","500"],["GenWan","WW Wan","500"],["NotoSerif","Noto Serif TC","400 700"],["NotoSans","Noto Sans TC","400 700"]
];
function fonts(compare){
 const items=faces.filter(x=>compare||x[0]!=="GenWan");
 return data("text/css",items.map(([n,family,weight])=>
  `@font-face{font-family:"${family}";font-style:normal;font-weight:${weight};font-display:swap;src:url("${data("font/woff2",raw("fonts/"+n+".woff2"))}") format("woff2");${ext};}`
 ).join("\n"));
}
const runtime=[art,read("operate.js"),read("surface.js"),read("messages.js")].join("\n");
const notices=compare=>["GenRyuMin2TW",...(compare?["GenWanMin2TW"]:[]),"NotoSerifTC","NotoSansTC"].map(k=>k+"\n"+read("fonts/"+k+"-OFL.txt")).join("\n\n");
function render(compare,template="",actions=""){
 const name=compare?"ww-cis-review-14.html":"ww-cis-hant-14.html";
 const body=`${template}${page}
 <script>${local("dist/ww.js")}</script>
 <script>(()=>{"use strict";
 ${runtime}
 ${actions}
 })();</script>`;
 const title=compare?"Walking Whale　繁中網頁與共用互動 14":"Walking Whale　為想走得長遠的團隊，打造客製化 AI 與軟體系統";
 const variant=compare?"web-guide":"web";
 const html=sheet(title,body,"ww-hant ww-web ww-controls","zh-Hant")
 .replace(/<style data-ww-system>([^]*?)<\/style>/,(_,core)=>`<style data-ww-system="${variant}">\n${webStyle(core,variant)}\n</style>`)
 .replace('<body class=',`<body data-type="a"${compare?' data-review=""':''} class=`)
 .replace("</head>",()=>`<link rel="stylesheet" href="${fonts(compare)}">\n${faviconLink}\n</head>`)
 .replace('<script type="text/plain" id="notices">',()=>'<script type="text/plain" id="notices">\n'+notices(compare)+"\n");
 const target=file("../"+name);
 checked(html,name);
 if(process.argv.includes("--check")){
  if(readSafe(target)!==html)throw Error(name+" needs to be rebuilt");
 } else writeFileSync(target,html);
 console.log(name,Buffer.byteLength(html));
}
const readSafe=target=>raw(target).toString("utf8").replaceAll("\r","");
render(false);
if(!process.argv.includes("--web-only")){
 const {template,actions}=await import("./review.mjs");
 render(true,template,actions);
}
