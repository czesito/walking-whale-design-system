import {writeFileSync,mkdirSync} from "node:fs";
import {join} from "node:path";
import {read,css,license,logos,faces} from "./catalog.mjs";
import {nine,preferred,shelf} from "./proofs.mjs";
import {validate,definedClasses} from "../../../scripts/validate-output.mjs";
import {lintText} from "../../../scripts/copy-lint.mjs";

const dest=process.argv[2];
if(!dest)throw Error("Specify an output directory");
mkdirSync(dest,{recursive:true});
const meta=read("report.html").split("<body")[0].replace('lang="zh-Hant"','lang="en"')
  .replace("@@FONTS@@",faces).replace("@@CSS@@",()=>css).replace("@@LICENSES@@",()=>license);
for(const [id,title,word,kicker,desc,content] of [
  ["proposal","At the waterline","waterline","The proposal","Keep the texture above the line. Below it, a few strokes complete the form.",preferred()],
  ["directions","A study in ink","ink","Plate studies","The same three objects, from fine hatching to a solid silhouette. Notice where the shapes meet.",nine(true)]
]){
 const main=`<body class="ww-plates">
   <div hidden><svg width="0" height="0" aria-hidden="true" focusable="false"><defs>${shelf()}</defs></svg></div>
   <main id="sheet" class="ww-container ww-composition">
     <div class="ww-plates__mast">
       <span class="ww-plates__index">Walking Whale<br>Design system</span>
       <img width="220" height="74" class="ww-logo ww-logo--stacked" src="${logos.abyss}" alt="Walking Whale">
       <span class="ww-plates__index">Visual language<br>Study 01</span>
     </div>
     <div class="ww-plates__sheet">
      <div class="ww-columns ww-columns--center">
       <div class="ww-columns__first ww-reading">
        <p class="ww-kicker"><span class="ww-kicker__no">No. 01</span>${kicker}</p>
        <h1>${title.slice(0,-word.length)}<em class="ww-em">${word}</em></h1>
       </div>
       <p class="ww-columns__second">${desc}</p>
      </div>
      ${content}
      <div class="ww-plates__controls ww-plates__aside">
       <span class="ww-plates__index">${id==="proposal"?"P2　/　F2　/　M2　/　U1":"P1　/　P2　/　P3"}</span>
       <p class="ww-plates__caption">${id==="proposal"?"Illustration, framing, categories and actions":"Illustration studies at a common scale"}</p>
      </div>
     </div>
   </main></body></html>`;
 const html=meta.replace(/<title>.*?<\/title>/,"<title>Walking Whale · "+title+"</title>")+main;
 const errors=[...validate(html,definedClasses(css),css),...lintText(id+".html",html)];
 if(errors.length)throw Error(JSON.stringify(errors.slice(0,4)));
 writeFileSync(join(dest,id+".html"),html);
}
