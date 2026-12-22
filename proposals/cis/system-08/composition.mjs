// The artwork is cloned from the same document templates at first use.
// This is an editorial colour proof. It never writes to the home page.
import {each,sample} from "./common.mjs";
import {stories} from "../home-07/story.mjs";
import {key} from "../first-meeting-04/ui.mjs";
import {operations,animals} from "./plates.mjs";
const art=id=>`<div data-picture="${id}"></div>`;
const cap=(num,name,area)=>`<div class="ww-spread__cap"><span>${num}　${name}</span><span lang="zh-Hant" data-recipe="${area}"></span></div>`;
const labels=sample("project-meta");
const cases=[["floor","03","Dining","AI reservations"],["access","05","Property","Access control"],["lineage","06","Heritage","Digital records"]];
const story=stories.find(s=>s.id==="studio");
export const composition=`<dialog class="ww-spread" aria-label="首頁節選，配色對照" id="spread">
 <div class="ww-spread__rail">
  <div role="group" aria-label="切換整頁配色，只供試看">
   ${key("07 原印",'data-sheet="p0"',"nav")}
   ${key("建議搭配",'data-sheet="mix"',"nav")}
   ${key("目前試色",'data-sheet="mine"',"nav")}
  </div>
  ${key("收起",'id="fold"',"plain")}
 </div>
 <div class="ww-spread__legend">
  <p>英文首頁節選　<span id="spread-note" role="status"></span></p>
  <p>換色時可以留在原位比。這裡只看排版，故事和案例請在首頁操作。</p>
 </div>
 <div lang="en" class="ww-spread__body">
  <section class="ww-spread__water">
   <div>
    ${cap("02","Services","sea")}
    <h2>What we <em>build</em></h2>
    <ol>${each(["Websites &amp; commerce","Internal systems","Local AI &amp; search"],(s,i)=>`<li><span>0${i+1}</span>${s}</li>`)}</ol>
   </div>
   ${art("sea")}
  </section>
  <section class="ww-spread__stories">
   <div>
    ${cap("03","First meeting","scene")}
    <h2>Before we <em>build</em></h2>
    <p>We ask about a decision you made last week. Often, the part you barely remember doing is the part we need to understand.</p>
   </div>
   <div>
    ${art("scene")}
    <div class="ww-spread__speakers">
     ${each([story.who,"Walking Whale"],(name,i)=>`<blockquote><span>0${i+1}　${name}</span>“${story.lines[0][i]}”</blockquote>`)}
    </div>
   </div>
  </section>
  <section class="ww-spread__work">
   ${cap("04","Selected projects","work")}
   <h2>Across <em>industries</em></h2>
   <div>
    ${each(cases,([id,no,area,subject])=>`<article>
      ${art(id)}
      ${labels.replace("03</li>",no+"</li>").replace("Dining",area).replace("AI reservations",subject)}
      <h3>${operations.find(r=>r.key===id).title}</h3>
    </article>`)}
   </div>
   <small>Illustrative interfaces · Fictional data</small>
  </section>
  <section class="ww-spread__people">
   ${cap("05","Our people","fauna")}
   <h2>Why a walking <em>whale?</em></h2>
   <div>${each(animals,([id,,name])=>`<figure>${art(id)}<figcaption>${name}</figcaption></figure>`)}</div>
  </section>
 </div>
 <div class="ww-spread__end">
  <p id="spread-explain"></p>
  ${key("選建議搭配當起點",'id="use-palette"',"nav ww-fw__nav--key")}
  ${key("回到這一題",'id="fold-end"',"link")}
 </div>
</dialog>`;
