// The two static review sheets use the same plates, master and live page captures.
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {sheet} from "../../../tools/graphics/atlas.mjs";
import {data} from "../../../tools/graphics/offline.mjs";
import {brand,pad,each,eyebrow} from "./common.mjs";
import {cabinet,keyTag} from "./engravings.mjs";
import {poolArt,timepiece} from "../reading-11/art.mjs";
const dir=process.argv[2];
const image=name=>data("image/png",readFileSync(join(dir,name+".png")));
const css=`<style>
* {box-sizing:border-box}
body.ww-fieldwork { margin:0; padding:64px 82px 44px; background:var(--chalk); color:var(--navy); }
body.ww-fieldwork * { text-wrap:pretty; }
h1,h2 {color:var(--navy);letter-spacing:0;font-family:var(--display);font-weight:400;}
h1 {font-size:61px;line-height:1.08;}
h2 {font-size:39px;line-height:1.18;}
h1 em,h2 em {font-style:normal;color:var(--sea);}
header,footer,.stamp,.intro,.index {display:flex;justify-content:space-between;align-items:center;gap:1.5rem;}
header {padding-bottom:45px;border-bottom:1px solid var(--hair);}
footer {border-top:1px solid var(--hair);padding-top:29px;font:400 17px/1.52 var(--serial);color:var(--sea);}
header img.ww-logo {width:222px;height:auto;}
header b {font:400 17px/1.5 var(--serial);color:var(--sea);text-transform:uppercase;letter-spacing:.13em;}
header b span {color:var(--navy);margin-right:20px}
.stamp p {font:400 19px/1.45 var(--ui);letter-spacing:0;margin-top:9px;}
body.ww-fieldwork .stamp {display:block;text-align:right;}
.intro {padding:50px 0 42px;}
.intro p {font:400 21px/1.6 var(--book);max-width:52ch;}
.menu {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:32px;margin-block:2px 53px;}
.menu img {width:100%;height:auto;border:1px solid var(--hair);display:block;}
.menu article .index {margin:19px 0 13px;justify-content:flex-start; gap:20px;}
.menu .index b {font:400 18px var(--serial);color:var(--sea);}
.menu .index h2 {font-size:33px;}
.menu p {font:400 18px/1.5 var(--ui);max-width:35ch;}
.four {padding:55px 0 62px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:86px;row-gap:60px;}
.four article {border-top:1px solid var(--hair);padding-top:29px;}
.four article>p:first-child {font:400 17px/1.5 var(--serial);color:var(--sea);text-transform:uppercase;letter-spacing:.1em;}
.four article>p:first-child span {margin-right:18px;}
.four h2 {margin:19px 0 13px;}
.four article>p {font:400 21px/1.55 var(--book);max-width:36ch;}
.example {display:flex;align-items:center;justify-content:center;height:360px;margin-top:34px;}
.example img {display:block;max-width:100%;max-height:100%;}
.example svg { max-height:100%; }
.bound img {border:1px solid var(--hair);}
.footer-note {font:400 17px var(--serial); color:var(--sea);}
section.lead {display:grid;grid-template-columns:1fr 1.1fr;gap:80px;align-items:center;padding-block:62px 10px;}
.lead h1 {font-size:67px;line-height:1.08;margin-bottom:27px;}
.lead p {font:400 23px/1.53 var(--book);max-width:34ch;}
.lead svg {max-height:300px}
.proof {display:grid;grid-template-columns:repeat(3,1fr);gap:12px;}
.proof img {height:auto;width:100%;border:1px solid var(--hair);}
#cards img {width:100%;}
</style>`;
const head=(a,b)=>`<header>${brand()}<div class="stamp"><b><span>12</span> ${a}</b><p>${b}</p></div></header>`;
const foot=text=>`<footer><span>Walking Whale　 /　 Design system</span><span>${text}</span></footer>`;
const cut=[
 ["Paper edge","The chapter numbers hold a single edge. One short line marks the current page."],
 ["Plain page","Only the seven names remain. The sea is still visible on the left."],
 ["Short index","The menu ends at the last control. The lower part of the page stays in view."],
 ["Reverse","A deep blue page. The numbers move to the far edge."]
];
function publish(name,html){
 writeFileSync(join(dir,name+".html"),sheet("Walking Whale",html,"ww-fieldwork","en").replace("</head>",css+"</head>"));
}
publish("menus",head("Chapter navigation","Four compact menus")+`<div class="intro"><h1>Open it <em>again</em></h1><p>One movement for the whole menu. Choose a chapter, then open the index again to see where you are.</p></div>
<div class="menu">${each(cut,([tag,desc],i)=>`<article><img alt="${tag}" src="${image("n"+(i+1))}"><div class="index"><b>N${i+1}</b><h2>${tag}</h2></div><p>${desc}</p></article>`)}</div>`+foot("Same page　 /　 390 × 750 px"));
publish("transfer",head("Reading and handover","Index, class desk, guide and business papers")+`<section class="lead"><div><h1>Questions<br>we <em>keep</em></h1><p>A colleague forwards a case. A new shift picks up a question. What needs to travel with the work?</p></div>${cabinet()}</section>
<div class="four">
 <article>${eyebrow("01","Pass it on")}<h2>One place <em>left</em></h2><p>A question and a working detail, ready to share with a colleague.</p><div class="example bound"><img src="${image("one-place-left")}"></div></article>
 <article>${eyebrow("02","Class desk")}<h2>Between <em>shifts</em></h2><p>See what changed before offering another time or asking the next shift.</p><div class="example"><img src="${image("state")}"></div></article>
 <article>${eyebrow("03","Component guide")}<h2>A working <em>index</em></h2><p>Find a part, read the rule and check what changed since the earlier specimen.</p><div class="example"><img src="${image("part")}"></div></article>
 <article>${eyebrow("04","Business papers")}<h2>From a <em>first call</em></h2><p>Eight printable pages follow one question from a conversation to a decision.</p><div class="example proof">${each([3,6,8],k=>`<img src="${image("paper-"+k)}">`)}</div></article>
</div>`+foot("Illustrative records　 /　 12"));
