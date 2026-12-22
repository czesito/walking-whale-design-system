// A single printable plate of actual comparison states. This temporary file
// exists only while the packager captures the high-resolution index.
import {writeFileSync} from "node:fs";
import {sheet} from "../../../tools/graphics/atlas.mjs";
import {brand,each,icon} from "../home-06/lib.mjs";
import {system} from "../system-08/common.mjs";
import {diagram} from "./plate.mjs";
import {matrix,initial,pins} from "./print.mjs";
import {local} from "./runtime.mjs";
import {voices} from "./voices.mjs";
import {desk} from "./desk.mjs";

const number=(id,topic)=>`<p class="folio"><span>${id}</span>${topic}</p>`;
const groups=[
  ["D1","Separate the inks　 /　 L0","Pull the two layers away from the sheet."],
  ["D2","Check the register　 /　 L1","Move the copper ink until all four crosses line up."],
  ["D3","Look closer　 /　 L1","Follow the thin white edge around the fin."]
];
const examples=each(groups,([ref,title,description],i)=>`<section id="version-${i}">
 ${number(ref,title)}
 ${diagram.replace(/\b(id|for)="([^"]+)"/g,'$1="v'+i+'-$2"').replace(/#press-wing|#press-glass/g,a=>a.replace("#","#v"+i+"-"))}
 <p class="aside">${description}</p>
</section>`);
const art=`<header class="folio-head">
 <div>${number("10","Walking Whale　 /　 Interface studies")}
 <h1>Two inks, <em>one whale.</em></h1></div>
 <div class="ww-logo-slot">${brand()}</div>
</header>
<div class="press-grid">${examples}</div>
<article>
 <section class="meet">
  ${number("S2","First meeting")}
  <h2>Choose a conversation</h2>${voices(true)}
 </section>
 <section class="roles">
  ${number("S1","The print room")}
  <h2>Three pairs of eyes</h2>${voices()}
 </section>
</article>
<div class="layout">
 <div>${number("03","Proof desk")}<h2>What goes<br>to press?</h2><p class="aside">A paper sample, a print run and a record of the last save.</p></div>
 ${desk}
</div>
<footer><span>Walking Whale　 /　 Design system</span><span>Fictional workshop　 ·　 English proof　 /　 10</span></footer>
<script>${system}</script>
<script>
(()=>{
 const pinData=${JSON.stringify(pins)},initial=${initial};
 ${matrix.toString()}
 ${local("figure.js").replaceAll('q("#expose")','q("input")').replaceAll('q("#join")','q(".ww-action")').replaceAll('q("#reading")','q("figcaption p")')}
 ${local("desk.js")}
 for(const [i,el] of Array.from(document.querySelectorAll(".ww-edition10")).entries()){
  const entry=openPrint(el);
  entry.view("d"+(i+1),false);entry.style(i?"l1":"l0","g1");
 }
 const table=proofDesk(document.querySelector("#desk"));
 document.getElementById("save-proof").click();
 setTimeout(()=>document.body.dataset.ready="true",1080);
})();
</script>`;
const style=`<style>
 body.ww-fieldwork {min-width:1600px;padding:56px 76px 41px}
 .folio-head,footer {display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--hair);padding-bottom:42px}
 .folio-head .ww-logo-slot{margin-right:-24px}
 .folio-head h1{font:400 83px/1.1 var(--display);letter-spacing:-.01em;margin-top:1.24rem}
 .folio-head h1 em{font:inherit;color:var(--sea)}
 body.ww-fieldwork h2{font:400 43px/1.18 var(--display);margin:1.2rem 0 2.25rem;text-wrap:balance}
 .folio{display:flex;align-items:center;gap:1.12rem;color:var(--sea);font:400 18px/1.42 var(--serial);letter-spacing:.115em;text-transform:uppercase}
 .folio>span{display:inline-flex;align-items:center;gap:1.1rem;color:var(--navy);letter-spacing:.06em}
 .folio>span::after{content:"";width:49px;height:1px;background:var(--hair)}
 .press-grid{display:grid;grid-template-columns:1.95fr 1fr;gap:48px 54px;padding-block:52px 56px}
 .press-grid section:first-child{grid-row:span 2;align-self:start}
 .press-grid .ww-edition10{margin-top:18px}
 .press-grid .ww-edition10 :is(.ww-edition10__rail,.ww-edition10__tools,figcaption){display:none}
 .press-grid .ww-edition10__stage{background:transparent}
 .press-grid .aside{font:400 18px/1.48 var(--ui);color:var(--sea);margin-top:1.02rem}
 .press-grid #version-0 .aside{font:400 29px/1.39 var(--book);color:var(--navy);margin-top:2rem;max-width:35ch}
 .press-grid #version-0 .ww-edition10__stage{margin-top:65px}
 .press-grid .ww-edition10__pins [data-tagline] text{font-size:17px}
 .press-grid .ww-edition10__pins [data-tagline] tspan{font-size:15px}
 body>article,.layout{display:grid;border-top:1px solid var(--hair);padding-block:58px;gap:73px;grid-template-columns:1fr 1fr}
 .roles .ww-voices .ww-stories__panel{padding-top:1rem}
 .roles .ww-stories__panel>p,.roles .ww-stories__panel>button{display:none}
 .meet .ww-stories__panel{display:none}
 .meet .ww-voices__stream{bottom:26%}
 .meet .ww-voices .ww-stories__tabs{border-bottom:0}
 .layout{grid-template-columns:2fr 5fr}
 body.ww-fieldwork .layout h2{font-size:52px;line-height:1.17;margin-bottom:1.75rem}
 .layout .aside{font:400 20px/1.52 var(--book);max-width:28ch}
 #desk .ww-desk__index,#desk .ww-desk__edit header,#desk [data-part="memo"],#desk [data-part=fail],#desk .ww-desk__check{display:none}
 #desk .ww-desk__fields{display:grid;grid-template-columns:1.4fr 1fr;gap:53px;align-items:center}
 #desk .ww-desk__finish{display:flex;align-items:center;gap:52px;margin-top:35px}
 #desk .ww-desk__receipt{margin:0;min-height:0;font-size:17px}
 #desk .ww-desk__finish .ww-quiet{display:none}
 #desk .ww-desk__fields label{font-size:17px}
 #desk .ww-entry__help{font-size:16px}
 #desk #stocks legend{font-size:17px}
 footer{padding:30px 0 0;color:var(--sea);border:0;border-top:1px solid var(--hair);font:400 16px/1.5 var(--serial);letter-spacing:.025em}
</style>`;
writeFileSync(process.argv[2],sheet("Two inks, one whale",art,"ww-fieldwork ww-controls","en").replace("</head>",style+"</head>"));
