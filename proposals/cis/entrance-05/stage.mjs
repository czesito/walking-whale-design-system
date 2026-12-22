import {key,logo,icon,each} from "../first-meeting-04/ui.mjs";
const tail=kind=>`<canvas width="240" height="240" class="ww-ac__tail" data-figure="${kind}" aria-hidden="true"></canvas>`;
const send=(id,name)=>`<button type="button" class="ww-ac__send${id==='dispatch'?' ww-ac__dispatch':''}" id="${id}" aria-label="${name}" disabled>${icon()}</button>`;
const contact=()=>key("Email our team",'data-mail aria-expanded="false" aria-controls="address"',"link");
const input=(id,name,sendId,sendName,inside="")=>`<div class="ww-ac__writer${id==='opening'?' ww-ac__opening-row':''}" id="${id}-row">
 ${inside}
 <label for="${id}" class="ww-fw__visually">${name}</label>
 <textarea ${id==='opening'?'class="ww-ac__opening" ':''}id="${id}" rows="1" autocomplete="off" maxlength="1600" spellcheck="false" placeholder="${name}"></textarea>
 ${send(sendId,sendName)}
</div>`;
export const scene=`
<section id="show" aria-label="客服出場互動試稿" hidden>
 <div class="ww-ac__switch">
  <div id="compares" role="group" aria-label="切換試看，不會填答"></div>
  <div class="ww-fw__group">
   ${key("看水下",'id="dive" aria-pressed="false"',"nav")}
   ${key("暫停",'id="pause" aria-pressed="false"',"nav")}
  </div>
 </div>
 <div class="ww-ac__well" id="well">
  <div class="ww-ac__stage" lang="en" id="stage" role="region" aria-label="Walking Whale chat study">
   <canvas aria-hidden="true" id="water" width="900" height="600"></canvas>
   <div class="ww-ac__surface" id="surface">
    <div class="ww-ac__insignia" id="insignia">${logo()}</div>
    <div class="ww-ac__lock" id="lock">
     <h1 class="ww-ac__heading" id="heading">Bespoke AI systems<span class="ww-ac__break"> </span>and software</h1>
     <div class="ww-ac__entry" id="entry">
      <div class="ww-ac__prelude" id="prelude" hidden></div>
      ${input("opening","Message Walking Whale","dispatch","Send to chat",`<button type="button" class="ww-ac__beside" id="beside" aria-label="Write a message" hidden>${tail("beside")}</button>`)}
      ${key("",'id="borrow" hidden',"plain ww-ac__borrow")}
     </div>
     ${key("Return to our chat "+icon(),'id="rejoin" hidden',"link ww-ac__rejoin")}
    </div>
   </div>
   <div id="reading" class="ww-fw__dark" hidden>
    <p class="ww-fw__cap"><span>01</span>Our approach</p>
    <h2>We work with <em>people</em><br>before we work on systems</h2>
    <p class="ww-fw__prose">Show us something you do in seconds that took years to learn.</p>
   </div>
   <div id="port">
    <button id="beacon" type="button" aria-controls="conversation" aria-expanded="false" aria-label="Open the chat">${tail("beacon")}</button>
    <span id="beacon-label" aria-hidden="true">Chat</span>
   </div>
   <div class="ww-ac__window" id="conversation" role="region" aria-label="Conversation with the Walking Whale AI guide" tabindex="-1" hidden>
    <div class="ww-ac__brow">
     ${tail("header")}
     <div class="ww-ac__signature"><strong>Walking Whale</strong><span>AI guide · Demo</span></div>
     ${key(icon("remove"),'id="fold" aria-label="Minimize chat"',"icon")}
    </div>
    <div id="top-mail">${contact()}</div>
    <div id="history" role="log" aria-label="Chat messages" aria-relevant="additions" tabindex="0"></div>
    <div id="address" hidden>
     <div class="ww-fw__axis"><p>Email the team directly</p>${key(icon("close"),'id="unmail" aria-label="Close email details"',"icon")}</div>
     <p><strong>agiblida@gmail.com</strong></p>
     <p>We’d be happy to talk in person. Nothing in this demo is sent to us.</p>
    </div>
    <div id="mail-foot" hidden>${contact()}</div>
    ${input("answer","Write a reply","reply-send","Send reply")}
   </div>
   <svg id="trail" hidden aria-hidden="true" focusable="false">
    <path fill="none" stroke="currentColor" stroke-width="1.45"/>
    <circle fill="currentColor" r="3.7"/>
    <circle fill="none" stroke="currentColor" r="8"/>
   </svg>
   <div id="flying" hidden aria-hidden="true"></div>
  </div>
 </div>
 <div class="ww-ac__tools">
  <div class="ww-ac__tray">
   ${key("試送一句",'id="replay"',"nav ww-fw__nav--key")}
   ${key("換範例",'id="reroll"',"nav")}
   ${key("手機寬度",'id="size" aria-pressed="false"',"nav")}
   ${key("放大看",'id="loupe" aria-haspopup="dialog"',"nav")}
   ${key("從頭試",'id="fresh"',"nav")}
   </div>
  <p id="script-note" class="ww-fw__aside">本機試聊，請用虛構內容。訊息不會送出或帶入問卷。</p>
 </div>
 <div class="ww-ac__caption">
  <div><strong id="specimen"></strong><p id="description"></p></div>
  <div class="ww-fw__stack ww-fw__stack--tight">
   <p id="instruction"></p>
   <div class="ww-fw__flow">
    ${key("回到題目",'id="leave"',"link")}
    ${key("怎麼試",'data-manual aria-haspopup="dialog"',"link")}
   </div>
  </div>
 </div>
 <p class="ww-fw__visually" id="announcement" role="status"></p>
</section>`;
export const help=`<dialog id="study-forms" class="ww-fw__menu" aria-labelledby="forms-title">
 <div class="ww-fw__axis"><h2 id="forms-title">同一撮線，三種姿態</h2>
  ${key(icon("close"),'data-close aria-label="關閉放大比較"',"icon")}
 </div>
 <p class="ww-fw__aside">點任一個形象看它在右下角等待、轉身接話。這裡的試看不會代填。</p>
 <div class="ww-ac__forms" id="shapes">
  ${each([["fin","A　浮鰭"],["lens","B　水珠"],["orb","C　轉身"]],([k,name])=>`<button type="button" data-species="${k}" aria-pressed="false">
   <canvas width="384" height="384" aria-hidden="true"></canvas><strong>${name}</strong><small>等待中</small>
  </button>`)}
 </div>
 <div class="ww-fw__axis">
  ${key("一起接話",'id="turn-all"',"nav ww-fw__nav--key")}
  ${key("深色底",'id="invert" aria-pressed="false"',"nav")}
  ${key("暫停",'id="freeze"',"nav")}
 </div>
</dialog>
<dialog id="help" class="ww-fw__menu" aria-labelledby="manual-title">
 <div class="ww-fw__stack">
  <div class="ww-fw__axis"><h2 id="manual-title">試一次開口與接話</h2>${key(icon("close"),'data-close aria-label="關閉說明"',"icon")}</div>
  <p>切換 A、B、C，看同一個人怎麼開口。自己打一句或按「試送一句」。桌機可按 Enter 送出，Shift 加 Enter 換行。手機用箭頭送出。</p>
  <p>在視窗右上角按短橫收起，從右下角繼續聊。按「看水下」能看深色底的漂浮形象。滑鼠移入或手指橫向滑動都能推浪，不用抓住圖形。</p>
  <p>切換整套時會先回到封面。可以重看上一則的送出動作。按「從頭試」只清除試聊，已勾選的答案不變。若試看個別零件，請回題目再勾選。</p>
  <p>這裡只排練對話。英文回覆是預先寫好的場景，沒有接上 AI。直接聯絡只會顯示公開信箱。試聊與填答都不會上傳，也不會自動保存。</p>
  <p>試完可只回答有感覺的幾題。看過「回覆」裡的文字後，複製貼回原對話。重新整理或關閉會清空內容。</p>
  <div>${key("繼續","data-close","button")}</div>
 </div>
</dialog>
<dialog id="wipe" class="ww-fw__menu" aria-labelledby="wipe-title">
 <div class="ww-fw__stack"><h2 id="wipe-title">清空這段試聊？</h2><p>會清除試聊中的訊息和還沒送出的半句，問卷的回答會保留。</p>
 <div class="ww-fw__flow">${key("保留試聊","data-close","link")}${key("清空試聊",'id="wipe-ok"',"button")}</div></div>
</dialog>`;
