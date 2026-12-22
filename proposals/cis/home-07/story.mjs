import {btn,each,icon,kicker,link,pad} from "./lib.mjs";
import {seaColumn} from "../home-06/column.mjs";
import {group,line,run,curve,wrap,ellipse,shape,sin,cos,shift,loop,fill} from "../first-meeting-04/engrave.mjs";

// The three lines are readable as a complete short list. The selected plate
// gives a concrete starting point without gating the rest of the offer.
const layers=[
 ["Websites & commerce","Booking, tickets, payments, and AI agents on LINE and WhatsApp",
  "A booking starts in a message","An AI agent can check a time, offer a table, and bring in the host when plans change.",
  "restaurant","What would the host ask?",
  ["Brand websites, content management, and SEO","Online stores with Taiwanese payments, coupons, and promotions","Scheduling, event ticketing, and check-in","LINE and WhatsApp agents with voice, images, and human handoff"]],
 ["Internal systems","Membership, payroll, approvals, permissions, and dashboards",
  "One change reaches the right people","An approved class swap can update the teaching roster and the payroll record together.",
  "studio","How does the school handle it?",
  ["Membership systems and community platforms","Payroll and business intelligence dashboards","Digital records, family trees, and role-based reviews","Smart property planning, access, and revenue sharing"]],
 ["Local AI & search","Text recognition, transcription, image analysis, and content screening",
  "A search leads back to the source","Your own hardware can turn scans and recordings into searchable material. A reader can check a match against the original.",
  "archive","What would an archivist look for?",
  ["Text recognition and page layout analysis on local GPUs","Speech transcription, semantic search, and duplicate detection","Screening for harmful and AI-generated content with human review","A shared messaging gateway for LINE and WhatsApp"]]
];
export const services=`<section id="services" tabindex="-1" class="ww-hm__page ww-fw__dark">
 <div class="ww-hm__wrap">
  ${kicker("02","Services")}
  <div class="ww-hm__services-head">
   <h2>What we <em>build</em></h2>
   <p>Choose a layer to see an example.</p>
  </div>
  <div class="ww-hm__layers">
   <figure class="ww-hm__column" id="column" data-picked="0">
    ${seaColumn()}
    ${each(layers,([name],i)=>btn(pad(i),`data-station-key="${i}" aria-label="Explore ${name}" aria-controls="scope-${i}" aria-pressed="${!i}"`,"station"))}
   </figure>
   <div class="ww-hm__depths">
    <div class="ww-hm__depth-index" role="group" aria-label="Our capabilities">
     ${each(layers,([name,type],i)=>btn(`<span>${pad(i)}</span><span><strong>${name}</strong><small>${type}</small></span>${icon()}`,`data-layer="${i}" aria-controls="scope-${i}" aria-pressed="${!i}"`,"depth"))}
    </div>
    <div class="ww-hm__scopes" aria-live="polite" aria-atomic="true">
     ${each(layers,([_,__,title,copy,id,cta],i)=>`<div id="scope-${i}" data-scope="${i}">
      <h3>${title}</h3>
      <p>${copy}</p>
      ${link(cta,"conversation",`data-scene="${id}"`)}
     </div>`)}
    </div>
   </div>
  </div>
  <details id="catalogue">
   <summary>All capabilities ${icon("add")}</summary>
   <div class="ww-hm__catalogue">
    ${each(layers,parts=>`<div><h3>${parts[0]}</h3><ul>${each(parts.at(-1),s=>`<li>${s}</li>`)}</ul></div>`)}
   </div>
  </details>
 </div>
</section>`;

