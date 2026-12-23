import {each,key,icon,logo,rule} from "../first-meeting-04/ui.mjs";
import {assemble,system,mark} from "../system-08/common.mjs";
import {model,title,logic} from "./model.mjs";
import {edition,runtime} from "./edition.mjs";
import {frameCode,lab} from "./home.mjs";
import {bar,question,result} from "./form.mjs";
import {local} from "./common.mjs";

const controls=`<div class="ww-proofbar12">
 ${key("試開側欄 "+icon("expand"),'data-try-menu aria-haspopup="dialog"',"button")}
 ${key("完整試用 "+icon("expand"),'data-full aria-haspopup="dialog"',"link")}
</div>`;
const arc = a => Array.from({length:75}, (_, i) => {
      const t = i / 74;
      const x = 68 - 38 * Math.exp(-(((t - .29 - a * .12) / .16) ** 2))
        - 25 * Math.exp(-(((t - .79 + .17 * a) / .113) ** 2)) + 7 * Math.sin(14 * t + 2 * a) - 17 * a;
      return (i ? "L" : "M") + x.toFixed(1) + " " + (820 * t).toFixed(1);
    }).join("");
const fringe=`<svg class="ww-mini12__shore" viewBox="0 0 94 820" preserveAspectRatio="none" aria-hidden="true">
 <path fill="currentColor" d="${arc(.98)}L97 820L97 0Z"/>
 ${Array.from({length:22},(_,i)=>`<path d="${arc(i/22)}" stroke="currentColor" fill="none" stroke-width="${i%5?.85:1.4}" opacity="${(.22+i*.018).toFixed(2)}"/>`).join("")}
</svg>`;
const preview=`<button type="button" class="ww-mini12" id="mini" data-try-menu aria-haspopup="dialog" aria-label="在英文首頁開啟這款側欄">
 <svg viewBox="0 0 400 280" preserveAspectRatio="none" aria-hidden="true">
  ${Array.from({length:24},(_,i)=>`<path fill="none" stroke="currentColor" stroke-width=".8" d="M-5 ${169+3*i}Q110 ${248-2*i} 224 ${163+i*3}T420 ${184+2*i}"/>`).join("")}
 </svg>
 <span class="ww-mini12__page" lang="en">${fringe}
 <span><img src="${mark("abyss")}" alt=""><img src="${mark("pearl")}" alt="">Close　×</span>
 ${each(["Surface","Approach","Services","First meeting","Projects","People","Contact"],(s,i)=>`<span ${i===4?"data-position":""}><b>0${i}</b><span>${s}</span><small>Here</small></span>`)}
 </span>
</button>`;
const keys=["index","shift","manual","papers"];
const starts=`<div id="entry-points">
 ${controls}
 <p class="ww-fw__aside" id="saved-menu" hidden role="status"></p>
 <div class="ww-entrypoints12">${each(keys,(s,i)=>key("0"+(i+1)+"　"+["找文章、轉介","交接練習","查元件","翻商務文件"][i],`data-open="${s}" aria-haspopup="dialog"`,"plain"))}</div>
 <details id="recommendations"><summary>展開整套建議</summary>${each(model.topics.slice(1),(s,i)=>`<p><strong>${model.phases[i+1]}</strong>${model.groups.filter(k=>model.families[k]===s).map(k=>model.variants[k][0][1]).join("、")}</p>`)}</details>
</div>`;
const trials=`<div id="tests" class="ww-trials" hidden>
 <div class="ww-trials__rail" id="versions" role="group" aria-label="切換比較，試看不會代答"></div>
 <div class="ww-trials__tools" id="bench">
   <span class="ww-fw__aside" id="how"></span>
   ${key("試開側欄 "+icon("expand"),'data-try-menu aria-haspopup="dialog" id="touch-menu"',"link")}
   ${key("完整試用 "+icon("expand"),'id="larger" data-full aria-haspopup="dialog"',"link")}
 </div>
 ${starts}
 ${preview}
 <div class="ww-trials__body" id="specimen">${edition}</div>
 <div class="ww-trials__choice" id="record">
  <span id="active-trial" role="status"></span>
  ${key("選這款",'id="take"',"nav ww-fw__nav--key")}
 </div>
 <div class="ww-trials__mix" id="selection" hidden></div>
</div>`;
const modals=`<dialog class="ww-room09 ww-book-trial" id="combined" aria-label="完整試用">
 <div class="ww-room09__bar">
  ${key(icon("back")+" 回問卷",'id="close-room"',"plain")}
  <span class="ww-fw__aside" role="status" id="version-line">英文合樣</span>
  ${key("重設試用",'id="fresh"',"link")}
 </div>
 <div class="ww-room09__paper">
  <div id="room-place"></div>
  <div class="ww-room09__foot"><span class="ww-fw__aside">示例只在本頁保留。</span>${key("回到問卷 "+icon("back"),'id="fold-end"',"link")}</div>
 </div>
</dialog>
<dialog class="ww-room09 ww-navroom12" id="nav-room" aria-label="連續試開官網選單">
 <div class="ww-room09__bar">
  ${key(icon("back")+" 回問卷",'id="close-nav"',"plain")}
  <span id="site-pick" class="ww-fw__aside">只供試看</span>
  ${key("看目前搭配",'id="carry"',"link")}
 </div>
 ${lab}
 <div id="carry-panel" hidden>
  <p id="carry-words"></p>
  <p>按「選這組」會取代側欄四題的選擇，您可以逐題修改。選原版只記錄原潮線。舊備註若已失效會暫時保留。</p>
  ${key("繼續試",'id="not-now"',"link")}
  ${key("選這組",'id="confirm-nav"',"nav ww-fw__nav--key")}
 </div>
</dialog>`;
const body=`${bar}
<main id="main" tabindex="-1">
 <noscript><div class="ww-fw__frame ww-fw__intro ww-fw__stack">
  <h1>側欄、轉介與共用系統</h1>
  <p>這是靜態閱讀版。請把檔案存下，用支援 JavaScript 的瀏覽器開啟以試用。也可以直接回覆想討論的題目。</p>
  ${each(model.items,q=>`<h2>${q.title}</h2><p>${q.lead}</p><ul>${each(q.rows,r=>`<li>${r[1]}。${r[2]}</li>`)}</ul>`)}
 </div></noscript>
 <div id="flow" hidden>${each(model.items,question)}</div>
 ${result}
</main>
${trials}
${modals}
<script>${system}</script>
<script>
(()=>{
"use strict";
${logic}
${local("flow.js")}
${runtime}
${frameCode}
${local("trials.js")}
})();
</script>`;
assemble(title,body,"ww-fieldwork ww-entrance ww-revisit ww-impressions ww-controls09 ww-controls ww-review11 ww-review12","ww-cis-review-12.html","zh-Hant");
