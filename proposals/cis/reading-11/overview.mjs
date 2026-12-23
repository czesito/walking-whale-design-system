// A single proof sheet made from the same drawings and live class rows.
// The board is an intermediate for PNG capture only.
import {writeFileSync} from "node:fs";
import {sheet} from "../../../tools/graphics/atlas.mjs";
import {brand,each} from "../home-06/lib.mjs";
import {read,system} from "../system-08/common.mjs";
import {book,behavior} from "./book.mjs";
import {copy} from "./story.mjs";
import {timepiece,poolArt} from "./art.mjs";
import {eyebrow} from "./reading.mjs";
const home=read("../ww-cis-home-11.html");
const sea=home.match(/<figure data-ww-plates class="ww-hm__column[^]*?<\/figure>/)?.[0];
const meeting=home.match(/<div id="meeting"[^]*?(?=<div id="scenes")/)?.[0];
if(!sea||!meeting)throw Error("Check the two home studies");
const layout=`<header class="proof-top">
 <div class="ww-logo-slot">${brand()}</div>
 <div>${eyebrow("11","Reading & operations")}<p>Walking Whale　 /　 Interface studies</p></div>
</header>
<div class="proof-art">
 <div>${eyebrow("01","Otter Swim Club")}
  <h1>One place <em>left</em></h1>
  <p class="stand">${copy.case.intro}</p>
 </div>
 <figure>${poolArt()}<figcaption>Fig. 01　 /　 17:00　 ·　 Illustrative class plan</figcaption></figure>
</div>
<div class="mid">
 <section class="proof-essay">
  ${eyebrow("02","Field note")}
  <h2>Before we <em>say yes</em></h2>
  ${timepiece()}
  <blockquote>${copy.essay.quote}</blockquote>
 </section>
 <section class="proof-data">
  ${eyebrow("03","Class desk")}
  <h2>Which class <em>has room?</em></h2>
  <div id="proof-list"></div>
 </section>
</div>
<section class="strip">
 <aside class="ocean"><div class="ww-home ww-issue11 ww-atlas" id="services" data-interactive>${sea}</div></aside>
 <div class="proof-voices">${eyebrow("04","First meeting")}
  <h2>Before we <em>build</em></h2>
  ${meeting.replace('data-ww-stories','data-enhanced').replace('data-ww-rotate="9000"','').replace('<div class="ww-voices__pages">','')}
  <blockquote>“We’ve scanned every letter. I still spend hours finding the ones about the station.”</blockquote>
  </div></div>
 </div>
</section>
<footer><span>Walking Whale　/　Design system</span><span>Illustrative data　 ·　 11</span></footer>
<div id="generator" hidden>${book}</div>
<script>${system}</script>
<script>
(()=>{
 ${behavior()}
 journal.roster.sample("list");
 journal.open("desk",{scroll:false});
 journal.roster.open("17:00",false,false);
 const content=document.getElementById("desk");
 document.getElementById("proof-list").append(content);
 document.querySelector("[data-station-key]").setAttribute("aria-pressed","true");
 document.getElementById("read-archive").setAttribute("aria-selected","true");
 document.fonts.ready.then(()=>{document.body.dataset.ready="true";});
})();
</script>`;
const styles=`<style>
 body.ww-fieldwork{min-width:1600px;padding:38px 86px;color:var(--navy);background:var(--chalk)}
 .proof-top,footer{display:flex;justify-content:space-between;align-items:center;padding:0 0 26px;border-bottom:1px solid var(--hair)}
 .proof-top .ww-logo-slot{margin-left:-23px}
 .proof-top>div:last-child{text-align:right}
 .proof-top>div:last-child p+p,footer,.proof-art figcaption{color:var(--sea);font:400 18px/1.46 var(--serial);letter-spacing:.03em}
 .proof-top>div:last-child p+p{margin-top:12px;font:400 20px/1.46 var(--ui)}
 .proof-art,.mid,.strip{display:grid;gap:85px;grid-template-columns:4fr 5.6fr;padding:72px 0;border-bottom:1px solid var(--hair);align-items:center}
 .ww-fieldwork .ww-ink-label{font:400 18px/1.46 var(--serial);letter-spacing:.14em;color:var(--sea);text-transform:uppercase}
 .ww-ink-label span{margin-right:24px;color:var(--navy)}
 .ww-fieldwork h1{font:400 79px/1.1 var(--display);letter-spacing:-.01em;margin:22px 0 28px}
 .ww-fieldwork h2{font:400 47px/1.18 var(--display);margin:19px 0 27px}
 .ww-fieldwork :is(h1,h2) em{font:inherit;color:var(--sea)}
 .proof-art .stand{max-width:35ch;font:400 26px/1.46 var(--book);text-wrap:pretty}
 .proof-art figcaption{margin-top:13px}
 .mid{align-items:start;padding:62px 0}
 .mid blockquote,.strip blockquote{font:400 29px/1.36 var(--book);padding:4px 0 4px 26px;border-left:1px solid currentColor;color:var(--sea);margin:40px 0 0;text-wrap:pretty}
 .proof-essay svg{margin-top:91px}
 .proof-essay blockquote{margin-top:84px}
 .proof-data #desk{margin:0}
 .proof-data #desk :is(.ww-register__opening,.ww-register__guide,.ww-find,.ww-register__foot,.ww-batch,.ww-register__check,.ww-batch__result,.ww-register__end,#close-class,.ww-arrival__feedback,[data-hold-editor],#return-case){display:none}
 .proof-data #desk .ww-arrival{padding:21px 14px 16px;width:100%}
 .proof-data #desk :is(.ww-register__time,[data-total],[data-holds],.ww-register__left,[data-row-open]){font-size:21px}
 .proof-data #desk :is(small,[data-heading] button,.ww-folio-no,dt){font-size:17px}
 .proof-data .ww-register__list :is(th,td){padding-block:11px}
 .proof-data #desk .ww-arrival :is(dl,.ww-arrival__map){margin-block:15px}
 .strip{gap:86px;padding:62px 0 66px;grid-template-columns:4fr 5.6fr}
 .ocean .ww-home{background:var(--navy);padding:27px;min-height:0;margin:0}
 .ocean .ww-hm__column{width:100%;margin:0;position:static}
 .ocean .ww-sheets__art{position:relative}
 .ocean #column :is(figcaption,.ww-sheets__controls){display:none}
 .ocean [data-slice]{opacity:1}
 .ocean button[data-station-key]{height:47px;width:47px}
 .ocean #column .ww-sheets__art button[data-station-key]{position:absolute;right:7.18%;background:var(--navy);color:var(--sky)}
 .ocean #column .ww-sheets__art button[data-station-key="0"]{top:15.48%;background:var(--chalk);color:var(--navy)}
 .ocean #column .ww-sheets__art button[data-station-key="1"]{top:48.45%}
 .ocean #column .ww-sheets__art button[data-station-key="2"]{top:81.3%}
 .proof-data #desk tr th:last-child{display:none}
 .strip #meeting{border:0;padding:0;margin-top:45px}
 .strip .ww-voices__layout{grid-template-columns:33% 1fr;gap:50px}
 .strip .ww-tale__hint{display:none}
 .strip blockquote{margin-top:10px;padding:0;border:0;color:var(--navy)}
 footer{border:0;padding:30px 0 0}
</style>`;
writeFileSync(process.argv[2],sheet("One place left",layout,"ww-fieldwork ww-controls","en").replace("</head>",styles+"</head>"));
