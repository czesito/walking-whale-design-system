/* DR-030. Integer fields opt into Q2 individually. Keep direct input,
   the owner's validation and the action itself separate from stepping. */
(()=>{
 for(const entry of document.querySelectorAll(".ww-entry--step")){
  const input=entry.querySelector("input[data-ww-quantity]");
  const keys=Array.from(entry.querySelectorAll("button[data-ww-step-by]"));
  if(!input||!keys.length||entry.hasAttribute("data-ww-stepped"))continue;
  entry.setAttribute("data-ww-stepped","");
  const limits=()=>[Number(input.dataset.wwMin??1),Number(input.dataset.wwMax??Number.MAX_SAFE_INTEGER)];
  function update(){
   const [min,max]=limits(),value=Number(input.value);
   const known=input.value.trim()!==""&&Number.isSafeInteger(value)&&value>=min&&value<=max;
   for(const key of keys){
    const delta=Number(key.dataset.wwStepBy);
    key.disabled=input.readOnly||input.disabled||max<min||(known&&(delta<0?value<=min:value>=max));
   }
  }
  function step(button){
   if(input.readOnly||input.disabled)return;
   const [min,max]=limits(),n=Number(input.value),delta=Number(button.dataset.wwStepBy);
   if(!Number.isSafeInteger(delta)||!Number.isSafeInteger(min)||!Number.isSafeInteger(max)||min>max)return;
   const next=Number.isSafeInteger(n)&&input.value.trim()?Math.min(max,Math.max(min,n+delta)):min;
   if(String(next)===input.value)return;
   input.value=String(next);
   input.dispatchEvent(new Event("input",{bubbles:true}));
   input.dispatchEvent(new Event("change",{bubbles:true}));
   if(button.disabled&&button===document.activeElement)input.focus({preventScroll:true});
  }
  for(const b of keys)b.addEventListener("click",()=>step(b));
  input.addEventListener("input",update);
  input.form?.addEventListener("reset",()=>requestAnimationFrame(update));
  new MutationObserver(update).observe(input,{attributes:true,attributeFilter:["data-ww-min","data-ww-max","disabled","readonly"]});
  update();
 }
})();
