import {btn,brand,cap,each,icon,kicker,link,mark,pad,vis} from "./lib.mjs";
import {words} from "../key-visual-03/model.mjs";
export const address="agiblida@gmail.com";
const pages=[
 ["approach","Approach"],["services","Services"],["conversation","How we work"],
 ["work","Work"],["people","People"],["contact","Contact"]
];
const entry=(id,send,name)=>`<div class="ww-hm__compose" id="${id}-row">
 <label for="${id}" class="ww-fw__visually">${name}</label>
 <textarea id="${id}" rows="1" autocomplete="off" spellcheck="true" maxlength="1600" placeholder="${name}"></textarea>
 ${btn(icon(),`id="${send}" aria-label="Send message" disabled`,"fly")}
</div>`;
export const navigation=`<a class="ww-skip-link" href="#main">Skip to main content</a>
<header class="ww-hm__mast" id="mast">
 <div class="ww-hm__rail">
  <a class="ww-hm__home" aria-label="Walking Whale, back to the surface" href="#top" hidden id="brand">${mark()}${mark("pearl")}</a>
  <div id="rest">${btn(`<svg width="28" height="22" aria-hidden="true" viewBox="0 0 28 22" fill="none" stroke="currentColor" stroke-width="1.4">
   ${each([4,8,12,16,20,24],(x,i)=>`<path d="M${x} ${[9,6,2,5,7,9][i]}V${[13,16,20,17,15,13][i]}"/>`)}</svg><span id="motion-word">Pause</span>`,'id="motion" aria-label="Pause motion" aria-pressed="false"',"plain")}</div>
  <nav aria-label="Page sections" id="desktop">
   ${each(pages,([id,name])=>`<a href="#${id}">${name}</a>`)}
  </nav>
  ${btn(`<span>Menu</span>${icon("list")}`,'id="toggle" aria-expanded="false" aria-haspopup="dialog" aria-controls="menu"',"plain")}
 </div>
</header>
<dialog id="menu" class="ww-hm__menu" aria-label="Site menu">
 <div class="ww-hm__rail"><a href="#top" aria-label="Back to the surface">${mark()}</a>
  ${btn("Close "+icon("close"),'id="dismiss"',"plain")}</div>
 <nav aria-label="Jump to section">${each(pages,([id,name],i)=>`<a href="#${id}"><small>${pad(i)}</small><span>${name}</span>${icon()}</a>`)}</nav>
 <div class="ww-hm__rail"><a href="mailto:${address}">${address}</a>${btn("Pause motion",'id="menu-motion"',"plain")}</div>
</dialog>`;

export const cover=`<section class="ww-hm__voyage" id="sounding" aria-label="At the surface">
 <div class="ww-hm__stage" id="stage">
  <canvas width="1200" height="740" id="water" role="slider" aria-label="Wave position. Use arrow keys to move the water" aria-valuemin="0" aria-valuemax="100" aria-valuenow="73" tabindex="0"></canvas>
  <div class="ww-hm__cover" id="surface">
   <div id="lock">
    <div class="ww-logo-slot">${brand()}</div>
    <h1>Bespoke AI systems<span> </span>and software</h1>
    <div id="entrance">${entry("opening","dispatch","Message Walking Whale")}
     ${btn("Return to our chat "+icon(),'id="rejoin" hidden',"next")}
    </div>
   </div>
  </div>
  <svg class="ww-hm__leader" id="leader" aria-hidden="true" viewBox="0 0 1200 740">
   <path d="" fill="none" stroke="currentColor" stroke-width="1.1"/>
   <circle cx="0" cy="0" r="4" fill="currentColor"/>
   <text fill="currentColor" x="0" y="0" class="ww-print__number">Move anywhere</text>
  </svg>
  <div id="dive-cue">${link("Scroll to dive","approach",'id="dive"',"sink")}</div>
  <div id="approach" class="ww-hm__intro ww-fw__dark" tabindex="-1">
   <div class="ww-hm__wrap">
    ${kicker("01","Approach")}
    <h2>We work with <em>people</em><br> before we work on systems</h2>
    <p class="ww-fw__prose">${words.opening.know} ${words.duration.intent}</p>
    ${link("Explore our services","services")}
   </div>
  </div>
 </div>
</section>`;

export const helper=`<aside id="support" aria-label="Walking Whale chat">
 <div id="float" hidden>
  ${btn(`<canvas aria-hidden="true" id="orb" width="264" height="264"></canvas><span id="call-word">Chat</span>`,'id="summon" aria-label="Open chat" aria-controls="chat" aria-expanded="false"',"beacon")}
 </div>
 <section id="chat" role="region" tabindex="-1" aria-label="Chat with the Walking Whale AI guide" hidden>
  <div class="ww-hm__sender">
   <canvas aria-hidden="true" id="tail" width="264" height="264"></canvas>
   <div><strong>Walking Whale</strong><small>AI guide · Preview</small></div>
   ${btn(icon("remove"),'id="minimize" aria-label="Minimize chat"',"plain")}
  </div>
  <div class="ww-hm__messages" id="thread" role="log" aria-label="Conversation" aria-relevant="additions" tabindex="0"></div>
  <div id="direct-mail" hidden>
   <div class="ww-hm__between"><strong>Talk with us directly</strong>
    ${btn(icon("close"),'id="close-address" aria-label="Close email details"',"plain")}</div>
   <p>We’d be happy to talk it through. A sentence is enough.</p>
   <a href="mailto:${address}">${address}</a>
   ${btn(icon("copy")+" Copy email",'data-copy-email',"soft")}
  </div>
  <div class="ww-hm__between" id="chat-foot">
   ${btn("Email our team",'id="ask-person" aria-controls="direct-mail" aria-expanded="false"',"soft")}
   <small>Local preview · Unsent</small>
  </div>
  ${entry("reply","send","Write a reply")}
 </section>
 <div id="passage" hidden aria-hidden="true"></div>
 <div role="status" class="ww-fw__visually" id="announcer"></div>
</aside>`;
export const close=`<footer id="contact" class="ww-hm__end ww-fw__dark" tabindex="-1">
 <div class="ww-hm__wrap">
  ${kicker("06","Contact")}
  <div class="ww-hm__closing">
   <h2>Where would you<br>like to <em>begin?</em></h2>
   <div>
    <p class="ww-fw__prose">A question is enough for a first conversation. If you’re still looking for the question, we can find it together.</p>
    <div class="ww-hm__address"><a href="mailto:${address}">${address}</a>${btn(icon("copy"),'data-copy-email aria-label="Copy email address"',"plain")}</div>
    ${btn("Open chat "+icon(),'id="last-chat"',"next")}
   </div>
  </div>
  <div class="ww-hm__imprint">
   <a href="#top" aria-label="Walking Whale, back to the surface" class="ww-logo-slot">${brand("pearl")}</a>
   <p>Walking Whale Co., Ltd.<br>Taipei, Taiwan</p>${link("Back to the surface","top")}
  </div>
 </div>
</footer>`;
