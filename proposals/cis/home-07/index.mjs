import {btn,each,icon,mark} from "./lib.mjs";
import {vignettes,edge,water,soundings} from "./plates.mjs";
export const pages=[
 ["top","Surface","Try the sea or start a chat"],
 ["approach","Approach","What we look for in a partner"],
 ["services","Services","AI, software, and the web"],
 ["conversation","First meeting","Three first conversations"],
 ["work","Projects","Seven projects to try"],
 ["people","People","Our name and the team"],
 ["contact","Contact","Write to Walking Whale"]
];
export const modes=[
 ["a","Waterline","潮線"],["b","Soundings","測深"],["c","Marginalia","對頁"],["d","Plates","圖鑑"],["e","Low tide","掌心"]
];
const motion=`<svg width="28" height="22" aria-hidden="true" viewBox="0 0 28 22" fill="none" stroke="currentColor" stroke-width="1.4">
 ${each([4,8,12,16,20,24],(x,i)=>`<path d="M${x} ${[9,6,2,5,7,9][i]}V${[13,16,20,17,15,13][i]}"/>`)}
 </svg><span id="motion-word">Pause</span>`;
const lines=`<svg aria-hidden="true" viewBox="0 0 30 24" width="30" height="24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round">
 <path d="M2 6H16Q22 6 28 4"/><path d="M2 12H28"/><path d="M2 18H11Q19 18 26 20"/>
</svg>`;
export const masthead=`<a class="ww-skip-link" href="#main">Skip to main content</a>
<header class="ww-hm__mast" id="mast">
 <div class="ww-hm__rail">
  <a class="ww-hm__home" aria-label="Walking Whale, back to the surface" href="#top" hidden id="brand">${mark()}${mark("pearl")}</a>
  <div id="rest">${btn(motion,'id="motion" aria-label="Pause motion" aria-pressed="false"')}</div>
  <nav aria-label="Shortcuts" id="desktop">
   ${each([2,4,6],i=>`<a href="#${pages[i][0]}">${pages[i][1]}</a>`)}
  </nav>
  ${btn(`<span>Menu</span>${lines}`,'id="toggle" aria-expanded="false" aria-haspopup="dialog" aria-controls="menu"')}
 </div>
</header>
${btn("Menu "+lines+'<span aria-hidden="true" id="low-name"></span>','id="low-toggle" hidden aria-haspopup="dialog" aria-controls="menu" aria-expanded="false"')}`;

export const drawer=`<dialog id="menu" class="ww-atlas-index" lang="en" aria-label="Page navigation" data-design="a">
 <div class="ww-ix__shade" data-outside aria-hidden="true"></div>
 <div class="ww-ix__leaf" id="folio">
  <div class="ww-ix__edge" aria-hidden="true">${edge()}</div>
  <div class="ww-ix__tide" aria-hidden="true">${water()}</div>
  <div class="ww-ix__crease" aria-hidden="true"></div>
  <div class="ww-ix__head">
   <div class="ww-ix__title">${mark()}${mark("pearl")}</div>
   <button id="shut" type="button" autofocus>Close ${icon("close")}</button>
  </div>
  <div class="ww-ix__scroll" id="contents">
   <nav aria-label="Sections">
    <div class="ww-ix__chart" aria-hidden="true">${soundings()}</div>
    <span class="ww-ix__lamp" aria-hidden="true"></span>
    ${each(pages,([id,name,note],i)=>`<a href="#${id}" draggable="false" data-jump-to="${id}">
     <span class="ww-ix__no">0${i}</span>
     ${i?`<span class="ww-ix__plate" aria-hidden="true">${vignettes[i-1]}</span>`:""}
     <span class="ww-ix__chapter">${name}<small>${note}</small></span>
     <span class="ww-ix__here">Here</span>${icon()}
    </a>`)}
   </nav>
  </div>
  <div class="ww-ix__foot">
   <div class="ww-ix__utility"><span id="design-label" aria-live="polite">A · Waterline</span>
     <button type="button" id="menu-motion">Pause motion</button>
   </div>
   <div class="ww-ix__studies" role="group" aria-label="Try each menu. Select the current one to replay.">
    <span>Try</span>
    ${each(modes,([id,title],i)=>`<button type="button" data-design-key="${id}" aria-pressed="${i===0}" aria-label="${id.toUpperCase()} · ${title}" data-name="${title}">${id.toUpperCase()}</button>`)}
   </div>
  </div>
 </div>
</dialog>`;
