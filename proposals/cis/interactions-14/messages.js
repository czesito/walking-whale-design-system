// Local conversation specimen. It has no network, storage, or submit target.
const thread=id("thread"),introText=id("first-line"),message=id("message");
const invitations=["我們還不確定該從哪裡談起","交接時，總有幾件事會漏掉","我想整理十幾年的紙本資料","要查三次才知道有沒有位子"];
introText.placeholder=invitations[Math.floor(Math.random()*invitations.length)];
function putLine(value,user=false){
 const line=document.createElement("p");
 if(user)line.dataset.speaker="you";
 line.textContent=value;thread.append(line);thread.scrollTop=thread.scrollHeight;
}
function addLine(text){
 const first=!hasNotes;
 if(first)thread.replaceChildren();
 putLine(text,true);
 if(first)putLine("想想最近一次碰到這件事，當時您先問了誰，或先看了哪份資料？也可以跳過，直接找我們聊。");
 else putLine("這幾句話已經足夠開始。若想讓團隊知道，請直接聯絡我們。示例不會送出或儲存這段對話。");
 hasNotes=true;
 orb.setAttribute("aria-label","回到對話示意");
 dirty=true;request();
}
function beginChat(trigger,value=""){
 if(value)addLine(value);
 shape.target=1;dirty=true;
 openSheet(chat,trigger,one("[data-dismiss]",chat));
 thread.scrollTop=thread.scrollHeight;
 position();
}
orb.onclick=()=>beginChat(orb);
chat.addEventListener("close",()=>{
 shape.target=0;dirty=true;
 if(hasNotes)introText.placeholder="接著剛才的話聊，或補一句";
 position();
 if(chatStart){chatStart=false;jump(id("contact"));}
 else if(chat.returnTo===orb||document.activeElement===document.body){
   const dest=orb.hidden?introText:orb;
   dest.focus({preventScroll:true});
 }
});
id("human").onclick=e=>{e.preventDefault();chatStart=true;chat.close();};
function compose(form,field,button,open){
 let ime=false,until=0;
 const ready=()=>{button.disabled=ime||!field.value.trim();};
 field.addEventListener("compositionstart",()=>{ime=true;ready();});
 field.addEventListener("compositionend",()=>{ime=false;until=performance.now()+80;ready();});
 field.oninput=ready;
 field.onkeydown=e=>{
  if(e.key==="Enter"&&!e.isComposing&&(e.shiftKey||performance.now()<until))e.preventDefault();
 };
 form.onsubmit=e=>{
  e.preventDefault();const value=field.value.trim();
  if(!value||ime||performance.now()<until)return;
  const start=field.getBoundingClientRect();
  field.value="";ready();
  if(open){
   beginChat(field,value);
   const line=all("p[data-speaker]",thread).at(-1),end=line.getBoundingClientRect();
   if(!still&&line.animate)line.animate([{transform:"translate("+Math.min(innerWidth*.48,Math.max(-innerWidth*.48,start.x-end.x))+"px,"+Math.min(0,start.y-end.y)+"px)",opacity:.35},{transform:"none",opacity:1}],{easing:"cubic-bezier(.2,.7,.24,1)",duration:580});
  }else {addLine(value);message.focus();}
 };
 ready();
}
compose(id("opening"),introText,id("start-note"),true);
compose(id("chat"),message,id("send-more"),false);
