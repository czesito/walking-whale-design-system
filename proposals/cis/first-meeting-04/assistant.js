// A rehearsal with a deliberately small set of scripted prompts.
// This state never enters the response model or browser storage.
const assistant=el("assistant");
const makeTrial=()=>({step:0,method:"email",unknown:false,context:null,active:false,skip:false});
let trial=makeTrial();
const example="Our timetable showed an open place. I still had to call the coach.";
const value=id=>el(id).value.trim();
function wording(){
 if(trial.context!==null)return caseQuestions[trial.context];
 if(!value("story")||trial.unknown)return "What’s one thing you checked twice recently?";
 return "What happened the last time?";
}
function showTrial(step,initial=false){
 if(step===3){
  text(el("summary-story"),value("story")||"I’d like to explore this together.");
  text(el("summary-question"),wording());
  text(el("summary-detail"),!trial.skip&&value("detail")||"Let’s talk this through when we meet.");
  text(el("summary-method"),trial.method==="email"?"Email":"Phone");
  text(el("summary-contact"),value("contact-value"));
 }
 if(step===1){
  text(el("prompt-1"),wording());
  const missing=!value("story")||trial.unknown;
  text(el("question-intro"),missing?"It’s fine to arrive without an agenda. We can work out the question together.":"A recent moment can tell us more than a list of requirements. Leave this open if you’d prefer to talk.");
  el("echo").hidden=!value("story");text(el("echo"),value("story"));
 }
 if(step===0)text(el("guide-context"),trial.context===null?"You can start with something small. One thing you had to check twice today, for instance.":wording());
 trial.step=step;
 for(const n of all("[data-step]",assistant))n.hidden=Number(n.dataset.step)!==step;
 el("discard-check").hidden=true;
 if(!assistant.open)assistant.showModal();
 water.phase=step===3?0:step===1?2:1;
 if(initial)water.pose=.16;
 focus(el("prompt-"+step));assistant.scrollTop=0;schedule();
}
function startGuide(context=null){
 if(noteDrawer.open)noteDrawer.close();
 if(!trial.active&&context!==null)trial.context=Number(context);
 trial.active=true;
 showTrial(trial.step,true);
}
function contactMethod(method){
 if(trial.method!==method)el("contact-value").value="";
 trial.method=method;
 const email=method==="email",type=email?"email":"tel";
 el("contact-value").type=type;
 el("contact-value").inputMode=type;
 el("contact-value").placeholder=email?"sam@example.com":"+1 202 555 0142";
 text(el("contact-caption"),email?"Email address":"Phone number");
 text(el("fake"),email?"Use a sample address":"Use a sample number");
 for(const n of all("[data-contact]"))n.setAttribute("aria-pressed",String(n.dataset.contact===method));
 clearError();
}
function clearError(){
 el("contact-value").removeAttribute("aria-invalid");
 text(el("contact-status"),"");el("contact-status").hidden=true;
}
function nextTrial(n){
 if(n===1)trial.unknown=!value("story");
 if(n===2)trial.skip=false;
 if(n===3){
  const t=value("contact-value"),email=trial.method==="email";
  const valid=email?/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t):
   /^\+?[\d\s().-]+$/.test(t)&&/^\d{7,15}$/.test(t.replace(/\D/g,""));
  if(!valid){
   const status=el("contact-status");
   status.hidden=false;
   text(status,email?"Enter a complete address, such as sam@example.com.":"Use 7 to 15 digits, such as +1 202 555 0142.");
   el("contact-value").setAttribute("aria-invalid","true");el("contact-value").focus();return;
  }
 }
 showTrial(n);
}
function clearTrial(){
 trial=makeTrial();
 for(const id of ["opening","story","detail","contact-value"])el(id).value="";
 for(const id of ["echo","summary-story","summary-question","summary-detail","summary-contact"])text(el(id),"");
 el("discard-check").hidden=true;contactMethod("email");
 el("starter").reset();water.phase=0;
 text(el("dock-word"),"Ask");
 if(assistant.open)assistant.close();
}
for(const n of all("[data-next-step]"))n.onclick=()=>nextTrial(+n.dataset.nextStep);
for(const n of all("[data-back-step]"))n.onclick=()=>showTrial(+n.dataset.backStep);
for(const n of all("[data-talk]"))n.onclick=()=>startGuide(n.dataset.context??null);
for(const n of all("[data-contact]"))n.onclick=()=>contactMethod(n.dataset.contact);
for(const n of all("[data-close]",assistant))n.onclick=()=>assistant.close();
assistant.addEventListener("close",()=>{
 water.phase=0;text(el("dock-word"),!trial.active?"Ask":trial.step===3?"Note":"Resume");schedule();
});
el("starter").onsubmit=e=>{
 e.preventDefault();
 if(value("opening")){
  el("story").value=value("opening");el("opening").value="";trial.unknown=false;trial.context=null;trial.step=1;
 }
 startGuide();
};
el("unsure").onclick=()=>{
 trial.unknown=true;showTrial(1);
};
el("example").onclick=()=>{
 el("story").value=example;trial.unknown=false;showTrial(1);
};
el("leave-open").onclick=()=>{trial.skip=true;showTrial(2);};
el("contact-value").oninput=clearError;
el("contact-value").addEventListener("keydown",e=>{
 if(e.key==="Enter"&&!e.isComposing){e.preventDefault();nextTrial(3);}
});
el("fake").onclick=()=>{el("contact-value").value=el("contact-value").placeholder;clearError();};
el("discard").onclick=()=>{el("discard-check").hidden=false;el("keep-draft").focus();};
el("keep-draft").onclick=()=>{el("discard-check").hidden=true;focus(el("discard"));};
el("clear-draft").onclick=clearTrial;
function applyControls(){
 assistant.dataset.input=variants.input;
 assistant.dataset.action=variants.action;
 for(const b of all("[data-next-step]"))b.className=variants.action==="solid"||variants.action==="mix"&&b.dataset.nextStep==="3"?"ww-fw__button":"ww-fw__link ww-fw__link--book";
 for(const b of all("[data-cycle]")){
  const id=b.dataset.cycle,action=id==="action";
  text(b,action?(variants.action==="solid"?"動作 A1":"動作 A2"):(variants.input==="frame"?"欄位 C1":"欄位 C2"));
  b.setAttribute("aria-label",b.textContent+"，按下切換版本");
 }
}
for(const n of all("[data-cycle]"))n.onclick=()=>{
 const id=n.dataset.cycle;
 change(id,({solid:"text",text:"solid",mix:"solid",frame:"line",line:"frame"})[variants[id]]);
};
