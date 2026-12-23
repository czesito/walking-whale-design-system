import {completed} from "../reading-11/home.mjs";
import {assemble,mark} from "../system-08/common.mjs";
import {checked,sheet} from "../../../tools/graphics/atlas.mjs";
import {each,local,changeOnce} from "./common.mjs";

const type="ww-fieldwork ww-home ww-atlas ww-edition ww-issue09 ww-controls ww-issue11";
const title="Walking Whale · Bespoke AI systems and software";
const variations='data-ww-cut="n1" data-ww-tempo="t1" data-ww-locator="h1" data-ww-emblem="k1"';
const binding=completed.replace('data-ww-chapters id="mast"',`data-ww-chapters id="mast" ${variations}`)
 .replace('<button type="button" class="ww-chapters__close"',`<img class="ww-chapters__mark" data-reverse src="${mark("pearl")}" alt="" width="136" height="36"><button type="button" class="ww-chapters__close"`);
const body=changeOnce(binding,"if(drawer&&!pulse.paused)reveal(","if(drawer&&!mast.dataset.wwCut&&!pulse.paused)reveal(");
if(!body.includes(variations)||!body.includes('class="ww-chapters__mark" data-reverse'))throw Error("Check the chapter markup");
export const renderHome=()=>assemble(title,body,type,"ww-cis-home-12.html");
const embedded=checked(sheet(title,body+`<script>${local("inside.js")}</script>`,type,"en"),"Embedded homepage");
export const menuVars={menu:"n1",tempo:"t1",locator:"h1",emblem:"k1"};
export const choices=[
 ["menu","選單",["n1 紙邊","n2 素頁","n3 頁角","n4 反白","n0 潮線"]],
 ["tempo","節奏",["t1 短移","t2 舒展","t3 淡入","t4 即開"]],
 ["locator","位置",["h1 底線","h2 圓點","h3 字註"]],
 ["emblem","頁首",["k1 鯨骨","k2 只留關閉"]]
];
const switches=(key,name,words)=>`<div class="ww-switch12" role="group" aria-label="${name}" data-control="${key}">
 ${each(words,s=>{const [v,t]=s.split(" ");return `<button type="button" class="ww-experiment12" data-preset="${v}" aria-pressed="${menuVars[key]===v}"><b>${v.toUpperCase()}</b>${t}</button>`;})}
</div>`;
export const lab=`<div id="lab" class="ww-lab12">
  <div class="ww-lab12__bar">
   ${switches(...choices[0])}
   <div class="ww-lab12__controls">
    <span id="op-count" role="status">已開 0 次</span>
    <button type="button" id="replay-menu">試開</button>
    <button type="button" id="lab-top">回水面</button>
    <button type="button" aria-expanded="false" aria-controls="lab-options" id="lab-more">微調</button>
   </div>
   <aside class="ww-lab12__tuning" id="lab-options" hidden>
    ${each(choices.slice(1),([key,label,rows])=>`<div><p>${label}</p>${switches(key,label,rows)}</div>`)}
    <div class="ww-lab12__size"><label for="lab-width">預覽寬度</label><select id="lab-width"><option value="phone">手機</option><option value="tablet">平板</option><option value="page">隨視窗</option></select></div>
    <p id="lab-status">N1 紙邊。短移 220 毫秒。選章後直接定位。</p>
    <button type="button" id="lab-restore">還原建議</button>
    <button type="button" id="lab-done">繼續試用</button>
   </aside>
  </div>
  <div class="ww-lab12__view">
   <aside><b>Walking Whale　 /　 12</b>
    <h1>再開一次</h1>
    <p>先試 Menu → Projects，再從同一個入口回到 Surface。連續開合幾次，看看每次打開要花多少心力找章名。</p>
    <p>四款新稿只讓整片移動。N0 是舊版的 22 條潮線。可在「微調」分開試時間、目前位置和鯨骨。</p>
    <p>切到「隨視窗」檢查寬桌機。章名排得下時整列保留。</p>
   </aside>
   <iframe sandbox="allow-scripts" allow="focus-without-user-activation *" id="trial-site" title="Walking Whale 英文首頁，從右上角 Menu 開始" lang="en"></iframe>
  </div>
</div>`;
export const frameCode=local("outside.js").replace("__PAGE__",()=>JSON.stringify(embedded).replaceAll("<","\\u003c"));
export function renderLab(){
 assemble("Walking Whale　側欄再試 12",`<main id="main">${lab}</main>
  <noscript>需要支援 JavaScript 的瀏覽器才能打開選單。</noscript>
  <script>(()=>{${frameCode}
  const frame=menuProof();frame.load();})();</script>`,"ww-fieldwork ww-menu12","ww-cis-menu-12.html","zh-Hant");
}
