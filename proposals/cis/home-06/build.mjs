import {readFileSync,writeFileSync} from "node:fs";
import {sheet,checked} from "../../../tools/graphics/atlas.mjs";
import {art,read,faviconLink} from "./lib.mjs";
import {navigation,cover,helper,close} from "./cover.mjs";
import {section,processPlate} from "./story.mjs";
import {work} from "./work.mjs";
import {people} from "./people.mjs";
const title="Walking Whale · Bespoke AI systems and software";
const html=`<div id="top"></div>
${navigation}
<main id="main" tabindex="-1">
 ${cover}
 ${section}
 ${processPlate}
 ${work}
 ${people}
</main>
${close}
${helper}
<script>
(()=>{
"use strict";
document.body.setAttribute("data-interactive","");
${art}
${["base","sea","dialogue","reading"].map(f=>read(f+".js")).join("\n")}
})();
</script>`;
const target="ww-cis-home-06.html";
const page=checked(sheet(title,html,"ww-fieldwork ww-home","en").replace("</head>",faviconLink+"\n</head>"),target);
const file=new URL("../"+target,import.meta.url);
if(process.argv.includes("--check")){
 if(readFileSync(file,"utf8").replaceAll("\r","")!==page)throw Error("Rebuild "+target);
}else writeFileSync(file,page);
console.log(target,Buffer.byteLength(page),"bytes");
if(!process.argv.includes("--site"))await import("./interview.mjs");
