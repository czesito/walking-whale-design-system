import {key,cap,rule,icon,figureC} from "./ui.mjs";
export const styles=`<div class="ww-fw__pair" lang="zh-Hant">
 ${key("動作 A1",'data-cycle="action"',"nav")}
 ${key("欄位 C1",'data-cycle="input"',"nav")}
 </div>`;
const advance=(words,n)=>key(`<span>${words}</span>${icon()}`,`data-next-step="${n}"`,"button");
const back=n=>key(icon("back")+" Back",`data-back-step="${n}"`,"plain");
const view=(n,label,title,contents)=>`<div class="ww-fw__stack" data-step="${n}" hidden>
  ${cap("0"+(n+1),label)}
  <h2 class="ww-fw__name" id="prompt-${n}" tabindex="-1">${title}</h2>
  ${contents}
 </div>`;
export const guide=`<dialog id="assistant" class="ww-fw__menu ww-fw__panel" aria-labelledby="assistant-title" aria-describedby="trial-note" lang="en">
 <div class="ww-fw__stack">
  <div class="ww-fw__axis"><div class="ww-fw__group">${figureC(89)}<span id="assistant-title">Walking Whale</span></div>${key(icon("close"),'data-close aria-label="Close and keep this draft in this window"',"icon")}</div>
  <div class="ww-fw__axis">
   <p class="ww-fw__aside" id="trial-note">Scripted preview. Use sample details only.<br>Nothing leaves this page.</p>
   ${styles}
  </div>${rule}
  <div id="turns">
  ${view(0,"Getting started","What brought you here?",`
   <p class="ww-fw__prose" id="guide-context">You can start with something small. One thing you had to check twice today, for instance.</p>
   <label class="ww-fw__field">Your note<textarea id="story" rows="3" maxlength="500" autocomplete="off" placeholder="A few words are enough"></textarea></label>
   <div class="ww-fw__flow">${advance("Continue",1)} ${key("I’m not sure yet",'id="unsure"',"link")}</div>
   <div>${key("Try the swimming class example",'id="example"',"link")}</div>`)}
  ${view(1,"One detail","What did you have to check?",`
   <p class="ww-fw__prose" id="question-intro"></p>
   <p class="ww-fw__echo" id="echo" hidden></p>
   <label class="ww-fw__field">A detail to bring along (optional)<textarea rows="3" autocomplete="off" id="detail" maxlength="420"></textarea></label>
   <div class="ww-fw__axis">${back(0)}${advance("Add a way to reach me",2)}</div>
   <div>${key("I’d rather talk it through",'id="leave-open"',"link")}</div>`)}
  ${view(2,"Getting in touch","How can we reach you?",`
   <p class="ww-fw__prose">One way is enough. You can review the note before sharing it with anyone.</p>
   <div class="ww-fw__tabs" role="group" aria-label="Preferred contact method">
    ${key("Email",'data-contact="email" aria-pressed="true"',"tab")}
    ${key("Phone",'data-contact="phone" aria-pressed="false"',"tab")}
   </div>
   <label class="ww-fw__field"><span id="contact-caption">Email address</span>
    <input id="contact-value" type="email" inputmode="email" maxlength="180" autocomplete="off" placeholder="sam@example.com" aria-describedby="contact-status">
    <span id="contact-status" role="alert" hidden></span></label>
   <div class="ww-fw__axis">${back(1)} ${advance("Review my note",3)}</div>
   <div>${key("Use a sample address",'id="fake"',"link")}</div>`)}
  ${view(3,"Meeting note","A place to start",`
   <p class="ww-fw__ready">${icon("confirm")}Draft ready. Nothing sent.</p>
   <dl class="ww-fw__memo">
    <dt>What’s happening</dt><dd id="summary-story"></dd>
    <dt id="summary-question"></dt><dd id="summary-detail"></dd>
    <dt id="summary-method">Contact</dt><dd id="summary-contact"></dd>
   </dl>
   <div class="ww-fw__flow">${key("Edit the story",'data-back-step="0"',"link")} ${key("Edit contact",'data-back-step="2"',"link")}</div>
   ${rule}
   <p class="ww-fw__aside">In this study the note stays here. No meeting has been booked.</p>
   <div>${key("Return to the study",'data-close',"button")}</div>`)}
  </div>
  <div class="ww-fw__axis"><span class="ww-fw__aside">Only in this window</span>${key("Clear draft",'id="discard"',"link")}</div>
  <div id="discard-check" class="ww-fw__stack" hidden><p>Delete this draft?</p>
    <div class="ww-fw__flow">${key("Keep it",'id="keep-draft"',"link")}${key("Delete this draft",'id="clear-draft"',"button")}</div></div>
 </div>
</dialog>`;
