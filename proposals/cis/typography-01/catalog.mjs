import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {runInNewContext} from "node:vm";
const read=name=>readFileSync(new URL(name,import.meta.url),"utf8").replace(/\r\n/g,"\n").trim();
const root="../../../", prior="../digital-01/";
const locked=JSON.parse(read("../foundation-02/choices.json"));
const catalog=JSON.parse(read(root+"assets/manifest.json"));
const lockup=catalog.spec.stacked;
const digest=createHash("sha256").update(readFileSync(new URL(root+"assets/"+lockup.source,import.meta.url))).digest("hex");
if(lockup.spacing!=="B5 × G3"||digest!==lockup.sha256||lockup.version!==2)throw Error("Check the signed B5 × G3 logo");
const mark=read(root+"assets/"+catalog.primary+".svg");
const view=mark.match(/viewBox="([^"]+)"/)[1];
if(view!=="-92.48 47.38 1740.36 585.32")throw Error("Recheck the mark and proportional margins");
const logo=`<symbol id="ww-v2" viewBox="${view}">${mark.slice(mark.indexOf("<g "),mark.lastIndexOf("</svg>"))}</symbol>`;
const engine=read(prior+"review/engine.js");
const modules=["questions.js","scale.js","typesetter.js","plates.js"].map(read).join("\n");
const fonts=JSON.parse(read("metrics.json"));
const paths={};
for(const [id,f] of Object.entries(fonts)){
  paths[id]=f.paths;delete f.paths;
  delete f.bounds;
}
const data="const {metrics,locked,lockup}="+JSON.stringify({metrics:fonts,locked,lockup})+";";
const code=[engine,modules,data,"const evaluate=createQuestionnaire(specs);"].join("\n");
const tools=runInNewContext(code+"\n;({items,sections,specs,example,combined,evaluate,makeChoices,markId,resolveType,detail,specRows,shortSpec,measureWidth,wrapExample,wrapWords,dimensions})");
const glyphs=Object.entries(paths).flatMap(([face,g])=>Object.entries(g).map(([ch,d])=>
  d?`<path id="${tools.markId(face,ch)}" d="${d}"/>`:"")).join("");
export {read,tools,logo,root,engine,modules,glyphs,data};
