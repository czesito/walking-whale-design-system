import {projects} from "../home-06/work.mjs";
import {each,pad,btn,kicker} from "./lib.mjs";
import {wrap} from "../first-meeting-04/engrave.mjs";

// Keep all seven illustrative operations intact, in one unfiltered index.
// Each caption carries its own descriptive metadata.
const source=new Map(projects.flatMap(group=>group.list.map(row=>[row[0],row])));
const ledger=[
 ["Otter Swim Club","Membership","blue","The front desk can check a swimmer’s membership and see which class has room for one more."],
 ["TISDC 2026","AI screening","deep","Reviewers check submissions for harmful or AI-generated material. A flag points them to a detail worth examining."],
 ["Gam Tong","AI reservations","paper","Guests ask about a table through a chat. The restaurant team manages the requests that come in."],
 ["EE Source","E-commerce","mist","A buyer can check a component’s stock and send an inquiry from the catalog."],
 ["SKON PLUS","Access control","blue","A villa platform in Japan connects shared ownership and revenue with daily tasks such as keyless check-in."],
 ["Wucheng Tang Digital Ancestral Hall","Digital records","paper","Families can follow a branch across generations, trace migration, and print a family tree."],
 ["Shining Paws Cattery","Member accounts","mist","Members can read a cat’s pedigree, health history, and care notes in one place."]
];
if(new Set(ledger.map(s=>s[0])).size!==source.size||ledger.some(([k])=>!source.has(k)))throw Error("Check project list");
function project([title,tag,tone,copy],i){
 const [,field,,draw,heading,choices,results]=source.get(title);
 const illustration=wrap(draw(),heading+" illustration","0 0 520 172");
 return `<article class="ww-hm__case" data-view="0" data-stock="${tone}" aria-labelledby="project-${i}">
   <div class="ww-hm__operation" role="group" aria-label="${title} · illustrative ${heading}">
    <div class="ww-hm__between"><span>${heading}</span><output aria-live="polite" id="out-${i}">${each(results,(v,n)=>`<span data-detail="${n}"${["In stock","Key active"].includes(v)?' data-confirmed=""':""}>${v}</span>`)}</output></div>
    ${illustration}
    <div>${each(choices,(v,n)=>btn(v,`data-state="${n}" aria-controls="out-${i}" aria-pressed="${!n}"`,"choice"))}</div>
   </div>
   <div class="ww-hm__project">
    <p class="ww-log__tags"><span>${pad(i)}</span>${field} <span>${tag}</span></p>
    <h3 id="project-${i}">${title}</h3>
    <p>${copy}</p>
   </div>
  </article>`;
}
export const work=`<section id="work" class="ww-hm__page" tabindex="-1">
 <div class="ww-hm__wrap">
  ${kicker("04","Selected projects")}
  <div class="ww-hm__chapter"><h2>Across <em>industries</em></h2>
   <p class="ww-fw__prose">Try a different time, a larger party, or another branch of a family tree. Each sketch shows a small part of the work.</p>
  </div>
  <p class="ww-log__note">Seven projects <span>Illustrative interfaces · Fictional data</span></p>
  <div class="ww-log">${each(ledger,project)}</div>
 </div>
</section>`;
