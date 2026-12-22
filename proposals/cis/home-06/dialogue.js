// This sample has no transcript outside the current document. Form fields,
// external services, message persistence and send APIs are intentionally absent.
const examples=[
 ["We check every booking by hand.","What slows a booking down?","What do you need to check before you can say yes?"],
 ["We can’t find old recordings.","What would you like to find faster?","What do you remember about the last recording you looked for?"],
 ["Our stock list is out of date.","What still needs a second look?","When did you last have to check a shelf yourself?"],
 ["We enter the same order twice.","What do you have to type twice?","Where does that order go after the first entry?"],
 ["We keep missing shift changes.","How does a shift change reach your team?","Who usually finds out about a change last?"],
 ["We review submissions by hand.","Which decisions take the most time?","What makes you open an entry a second time?"],
 ["We lose track of paper records.","Which records are hard to trace?","What’s the first thing you look for on the page?"],
 ["We’re not sure where to start.","What happened at work today?","You don’t need a brief. We can find a starting point together."]
];
function firstReply(source){
 const s=source.toLowerCase();
 if(/budget|timeline|feasib|quote|price|cost|how (soon|long|much)|deliver by|pricing|estimate|報價|可行|時程|費用/.test(s))
  return "Our team can talk through scope, timing, and cost with you. You’re welcome to email us directly.";
 if(/confidential|sensitive|password|private|medical|secret|contract|密碼|敏感|機密|私密/.test(s))
  return "Please keep private details out of this chat. You can email the team to arrange a conversation.";
 if(/not sure|no idea|no brief|don.t know|where to start|真人|how (do|can) i (contact|reach)|human|person|contact you|還不確定|不知道/.test(s))
  return examples[7][2]+" You’re welcome to email us.";
 const record=examples.find(x=>x[0]===source);
 if(record)return record[2];
 const i=[/book|reserv|預約|訂位/,/recording|audio|tape|錄音/,/stock|shelf|庫存/,/order|訂單/,/shift|班表/,/review|entr(y|ies)|審核/,/paper|archive|record|檔案/].findIndex(re=>re.test(s));
 if(i>=0)return examples[i][2];
 if(/what (do|can) you|what (is|does) walking whale|your (work|services)/.test(s))
  return "We build bespoke AI systems and software, from booking tools to private archives. What would you like to change in your day?";
 if(/^(hi|hello|hey|你好|嗨)[. !?。？]*$/i.test(s))return "Hello. What brought you here today?";
 return "Can you tell me about the last time this came up? A sentence is plenty.";
}
const example=examples[Math.floor(Math.random()*examples.length)][0];
let moving=[],keyboardBox=null;
async function emailCopy(button){
 const target=button.previousElementSibling?.matches("a")?button.previousElementSibling:$("#direct-mail a");
 const manual=()=>{
  const selection=getSelection(),r=document.createRange();
  r.selectNodeContents(target);selection.removeAllRanges();selection.addRange(r);
  put(el("announcer"),"Email address selected. Copy it with your device.");
  button.title="Address selected";
 };
 if(!navigator.clipboard?.writeText){manual();return;}
 try{
  await navigator.clipboard.writeText("agiblida@gmail.com");
  put(el("announcer"),"Email address copied");
  let result=$("span",button);
  if(!result){
   result=document.createElement("span");result.textContent="Copied";
   button.append(result);setTimeout(()=>result.remove(),1700);
  }
 }catch{manual();}
}
function autoSize(n){
 if(!active(n))return;
 n.rows=1;
 const maxLines=n===opening?3:keyboardBox&&chat.clientHeight<296?1:3;
 n.rows=Math.min(maxLines,Math.max(1,Math.ceil((n.scrollHeight-21)/24)));
}
function draftText(n){
 pulse.typed=n.value;
 for(const field of [opening,reply]){
  if(field!==n)field.value=pulse.typed;
  autoSize(field);
 }
 el("send").disabled=el("dispatch").disabled=!pulse.typed.trim();
 pulse.flare=pulse.paused?0:.3;request();
}
function address(visible){
 el("direct-mail").hidden=!visible;el("ask-person").setAttribute("aria-expanded",String(visible));
 if(visible)focus(el("close-address"));else focus(el("ask-person"));
}
function message(who,words){
 const p=document.createElement("p"),from=document.createElement("span"),body=document.createElement("span");
 p.dataset.by=who;
 from.className="ww-fw__visually";from.textContent=who==="you"?"You. ":"Walking Whale. ";
 body.textContent=words;
 p.append(from,body);thread.append(p);
 return p;
}
function writeLine(){
 const content=pulse.typed.trim();
 if(!content)return;
 if(!pulse.entries.length)thread.replaceChildren();
 const response=!pulse.entries.length?firstReply(content):pulse.entries.length===1?
  "That’s a useful place to start. We’d be glad to talk it through with you. You can email us below.":
  "This preview doesn’t send us your messages. If you’d like to continue, please email the team.";
 const record={content,response};
 pulse.entries.push(record);
 const mine=message("you",content),theirs=message("guide",response);
 opening.value=reply.value="";draftText(reply);
 pulse.flare=pulse.paused?0:.72;
 el("opening-row").hidden=true;el("rejoin").hidden=false;
 if(!el("direct-mail").hidden)address(false);
 thread.scrollTop=thread.scrollHeight;
 return {content,mine,theirs};
}
function endPassage(){
 const list=moving;moving=[];
 for(const a of list){a.onfinish=null;a.cancel();}
 el("passage").hidden=true;put(el("passage"),"");
}
function enterChat(){
 const old=overlay(el("lock"));
 pulse.active=true;pulse.hover=false;pulse.turn.goal=1;
 document.body.toggleAttribute("data-chat",true);
 chat.hidden=false;
 el("summon").setAttribute("aria-expanded","true");
 if(!pulse.entries.length){
  thread.replaceChildren();
  message("guide","Hello. What would you like to talk about? You can start with a moment from your day.");
 }
 el("direct-mail").hidden=true;
 el("ask-person").setAttribute("aria-expanded","false");
 autoSize(reply);measurement();follow();
 const updated=overlay(el("lock"));
 if(innerWidth>=980&&pulse.live&&enabled())animate(el("lock"),[{transform:"translateX("+((old.width-updated.width)*.5)+"px)"},{transform:"none"}],760);
 thread.scrollTop=thread.scrollHeight;
 if(!coarse.matches&&innerWidth>700)focus(reply);else focus(chat);
 if(pulse.paused)settle(pulse.turn);
 paintFigure();
}
function openChat(){
 if(pulse.active){focus(reply);return;}
 endPassage();enterChat();
 animate(chat,[{transform:"translate(14px,35px) scale(.93)",opacity:0},{transform:"none",opacity:1}],490);
}
function minimize(withMotion=true){
 endPassage();pulse.active=false;pulse.turn.goal=0;chat.hidden=true;
 document.body.removeAttribute("data-chat");
 el("summon").setAttribute("aria-expanded","false");
 put(el("call-word"),pulse.entries.length?"Resume":"Chat");
 el("summon").setAttribute("aria-label",pulse.entries.length?"Resume chat":"Open chat");
 if(keyboardBox){keyboardBox.cancel();keyboardBox=null;}
 if(pulse.paused)settle(pulse.turn);
 autoSize(opening);measurement();follow();paintFigure();
 if(withMotion){
  focus(float.hidden?opening:el("summon"));
  if(pulse.progress<.22)animate(paper,[{opacity:.55},{opacity:1}],460);
 }
}
function sendFirst(){
 if(pulse.active||!pulse.typed.trim()||pulse.progress>.24)return;
 endPassage();
 const from=overlay(opening);
 const msg=writeLine();
 enterChat();
 if(!enabled()||!chat.animate)return;
 const box=el("passage"),to=overlay(msg.mine);
 const w=Math.max(88,Math.min(from.width,innerWidth*.77,500));
 const tx=Math.max(2,to.left+(to.width-w)/2),ty=Math.max(0,to.top+(to.height-43)/2);
 const size=Math.min(to.width/w,1);
 box.hidden=false;put(box,msg.content);
 moving.push(animate(box,[
  {left:from.x+"px",top:(from.bottom-44)+"px",width:w+"px",opacity:1,transform:"scale(1)"},
  {left:tx+"px",top:ty+"px",width:w+"px",opacity:1,transform:"scale("+size+")",offset:.81},
  {left:tx+"px",top:ty+"px",width:w+"px",opacity:0,transform:"scale("+size+")"}
 ],860,0,"cubic-bezier(.34,.04,.15,1)"));
 moving.push(animate(chat,[{opacity:0,transform:"translateY(27px)"},{opacity:1,transform:"none"}],515,125));
 moving.push(animate(msg.mine,[{opacity:0},{opacity:1}],231,609));
 moving.push(reveal(msg.theirs,840));
 moving.at(-1).onfinish=endPassage;
}
function sendNext(){
 if(!pulse.active||!pulse.typed.trim())return;
 endPassage();
 const {theirs}=writeLine();reveal(theirs,115);focus(reply);request();
}
function adjustKeyboard(){
 const v=window.visualViewport;
 if(!v||v.scale>1.08)return;
 if(keyboardBox){keyboardBox.cancel();keyboardBox=null;}
 const kb=innerHeight-v.height>108;
 pulse.writing=kb&&document.activeElement===opening;
 if(pulse.writing){
  const b=overlay(opening);
  if(b.bottom>v.height+v.offsetTop-11){
   const fit=Math.max(0,v.height-80);
   const delta=Math.min(0,fit-b.bottom);
   keyboardBox=el("lock").animate([{transform:"translateY("+delta+"px)"}],{duration:1,fill:"both"});
   keyboardBox.finish();
  }
  return;
 }
 if(!pulse.active||!kb)return;
 const h=Math.max(161,Math.min(560,v.height-18)),bottom=Math.max(9,innerHeight-v.height-v.offsetTop+8);
 const k={bottom:bottom+"px",height:h+"px"};
 keyboardBox=chat.animate([k,k],{duration:1,fill:"both"});keyboardBox.finish();
 autoSize(reply);thread.scrollTop=thread.scrollHeight;
}
function initChat(){
 opening.placeholder=example;
 for(const [n,button,fn] of [[opening,"dispatch",sendFirst],[reply,"send",sendNext]]){
  let ime=false;
  n.addEventListener("compositionstart",()=>{ime=true;});
  n.addEventListener("compositionend",()=>{ime=false;draftText(n);});
  n.addEventListener("input",()=>{
   const end=thread.scrollHeight-thread.clientHeight-thread.scrollTop<32;
   draftText(n);if(end)thread.scrollTop=thread.scrollHeight;
  });
  n.addEventListener("keydown",e=>{
   if(e.key!=="Enter"||e.repeat||e.shiftKey||ime||e.isComposing||e.keyCode===229)return;
   if(coarse.matches&&!e.ctrlKey&&!e.metaKey)return;
   e.preventDefault();fn();
  });
  el(button).onclick=()=>{if(!ime)fn();};
 }
 for(const b of all("[data-copy-email]"))b.onclick=()=>emailCopy(b);
 el("ask-person").onclick=()=>address(el("direct-mail").hidden);
 el("close-address").onclick=()=>address(false);
 el("summon").onclick=el("rejoin").onclick=el("last-chat").onclick=openChat;
 el("summon").onpointerenter=()=>{pulse.hover=true;};
 el("summon").onpointerleave=()=>{pulse.hover=false;};
 el("minimize").onclick=()=>minimize();
 for(const k of ["focusin","focusout"])document.addEventListener(k,()=>requestAnimationFrame(adjustKeyboard));
 window.visualViewport?.addEventListener("resize",adjustKeyboard);
 window.visualViewport?.addEventListener("scroll",adjustKeyboard);
 addEventListener("resize",()=>{autoSize(opening);autoSize(reply);});
 autoSize(opening);
}
