// A closed sketch. Messages never enter draft, storage, an address URI or
// the network. Each sample gets at most one ordinary follow-up question.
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
const pickIndex=(previous=-1)=>previous<0?Math.floor(Math.random()*examples.length):
 (previous+1+Math.floor(Math.random()*(examples.length-1)))%examples.length;
const newTrial=(seed=pickIndex())=>({entries:[],typed:"",seed,open:false,again:false,mail:false,exampleOnly:true});
let trial=newTrial();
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
function response(t){
 const step=trial.entries.length;
 if(!step)return firstReply(t);
 if(step===1)return "That gives us a place to start. We’d be glad to talk it through with you directly.";
 return "This is a chat preview. You can write to the team whenever you’re ready.";
}
function grow(n){
 if(!visible(n))return;
 const maxLines=n===opening?3:stage.clientHeight<298?1:Math.max(2,Math.min(4,Math.floor(stage.clientHeight/170)));
 const font=getComputedStyle(n);
 // Measure the hint when the box is empty, including wrapped placeholders.
 const lh=parseFloat(font.lineHeight),pad=parseFloat(font.paddingTop)+parseFloat(font.paddingBottom);
 const old=n.rows;
 n.rows=1;
 const count=Math.max(1,Math.ceil((n.scrollHeight-pad-1)/lh));
 n.rows=Math.min(count,maxLines);
 if(old!==n.rows)life.lastSea=-1;
}
function syncWords(){
 const [phrase,prompt]=examples[trial.seed];
 const older=trial.entries.length>0&&!trial.again;
 opening.placeholder=older?"Continue our chat":settings.hint==="ghost"?phrase:settings.hint==="question"?"Write a message":"Message Walking Whale";
 const ticket=el("borrow");
 ticket.hidden=older||settings.hint!=="ticket";
 put(ticket,phrase);ticket.disabled=Boolean(trial.typed);
 el("prelude").hidden=older||settings.hint!=="question";put(el("prelude"),prompt);
 for(const n of [opening,answer]){
  if(n.value!==trial.typed)n.value=trial.typed;
  grow(n);
 }
 el("dispatch").disabled=el("reply-send").disabled=!trial.typed.trim();
 el("reroll").disabled=Boolean(trial.typed)||trial.open||!!life.goal||older;
 put(el("replay"),trial.typed.trim()?"送出試聊":trial.entries.length?"重看送出":"試送一句");
}
function mailControl(context){
 const b=document.createElement("button");
 b.type="button";b.className="ww-fw__link";b.dataset.mail="";
 b.setAttribute("aria-controls","address");b.setAttribute("aria-expanded",String(trial.mail));
 b.textContent=context;
 return b;
}
function line(value,who){
 const item=document.createElement("article"),label=document.createElement("span"),p=document.createElement("p");
 item.dataset.by=who;
 label.textContent=who==="guide"?"Walking Whale":"You";
 if(settings.room!=="type")label.className="ww-fw__visually";
 p.textContent=value;
 item.append(label,p);
 return item;
}
function turn([given,reply],i){
 const mine=line(given,"visitor"),theirs=line(reply,"guide");
 if(!i&&settings.invite==="word")theirs.append(mailControl("We’d be happy to hear from you directly."));
 log.append(mine,theirs);
}
function renderLog(){
 log.replaceChildren();
 if(!trial.entries.length)log.append(line("Hi. You can start with something small. What’s on your mind?","guide"));
 else trial.entries.forEach(turn);
 log.scrollTop=log.scrollHeight;
}
function revealEmail(open){
 trial.mail=open;
 el("address").hidden=!open;
 for(const b of all("[data-mail]",chat))b.setAttribute("aria-expanded",String(open));
}
function drawState(){
 const overlay=trial.open,under=Boolean(life.goal),back=trial.entries.length>0&&!trial.again;
 const resume=back?settings.resume:"again";
 for(const [k,v] of Object.entries(settings))stage.dataset[k]=v;
 chat.classList.toggle("ww-fw__dark",settings.room==="deep");
 stage.toggleAttribute("data-showing",overlay);
 cover.inert=under||overlay;
 cover.setAttribute("aria-hidden",String(under||overlay));
 el("reading").hidden=!under;
 chat.hidden=!overlay;
 el("entry").hidden=resume!=="again";
 el("rejoin").hidden=resume!=="link";
 el("beside").hidden=back||settings.at!=="near";
 port.hidden=!(under||back||overlay||settings.at==="corner");
 beacon.setAttribute("aria-expanded",String(overlay));
 const writing=!under&&!back;
 beacon.setAttribute("aria-label",writing?"Write a message at the top of the page":back?"Resume this chat":"Open chat");
 put(el("beacon-label"),writing||!trial.entries.length?"Chat":"Resume");
 el("top-mail").hidden=settings.invite==="foot";
 el("mail-foot").hidden=settings.invite!=="foot";
 life.pose.target=overlay?1:0;
 revealEmail(trial.mail&&overlay);syncWords();request();
}
function frameStage(){
 // Keep the specimen on screen if a small phone had to scroll to its controls.
 const r=stage.getBoundingClientRect(),v=window.visualViewport;
 if(keyboardFit||v?.scale>1.01||!visible(stage))return;
 if(r.top<header.offsetHeight-1||r.bottom>innerHeight+1){
  const gap=innerHeight-stage.offsetHeight-header.offsetHeight;
  toY(scrollY+r.top-header.offsetHeight-Math.min(51,Math.max(0,gap)));
 }
}
function openWindow(fresh=false){
 frameStage();
 trial.open=true;
 trial.again=false;
 life.hover.target=0;
 drawState();renderLog();drawStill();
 if(fresh)chat.scrollTop=0;
}
function normalFocus(){
 if(narrow()||matchMedia("(pointer:coarse)").matches)focus(chat);
 else focus(answer);
}
function minimize(animate=true){
 finishFlight();
 const closing=trial.open;
 trial.open=false;trial.mail=false;
 drawState();drawStill();
 if(!closing)return;
 if(animate&&!life.paused&&!life.goal)cover.animate([{opacity:0},{opacity:1}],{duration:425,easing:"ease-out"});
 if(!port.hidden){
  if(animate&&!life.paused)port.animate([{opacity:.5,transform:"translateY(-12px)"},{opacity:1,transform:"translateY(0)"}],{duration:420,easing:"ease-out"});
  focus(beacon);
 }else focus(opening);
}
function resetTrial(){
 finishFlight();trial=newTrial(trial.seed);
 log.replaceChildren();el("flying").textContent="";
 immerse(false,false);drawState();say("試聊已清空，問卷不變。");
}
function submitTurn(raw,source="opening",isSample=false){
 const text=raw.trim();
 if(!text||!active())return;
 finishFlight();
 if(!isSample)trial.exampleOnly=false;
 const from=source==="opening"?measureDeparture():null;
 const entry=[text,response(text)];
 trial.entries.push(entry);
 trial.typed="";trial.mail=false;
 life.pulse=life.paused?0:.92;
 if(from){
  openWindow(true);normalFocus();transfer(from,text);
 }else{
  drawState();
  if(trial.entries.length===1)renderLog();else turn(entry,trial.entries.length-1);
  log.scrollTop=log.scrollHeight;focus(answer);
  if(!life.paused)log.lastElementChild.animate([{opacity:0,transform:"translateY(7px)"},{opacity:1,transform:"translateY(0)"}],{duration:430,easing:"ease-out"});
 }
 drawStill();
}
function repeat(){
 // A replay is a view on the same conversation, never a second submission.
 if(!trial.entries.length){
  const pending=trial.typed;
  submitTurn(examples[trial.seed][0],"opening",true);
  if(pending){trial.typed=pending;syncWords();}
  return;
 }
 finishFlight();
 trial.again=true;trial.open=false;trial.mail=false;
 immerse(false,false);
 const from=measureDeparture();
 openWindow(true);
 const first=log.querySelector("[data-by=visitor]");
 log.scrollTop=0;
 transfer(from,trial.entries[0][0],first);
 say("重看第一句進入聊天視窗的動作，沒有增加新訊息。");
}
function compose(n){
 const atBottom=trial.open&&(log.scrollHeight-log.scrollTop-log.clientHeight)<32;
 trial.typed=n.value;
 syncWords();
 if(atBottom)log.scrollTop=log.scrollHeight;
 life.pulse=life.paused?0:.32;request();
}
function bindComposer(n,button){
 let composing=false;
 n.oncompositionstart=()=>{composing=true;};
 n.oncompositionend=()=>{composing=false;compose(n);};
 n.oninput=()=>compose(n);
 const go=()=>{
  if(!composing&&visible(n)&&!n.closest("[inert]"))submitTurn(n.value,n.id);
 };
 n.onkeydown=e=>{
  if(e.key!=="Enter"||e.isComposing||composing||e.keyCode===229||e.shiftKey||e.repeat)return;
  if(matchMedia("(pointer:coarse)").matches&&!e.metaKey&&!e.ctrlKey)return;
  e.preventDefault();go();
 };
 el(button).onclick=go;
}
bindComposer(opening,"dispatch");bindComposer(answer,"reply-send");
el("borrow").onclick=()=>{
 if(trial.typed)return;
 opening.value=examples[trial.seed][0];compose(opening);focus(opening);
};
el("reroll").onclick=()=>{
 if(trial.typed)return;
 trial.seed=pickIndex(trial.seed);syncWords();drawStill();say("換了一句範例。");
};
el("fresh").onclick=()=>{
 if((trial.entries.length&&!trial.exampleOnly)||trial.typed){el("wipe").showModal();return;}
 resetTrial();
};
el("wipe-ok").onclick=()=>{el("wipe").close();resetTrial();};
el("replay").onclick=()=>{
 if(trial.typed.trim()){
  if(!trial.open){trial.again=true;immerse(false,false);}
  submitTurn(trial.typed,trial.open?"answer":"opening");return;
 }
 if(life.goal){trial.open=false;immerse(false,false);}
 repeat();
};
el("beside").onclick=()=>opening.focus();
el("rejoin").onclick=beacon.onclick=()=>{
 if(!life.goal&&(!trial.entries.length||trial.again)){
  opening.focus();return;
 }
 finishFlight();openWindow();normalFocus();drawStill();
};
el("fold").onclick=()=>minimize();
chat.addEventListener("click",e=>{
 const b=e.target.closest("[data-mail]");
 if(!b)return;
 revealEmail(!trial.mail);
 if(trial.mail)focus(el("unmail"));
});
el("unmail").onclick=()=>{
 revealEmail(false);focus(all("[data-mail]",chat).find(visible));
};
