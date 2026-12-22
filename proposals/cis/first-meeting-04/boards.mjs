import {writeFileSync} from "node:fs";
import {join} from "node:path";
import {logos} from "../../../tools/graphics/offline.mjs";
import {checked,sheet} from "../../../tools/graphics/atlas.mjs";
import {mast} from "../../../tools/graphics/display.mjs";
import {cap,each,rule,pad} from "./ui.mjs";
import {services} from "./chapters.mjs";
import {book,meeting} from "./notebook.mjs";
import {portrait,monogram,marineNames} from "./marine.mjs";
import {anatomy,swimmers} from "./pool.mjs";
import {object} from "./objects.mjs";

const intro=(head,s)=>`<div class="ww-fw__stack ww-fw__stack--tight"><h1 class="ww-fw__title">${head}</h1><p class="ww-fw__prose">${s}</p></div>`;
const trio=(names,art)=>`<div class="ww-plates__native">${each(names,(name,i)=>`<figure class="ww-fw__stack ww-fw__stack--tight">${art(i)}
  <figcaption class="ww-fw__aside"><span class="ww-fw__cap">${pad(i)}</span>　${name}</figcaption></figure>`)}</div>`;
const profile=`${intro("One place left in the Friday class","How much work sits behind a single booking?")}
<div class="ww-fw__spread">
  ${anatomy()}
  <div class="ww-fw__stack">
   ${each(services,(r,i)=>`<div class="ww-fw__stack ww-fw__stack--tight">${cap(pad(i),r.name)}<h2 class="ww-fw__sub">${r.task}</h2><p class="ww-fw__aside">${r.note}</p></div>`)}
  </div>
</div>${rule}
${trio(services.map(s=>s.name),object)}
${rule}
<p class="ww-fw__aside">Illustration study　/　A fictional class, viewed from three parts of the same system.</p>`;
const people=`${intro("When a portrait is missing","Three individual studies, each with a companion initial.")}
${trio(marineNames,i=>portrait(i))}
${rule}
${trio(["Lea","Ari","Ren"],monogram)}
${rule}
<p class="ww-fw__aside">Fictional profiles　/　Illustrated alternatives for team members without an approved photograph.</p>`;
const paths=`${intro("How we find a starting point","A note from a conversation can change the work.")}
${trio(["Meet","Understand","Shape"],book)}
${rule}
<div class="ww-fw__spread">
 ${meeting()}
 <div class="ww-fw__stack">
 ${cap("01","At the desk")}<p class="ww-fw__sub">“The site said one place was open. I still had to call the coach.”</p>
 ${cap("02","A question")}<p class="ww-fw__sub">Who knows about the hold, and when does it end?</p>
 ${cap("03","A first test")}<p class="ww-fw__sub">Show the hold. Leave the decision with the person at the desk.</p>
 </div>
</div>
${rule}
${trio(["Class booking","Inventory","Design screening"],i=>[swimmers(),object(3),object(4)][i])}
<p class="ww-fw__aside">Field study　/　A fictional conversation and three illustrations of everyday tasks.</p>`;
for(const [file,title,body] of [["services","Service studies",profile],["process","Process and work",paths],["people","Individual plates",people]]){
 const page=sheet("Walking Whale · "+title,`<main id="sheet" class="ww-fw__frame ww-fw__body">${mast(logos.abyss,"Study 04",title)}${body}</main>`,"ww-plates ww-fieldwork","en");
 writeFileSync(join(process.argv[2],file+".html"),checked(page,file+".html"));
}
