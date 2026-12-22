import {sample,each,mark} from "../system-08/common.mjs";
import {signs,operations} from "../system-08/plates.mjs";
import {pigment} from "./pigment.mjs";
import {key} from "../first-meeting-04/ui.mjs";

const nav=sample("chapter-nav").replaceAll("../../assets/mark/walking-whale-navigation-abyss.svg",mark("abyss"));
const voices=sample("story-switch").replace(/(<button [^>]*?class="ww-stories__tab"[^>]*>)([^<]+)(<\/button>)/g,(_,a,t,b)=>{
 const index=["Archive","Music school","Restaurant"].indexOf(t);
 if(index<0)throw Error(t);
 return a+`<span class="ww-stories__drawing" aria-hidden="true">${pigment(signs[index],"scene")}</span><span>${t}</span>`+b;
});
const labels=sample("project-meta");
const dishes=operations.find(s=>s.key==="floor");
const titles=["Bespoke AI systems and software","We work with people before we work on systems","What we build","Before we build","Across industries","Why a walking whale?","Where would you like to begin?"];
export const previous=`<div class="ww-replay08" id="revisit">
 <div class="ww-trials__rail" role="group" aria-label="重看 08">
  ${each(["章節導覽","故事切換","案例標籤"],(v,i)=>key(v,`data-history="${i}" aria-pressed="${i===0}"`,"nav"))}
 </div>
 <div data-old="0">
  <div class="ww-replay08__nav" lang="en">
   ${nav}
   <div class="ww-replay08__destination" aria-live="polite">
    ${each(titles,(t,i)=>`<div tabindex="-1" id="route-en-${i||"home"}"${i===2?"":" hidden"}>
     <p class="ww-fw__cap">Chapter 0${i}</p>
     <h3>${t}</h3>
    </div>`)}
   </div>
  </div>
  <p class="ww-fw__aside">這裡是窄欄試用。按 Menu 選章，看標題和目前位置怎麼變。桌機整排章名可看英文首頁。</p>
 </div>
 <div data-old="1" hidden>
  <div lang="en">${voices}</div>
  <p class="ww-fw__aside">點三個行業，看看各自的第一句話。可以重讀，也可以用左右鍵切換。</p>
 </div>
 <div data-old="2" hidden>
  <div lang="en" class="ww-kit">
   <div class="ww-kit__projects">
    <article>
     <div class="ww-pigment" data-ink="p2" data-stock="paper" data-plate="work" data-view="1">${dishes.svg}</div>
     ${labels}
     <h3>${dishes.title}</h3>
    </article>
   </div>
  </div>
  <p class="ww-fw__aside">圖上銅橘標出目前選中的桌位。下方編號、行業與工作內容都只供閱讀。圖中資料為虛構示意。</p>
 </div>
</div>`;
