import {readFileSync,writeFileSync} from "node:fs";
import {sheet,checked} from "../../../tools/graphics/atlas.mjs";
import {art,read,prior,faviconLink} from "./lib.mjs";
import {cover,helper,close} from "../home-06/cover.mjs";
import {people} from "../home-06/people.mjs";
import {masthead,drawer} from "./index.mjs";
import {services,conversation} from "./story.mjs";
import {work} from "./work.mjs";
const title="Walking Whale · Bespoke AI systems and software";
const html=`<div id="top"></div>
${masthead}
<main id="main" tabindex="-1">
 ${cover}
 ${services}
 ${conversation}
 ${work}
 ${people}
</main>
${close}
${helper}
${drawer}
<script>
(()=>{
"use strict";
document.body.setAttribute("data-interactive","");
${art}
${read("base.js")}
${prior("sea.js")}
${prior("dialogue.js")}
${read("index.js")}
${read("reading.js")}
})();
</script>`;
const target="ww-cis-home-07.html";
const page=checked(sheet(title,html,"ww-fieldwork ww-home ww-atlas","en").replace("</head>",faviconLink+"\n</head>"),target);
const file=new URL("../"+target,import.meta.url);
if(process.argv.includes("--check")){
 if(readFileSync(file,"utf8").replaceAll("\r","")!==page)throw Error("Rebuild "+target);
}else writeFileSync(file,page);
console.log(target,Buffer.byteLength(page),"bytes");
if(!process.argv.includes("--site"))await import("./interview.mjs");
