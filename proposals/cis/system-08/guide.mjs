import {sample,read,assemble,system,mark,each} from "./common.mjs";
import {brand,icon} from "../home-06/lib.mjs";
import {stories} from "../home-07/story.mjs";
import {creatures,operations,ocean,weave,signs} from "./plates.mjs";
import {run,line,curve,sin,cos,wrap} from "../first-meeting-04/engrave.mjs";
import {storyTitle} from "./story.mjs";

const esc=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const sections=[
 ["chapter-nav","Chapter navigation","章節導覽","換一個章節，看看選中位置與圖面的變化。平板和窄螢幕可以從右上角開啟潮線選單。"],
 ["story-switch","Story switcher","故事切換","先讀一段，再換另一個情境。也可以用左右方向鍵切換，用 Home 或 End 到第一則或最後一則。下方是三段虛構對話。"],
 ["project-meta","Project metadata","案例標籤","先讀操作圖，再用編號、行業和任務定位案例。標籤保持靜態。只有實際篩選時，才使用能點擊的控制項。"]
];
const code=(key,title,s,notes)=>`<details class="ww-kit__code">
 <summary>${title} ${icon("add")}</summary>
 <div class="ww-kit__notes">
  <div>${each(notes,t=>`<p>${t}</p>`)}</div>
  <div class="ww-kit__sample">
   <div class="ww-kit__status"><span lang="en">${key==="setup"?"HTML":"components/"+key}</span>
    <button type="button" data-take="${key}">${icon("copy")} 複製 HTML</button></div>
    <pre tabindex="0" aria-label="${title}" lang="en"><code id="code-${key}">${esc(s)}</code></pre>
    <div role="status" class="ww-fw__aside" data-confirm="${key}"></div>
  </div>
 </div>
</details>`;
const navSource=sample("chapter-nav");
const nav=navSource.replaceAll("../../assets/mark/walking-whale-navigation-abyss.svg",mark("abyss"));
const parts=["Surface","Approach","Services","First meeting","Projects","People","Contact"];
const messages=["Bespoke AI systems and software","We work with people before we work on systems","What we build","Before we build","Across industries","Why a walking whale?","Where would you like to begin?"];
const swell=wrap(line(run(52,i=>curve(96,t=>[
  740*t,104+i*2.24+57*cos(t*7.42-.016*i)+8*sin(22*t+i*.056)+16*cos(13*t+.03*i)
 ])),1.6,"mid"),"Surface waves","0 0 740 336");
