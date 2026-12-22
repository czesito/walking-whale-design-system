import {btn,each,icon,kicker,link,pad,rule} from "./lib.mjs";
import {seaColumn} from "./column.mjs";
import {group,line,run,curve,wrap,ellipse,shape,sin,cos} from "../first-meeting-04/engrave.mjs";
export const services=[
 ["The face you show","Websites, commerce, and booking","Can I book a place?",
  "Someone needs an answer before they can book. We build websites, shops with Taiwanese payments, online scheduling, and AI agents on LINE and WhatsApp that can bring in a person.",
  "Compare a class and a table","booking"],
 ["The systems you run on","Membership, operations, and review","Who can release the hold?",
  "The team needs to know who can change a record and why. We build membership systems, payroll, approval workflows, permissions, and dashboards that put the decision in front of the right person.",
  "Compare three kinds of records","records"],
 ["The data layer underneath","Document, speech, and image analysis","What was agreed?",
  "We build tools that can find a passage in a scan or a recording on your own equipment. We also build content screening tools and a shared messaging gateway for LINE and WhatsApp.",
  "Compare two kinds of checks","review"]
];
export const section=`<section id="services" tabindex="-1" class="ww-hm__page ww-fw__dark">
 <div class="ww-hm__wrap">
  ${kicker("02","What we build")}
  <div class="ww-hm__services-head">
   <h2>Three layers of <em>one system</em></h2>
   <p>Choose a depth to see what we build there.</p>
  </div>
  <div class="ww-hm__layers">
   <figure class="ww-hm__column" id="column" data-picked="0">
    ${seaColumn()}
    ${each(services,([name],i)=>btn(pad(i),`data-station-key="${i}" aria-label="Show ${name}" aria-controls="scope-${i}" aria-pressed="${!i}"`,"station"))}
   </figure>
   <div class="ww-hm__depths">
    <div class="ww-hm__depth-index" role="group" aria-label="Service layers">
     ${each(services,([name,type],i)=>btn(`<span>${pad(i)}</span><span><strong>${name}</strong><small>${type}</small></span>${icon()}`,`data-layer="${i}" aria-controls="scope-${i}" aria-pressed="${!i}"`,"depth"))}
    </div>
    <div class="ww-hm__scopes" aria-live="polite" aria-atomic="true">
     ${each(services,([_,__,q,desc,cta,id],i)=>`<div id="scope-${i}" data-scope="${i}">
      <h3>${q}</h3>
      <p>${desc}</p>
      ${link(cta,"work",`data-work-group="${id}"`)}
     </div>`)}
    </div>
   </div>
  </div>
  <details id="catalogue">
   <summary>All capabilities ${icon("add")}</summary>
   <div class="ww-hm__catalogue">
    <div><h3>Customer experience</h3><ul>
     <li>Brand websites, content management, and search visibility</li>
     <li>Online stores, payments, coupons, and promotions</li>
     <li>Booking, ticketing, and check-in</li>
     <li>Messaging agents with voice, image input, and human handoff</li>
    </ul></div>
    <div><h3>Operations</h3><ul>
     <li>Membership, payroll, and business intelligence</li>
     <li>Records digitization and community platforms</li>
     <li>Approval workflows and role-based access</li>
     <li>Smart-property planning and revenue sharing</li>
    </ul></div>
    <div><h3>AI and data</h3><ul>
     <li>Text recognition, page layout, and duplicate detection</li>
     <li>Speech transcription and private search on local GPUs</li>
     <li>Screening for harmful and AI-generated content</li>
     <li>A shared LINE and WhatsApp messaging gateway</li>
    </ul></div>
   </div>
  </details>
 </div>
</section>`;

// Two perspectives on a reservation meet in one decision. These are
// invented lines for the demonstration, never attributed to a named client.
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
export const processPlate=`<section class="ww-hm__page ww-hm__meeting" id="conversation" tabindex="-1">
 <div class="ww-hm__wrap">
  ${kicker("03","How we work")}
  <div class="ww-hm__chapter">
   <h2>Before we <em>build</em></h2>
   <p class="ww-fw__prose">We start with a decision you make every day. Here’s how a first conversation with a restaurant could change what we build together.</p>
  </div>
  <div id="meeting" class="ww-hm__meeting-body" data-round="0">
   <div class="ww-hm__between">
    <p class="ww-fw__cap" id="scenario">Illustrative conversation</p>
    <div class="ww-hm__tally" aria-label="Moment in the conversation" role="group">
     ${btn("01",'data-round="0" aria-label="The request" aria-pressed="true"',"turn")}
     ${btn("02",'data-round="1" aria-label="The missing detail" aria-pressed="false"',"turn")}
    </div>
   </div>
   <div class="ww-hm__passages" aria-live="polite" aria-atomic="true">
    <div>
     <div class="ww-hm__role"><span>01</span>The host</div>
     <blockquote data-say="0">“We’d like people to book a table without having to call.”</blockquote>
     <blockquote data-say="1">“We need those two tables together for a party of eight at seven.”</blockquote>
    </div>
    <div>
     <div class="ww-hm__role"><span>02</span>Walking Whale</div>
     <blockquote data-say="0">“When a table looks empty, what makes you hesitate to offer it?”</blockquote>
     <blockquote data-say="1">“So the next reservation changes which tables you can offer now.”</blockquote>
    </div>
   </div>
   <div class="ww-hm__seam">${seam()}</div>
   <div class="ww-hm__shared" data-say="0">
    ${btn("What does the host say? "+icon(),'data-step="1" aria-label="Read the host’s answer"',"next")}
   </div>
   <div class="ww-hm__shared" data-say="1">
    <p class="ww-fw__cap">A question to take away</p>
    <p>Could the booking system protect the tables you’ll need later, while leaving the final call to the host?</p>
    ${btn(icon("back")+" Read it again",'data-step="0"',"soft")}
   </div>
  </div>
 </div>
</section>`;
