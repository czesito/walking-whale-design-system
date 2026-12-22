import {readFileSync} from "node:fs";
import {css,logos,faces,license} from "./offline.mjs";
import {validate,definedClasses} from "../../scripts/validate-output.mjs";
import {lintText} from "../../scripts/copy-lint.mjs";
import {collection,inventory,mast} from "./display.mjs";
export const browse=readFileSync(new URL("browser.js",import.meta.url),"utf8").trim();
export const allData=JSON.stringify(inventory).replaceAll("<","\\u003c");
export const sheet=(title,content,bodyClass="ww-folio__review ww-plates",lang="zh-Hant")=>`<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src data: 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; font-src data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'">
<title>${title}</title>
<link rel="stylesheet" href="${faces}">
<style data-ww-system>
${css}
</style>
<script type="text/plain" id="notices">
${license}
</script>
</head>
<body class="${bodyClass}">
${content}
</body>
</html>
`.replace(/[ \t]+$/gm,"");
export function checked(html,file){
 const issues=[...validate(html,definedClasses(css),css),...lintText(file,html)];
 if(issues.length)throw Error(JSON.stringify(issues.slice(0,14)));
 return html;
}
export function atlas(){
 const html=sheet("Walking Whale　圖形與操作圖示 01",`<main class="ww-container ww-composition ww-stack" id="atlas">
  ${mast(logos.abyss,"Graphic library","Edition 01")}
  <div class="ww-columns ww-columns--center">
   <div class="ww-columns__first ww-reading" lang="en">
    <p class="ww-kicker"><span class="ww-kicker__no">No. 01</span>Icons and plates</p>
    <h1>At a <em class="ww-em">glance</em></h1>
   </div>
   <p class="ww-columns__second">24 個操作、6 個分類，各有 16、24、32 px 原寸稿。圖版提供全貌、水線與局部，可按內容取景。</p>
  </div>
  <noscript>靜態版顯示 24 px 原寸稿。請用瀏覽器開啟以切換尺寸或取用 SVG。</noscript>
  ${collection()}
  <div class="ww-plates__aside ww-stack ww-stack--xs">
   <strong>使用範圍</strong>
   <p>U2 分筆和 M2 接面採用第一輪確認的方向。查找、篩選、格狀檢視、確認及相機、鋼筆、梨為上輪選稿。其餘 23 款為延伸繪製。品牌小圖示另案規劃。</p>
   <p class="ww-plates__caption">圖示、圖版與操作均在本機呈現，範例為虛構內容。若檔案預覽器無法下載，請使用完整素材包中的 SVG。</p>
  </div>
 </main>
 <script>
 (()=>{"use strict";
 ${browse}
 installLibrary(${allData});
 })();
 </script>`);
 return checked(html,"graphics.html");
}
