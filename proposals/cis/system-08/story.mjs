import {stories,services as catalogue} from "../home-07/story.mjs";
import {btn,each,icon,kicker} from "../home-06/lib.mjs";
import {line,run,curve,wrap,ellipse,shape,sin,cos} from "../first-meeting-04/engrave.mjs";
export const services=catalogue.replaceAll('data-scene="','data-ww-story-link="play-');

export function seam(){
 let ink="";
 for(const k of [-1,1]){
  const s=run(30,j=>curve(77,t=>{
   const r=(j-14.5)/14.5;
   const x=635+k*(487*(1-t)+38*sin(6*t)*t+12*r*sin(t*3.14));
   const y=12+111*t+sin(3.14*t)*(25*r+(18+12*k)*cos(6*t)+14*sin(10*t-j*.05));
   return [x,y];
  }));
  ink+=line(s,1.16,k===-1?"mid":"ink",.84);
 }
 return wrap(ink+shape(ellipse(635,123,7),"ink",2.5,"paper"),"Two strands of a conversation meeting in one question.","0 0 1270 144");
}

export function storyTitle(item){
 return `<span class="ww-stories__drawing" aria-hidden="true">${wrap(item.drawing(),item.title,"0 0 80 62")}</span><span>${item.title}</span>`;
}
export function vignette(item){
 return `<button type="button" class="ww-stories__tab" id="read-${item.id}" aria-controls="play-${item.id}">
  ${storyTitle(item)}
 </button>`;
}
const words=(s,r)=>`<blockquote data-ww-frame="${r}">“${s}”</blockquote>`;
function acts(story,i){
 const {id,title,who,lines,question,prompt}=story;
 const next=stories[(i+1)%stories.length];
 return `<article class="ww-stories__panel" id="play-${id}">
  <h3 class="ww-stories__fallback">${title}</h3>
  <div class="ww-hm__passages">
   <div>
    <div class="ww-hm__role"><span>01</span>${who}</div>
    ${each(lines,([s],r)=>words(s,r))}
   </div>
   <div>
    <div class="ww-hm__role"><span>02</span>Walking Whale</div>
    ${each(lines,([_,s],r)=>words(s,r))}
   </div>
  </div>
  <div class="ww-hm__seam" data-ww-seam aria-hidden="true">${seam()}</div>
  <div class="ww-hm__shared" data-ww-frame="0">
   ${btn(prompt+" "+icon(),'data-ww-show="1"',"next")}
  </div>
  <div class="ww-hm__shared" data-ww-frame="1" data-ww-after>
   <p class="ww-fw__cap">A question to take away</p>
   <p>${question}</p>
   <div class="ww-tale__again">
    ${btn(icon("back")+" Read again",'data-ww-show="0"',"soft")}
    ${btn("Try the "+next.title.toLowerCase()+" "+icon(),`data-ww-go="play-${next.id}"`,"next")}
   </div>
  </div>
 </article>`;
}
export const conversation=`<section class="ww-hm__page ww-hm__meeting" id="conversation" tabindex="-1">
 <div class="ww-hm__wrap">
  ${kicker("03","First meeting")}
  <div class="ww-hm__chapter">
   <h2>Before we <em>build</em></h2>
   <p class="ww-fw__prose">We ask about a decision you made last week. Often, the part you barely remember doing is the part we need to understand.</p>
  </div>
  <div id="meeting" class="ww-hm__meeting-body ww-stories" data-ww-stories data-ww-position>
   <div class="ww-tale__hint">
    <p>Choose a conversation</p><span>Three fictional examples</span>
   </div>
   <div class="ww-stories__tabs" aria-label="Choose a conversation">
    ${each(stories,vignette)}
   </div>
   <div id="scenes" aria-live="polite" aria-atomic="true">${each(stories,acts)}</div>
  </div>
 </div>
</section>`;