const illustrations=[
 swell,creatures[4],
 `<div class="ww-pigment" data-plate="sea" data-ink="p0">${ocean}</div>`,
 `<div class="ww-kit__miniatures">${signs.join("")}${weave}</div>`,
 `<div class="ww-pigment" data-plate="work" data-ink="p0" data-view="0">${operations[0].svg}</div>`,
 creatures[0],`<div class="ww-logo-slot ww-logo-slot--sm">${brand("pearl").replace("ww-logo--stacked","ww-logo--stacked ww-logo--sm")}</div>`
];
const navPanel=`<div class="ww-kit__options" id="widths" hidden>
 <span id="width-caption"></span>
 <div role="group" aria-label="切換範例寬度">
  <button type="button" data-set-width="full" aria-pressed="true">全寬</button>
  <button type="button" data-set-width="narrow" aria-pressed="false">窄欄</button>
 </div>
</div>
<div id="rail-sample" class="ww-kit__instance" lang="en">
 ${nav}
 <div class="ww-kit__ocean" aria-live="polite">
  <div>${each(parts,(s,i)=>`<div id="route-en-${i||"home"}" tabindex="-1" data-caption>
   <p><span>0${i}</span> ${s}</p><h3>${messages[i]}</h3>
  </div>`)}</div>
  <div class="ww-kit__illustrations" aria-hidden="true">${each(illustrations,(img,i)=>`<div data-diagram="${i}"${i!==2?" hidden":""}>${img}</div>`)}</div>
 </div>
</div>
${code("chapter-nav","導覽用法與 HTML",navSource,[
 "只寫一次章名與目的地。複製後，請把示例錨點換成頁面中的章節 ID。頁內有多組時，每組 ID 必須唯一。",
 "一般滑鼠桌機在可用寬度大於 1024 px，且章名放得下時顯示整列。平板觸控和窄欄都改用右上角選單。這裡的寬度由元件本身決定。",
 "潮線展開 580 毫秒，收回 315 毫秒，選章後以 235 毫秒收起。向右滑、點外側、關閉按鈕和 Esc 都能回到原處。依裝置偏好減少動態。"
])}`;
const storySource=sample("story-switch");
const illustrated=storySource.replace(/(<button [^>]*?class="ww-stories__tab"[^>]*>)([^<]+)(<\/button>)/g,(_,a,t,b)=>{
 const item=stories.find(s=>s.title===t);
 if(!item)throw Error(t);
 return a+storyTitle(item)+b;
});
const dialogues=`<div class="ww-kit__instance ww-kit__voices" lang="en">
 ${illustrated}
</div>
${code("story-switch","切換用法與 HTML",storySource,[
 "試用版帶三張線稿。複製的是可以換字的精簡範例，省去插圖後仍有完整的標題與操作。需要圖時放在按鈕裡，並保留可見名稱。",
 "每一個 tab 只控制對應的內容。選中項目有底色和底線，焦點另有外框。從外部連入時可以指定起始情境。",
 "對話使用 data-ww-frame 分段。單段故事可以直接放在文章裡。關閉 JavaScript 時，所有故事與回覆都能依序閱讀。"
])}`;
const caseSource=sample("project-meta");
const cases=`<div class="ww-kit__projects" lang="en">
 ${each([["floor","03","Dining","AI reservations"],["access","05","Property","Access control"],["lineage","06","Heritage","Digital records"]],([k,id,area,task])=>{
   const row=operations.find(r=>r.key===k);
   const labels=caseSource.replace("03</li>",id+"</li>").replace("Dining",area).replace("AI reservations",task);
   return `<article>
    <div class="ww-pigment" data-ink="p0" data-stock="${row.stock}" data-plate="work" data-view="1">${row.svg}</div>
    ${labels}
    <h3>${row.title}</h3>
   </article>`;
 })}
</div>
<p class="ww-fw__aside">案例圖為操作示意，資料為虛構內容。</p>
${code("project-meta","標籤用法與 HTML",caseSource,[
 "編號用 IBM Plex Mono，行業與工作內容用 Inter。行業和任務中間的骨色線讓標籤不需要外框。長詞可以自然換行。",
 "在深藍底使用 ww-project-meta--reverse。不加互動角色、不強調滑過，也不增加 Tab 停留點。"
])}`;
const setup=`<link rel="stylesheet" href="../../css/reading-fonts.css">
<link rel="stylesheet" href="../../dist/ww.css">
<script src="../../dist/ww.js" defer></script>`;
const body=`<a class="ww-skip-link" href="#main">跳到主要內容</a>
<main id="main" class="ww-kit__wrap">
 <div class="ww-kit__header">
  <div class="ww-logo-slot ww-logo-slot--sm">${brand().replace("ww-logo--stacked","ww-logo--stacked ww-logo--sm")}</div>
  <span class="ww-fw__cap" lang="en">Interface <br>studies 08</span>
 </div>
 <header class="ww-kit__lead">
  <div>
   <h1 lang="en">Shared <em>components</em></h1>
   <p>這三個元件用在英文首頁，也能獨立放進提案、長文和案例。下方可實際操作，展開各節可複製 HTML。</p>
  </div>
  <div aria-hidden="true">${creatures[2]}</div>
 </header>
 <nav class="ww-kit__contents" aria-label="手冊目錄">
  ${each(sections,([key,,name],i)=>`<a href="#${key}"><span>0${i+1}</span>${name} ${icon()}</a>`)}
 </nav>
 ${code("setup","載入字體、樣式與程式",setup,[
  "範例採用元件原始檔所在的位置。使用離線素材包時，把頁面放進 components 下的範例資料夾即可沿用這些路徑。放在其他位置時，請調整連結與圖片路徑。",
  "只需載入一次。三件元件都使用同一份 ww.css 和 ww.js。整套素材放在本機即可使用。"
 ])}
 ${each(sections,([key,en,zh,lead],i)=>`<section id="${key}" class="ww-kit__page">
  <div class="ww-kit__chapter">
   <div><p class="ww-fw__cap"><span>0${i+1}</span> ${zh}</p><h2 lang="en">${en}</h2></div>
   <p>${lead}</p>
  </div>
  ${[navPanel,dialogues,cases][i]}
  ${process.argv.includes("--kit")?`<a class="ww-fw__nav" href="components/${key}/${key}.html">另開中英範例 ${icon()}</a>`:""}
 </section>`)}
 <footer class="ww-kit__foot"><p class="ww-fw__cap" lang="en">Walking Whale　/　08</p><a href="#main">回到目錄</a></footer>
</main>
<script>${system}</script>
<script>
(()=>{"use strict";
${read("guide.js")}
})();
</script>`;
if(process.argv.includes("--kit")){
 // The source kit exercises the distributed files through ordinary relative links.
 const linked=body.replace(`<script>${system}</script>`,'<script src="dist/ww.js"></script>')
  .replaceAll(mark("abyss"),"assets/mark/walking-whale-navigation-abyss.svg")
  .replaceAll(brand().match(/src="([^"]+)"/)[1],"assets/wordmark/walking-whale-wordmark-stacked-abyss.svg")
  .replaceAll(brand("pearl").match(/src="([^"]+)"/)[1],"assets/wordmark/walking-whale-wordmark-stacked-pearl.svg");
 process.stdout.write(`<!doctype html>
<html lang="zh-Hant">
<head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1">
 <title>Walking Whale　共用元件手冊 08</title>
 <link rel="icon" type="image/png" href="assets/icon/walking-whale-favicon-32.png">
 <link rel="stylesheet" href="css/reading-fonts.css">
 <link rel="stylesheet" href="dist/ww.css">
</head>
<body class="ww-fieldwork ww-kit">
${linked}
</body>
</html>`);
}else assemble("Walking Whale　共用元件手冊 08",body,"ww-fieldwork ww-kit","ww-cis-components-08.html","zh-Hant");