// Illustrative scenarios, never attributed to named partners.
function letters(){
 let s="";
 for(let i=2;i>=0;i--){
  const x=23-i*6,y=3+i*4;
  s+=shift(x,y,shape("M0 0H36L45 9V48H0Z","paper",1.9)+line("M36 0V9H45M7 12H25M7 28H37M7 33H28M7 40H16",1.6,"mid")+line("M7 20H37",2.9));
 }
 return s;
}
function music(){
 return line(run(5,i=>`M4 ${22+i*6}H76`),1.1,"mid")+
  fill("M25 19L61 9V16L25 26Z")+line("M25 19V48M61 10V38",2.3)+
  fill("M25 46C24 55 7 58 10 49Q13 42 25 43ZM61 36C60 45 43 48 46 39Q49 32 61 33Z");
}
function tables(){
 return run(2,i=>shift(4+i*38,16,shape("M0 0H33V29H0Z","paper",2)+line("M8 -3V-10H25V-3M8 32V39H25V32",2.3)+
  line(ellipse(16.5,14.5,7.7),1.5,"mid")+line(ellipse(16.5,14.5,4.5),1.2,"mid")));
}
export const stories=[
 {id:"archive",title:"Archive",who:"The archivist",drawing:letters,
  lines:[
   ["We’ve scanned every letter. I still spend hours finding the ones about the station.",
    "When the word ‘station’ turns up nothing, where do you look?"],
   ["At the old maps. People called that stop ‘the end of the line.’",
    "The maps give us names to search for in the letters."] ],
  question:"Could a search for today’s station name bring up a letter that uses the old one?",
  prompt:"Where does the archivist look?"},
 {id:"studio",title:"Music school",who:"The director",drawing:music,
  lines:[
   ["I check every lesson by hand before I run payroll.",
    "Which lesson made you stop last week?"],
   ["Two teachers swapped their Friday lessons. The timetable still had the old names.",
    "The teachers knew who taught each lesson. Payroll was the last to hear."] ],
  question:"Could the teachers confirm a swap once and have it reach both the timetable and payroll?",
  prompt:"What happened on Friday?"},
 {id:"restaurant",title:"Restaurant",who:"The host",drawing:tables,
  lines:[
   ["We’d like people to book a table without having to call.",
    "When a table looks empty, what makes you hesitate to offer it?"],
   ["We need those two tables together for a party of eight at seven.",
    "So the next reservation changes which tables you can offer now."] ],
  question:"Could the booking system hold the tables you’ll need later and leave the final call to the host?",
  prompt:"What does the host say?"}
];

function seam(){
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

function vignette(item,i){
 return btn(`<span class="ww-tale__sign" aria-hidden="true">${wrap(item.drawing(),item.title,"0 0 80 62")}</span><span>${item.title}</span>`,
  `data-switch="${item.id}" aria-controls="play-${item.id}" aria-pressed="${!i}"`,"story");
}
const words=(s,r)=>`<blockquote data-say="${r}">“${s}”</blockquote>`;
function acts(story,i){
 const {id,title,who,lines,question,prompt}=story;
 const next=stories[(i+1)%stories.length];
 return `<article data-tale="${id}" id="play-${id}" aria-label="${title} conversation">
  <h3>${title}</h3>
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
  <div class="ww-hm__seam" aria-hidden="true">${seam()}</div>
  <div class="ww-hm__shared" data-say="0">
   ${btn(prompt+" "+icon(),'data-step="1"',"next")}
  </div>
  <div class="ww-hm__shared" data-say="1">
   <p class="ww-fw__cap">A question to take away</p>
   <p>${question}</p>
   <div class="ww-tale__again">
    ${btn(icon("back")+" Read again",'data-step="0"',"soft")}
    ${btn("Try the "+next.title.toLowerCase()+" "+icon(),`data-another="${next.id}"`,"next")}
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
  <div id="meeting" class="ww-hm__meeting-body">
   <div class="ww-tale__hint">
    <p>Choose a conversation</p><span>Three fictional examples</span>
   </div>
   <div class="ww-tale__switch" aria-label="Choose a conversation" role="group">
    ${each(stories,vignette)}
   </div>
   <div id="scenes" aria-live="polite" aria-atomic="true">${each(stories,acts)}</div>
  </div>
 </div>
</section>`;
