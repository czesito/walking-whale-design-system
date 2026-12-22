// Trying combinations and comparing drawings never add to the ballot.
const liveCode=()=>"m"+menu.controls.map((_,i)=>view["axis"+i]).join("");
function loadRecipe(k){
 const digits=k.slice(1);
 for(let i=0;i<4;i++)view["axis"+i]=digits[i];
 preview();
}
const savedKeys=()=>state.answers.mix.filter(isMix);
function previewMix(){
 const k=liveCode(),saved=savedKeys(),present=saved.includes(k);
 ref(el("from"),"drawing-"+view.start);
 ref(el("live"),"drawing-"+k);
 ref($("#live-32 use"),"round-"+k);
 ref($("#live-16 use"),"drawing-"+k);
 el("start").value=view.start;
 el("lab-art").setAttribute("aria-label","起點 "+print(view.start)+"，右圖 "+print(k));
 set(el("from-name"),brief(view.start));
 set(el("live-id"),k.toUpperCase());
 set(el("live-caption"),recipe(k)+(match[k]?"。與 "+brief(match[k])+" 相同":"")+(present?"。已加入候選。":"。"));
 const toggle=el("keep-mix");
 set(toggle,present?"移出候選":"加入候選");
 toggle.setAttribute("aria-pressed",String(present));
 el("mix-saved").hidden=!saved.length;
 const holder=el("saved-mixes");
 if(holder.dataset.keys===saved.join())return;
 holder.dataset.keys=saved.join();holder.replaceChildren();
 for(const key of saved){
   const row=document.createElement("div");
   row.className="ww-stack ww-stack--xs ww-plates__aside";
   const desc=document.createElement("strong");desc.className="ww-sm";set(desc,print(key));
   const buttons=document.createElement("div");buttons.className="ww-cluster";
   const modify=btn("用這款試拼",()=>{loadRecipe(key);showAnchor(el("title-mix"));});
   const remove=btn("移出",()=>{render(updateChoice(draft,state,"mix",key,false),true);el("keep-mix").focus();});
   modify.setAttribute("aria-label","用這款試拼 "+print(key));remove.setAttribute("aria-label","移出 "+print(key));
   buttons.append(comparisonButton(key,"對照"),modify,remove);row.append(desc,buttons);holder.append(row);
 }
}
function btn(title,fn){
 const n=document.createElement("button");
 n.type="button";n.className="ww-btn ww-btn--secondary ww-btn--sm";set(n,title);n.onclick=fn;
 return n;
}
function comparisonButton(key,flag){
 const k=instance(key);
 const n=btn("",()=>compare(k,k==="k0b"?"b04":"k0b"));
 // 'key' can only be a reviewed drawing ID. Notes are never inserted as HTML.
 n.innerHTML='<svg aria-hidden="true" width="32" height="32" viewBox="0 0 100 100"><use href="#drawing-'+key+'"/></svg>';
 n.append(document.createTextNode((isMix(key)?key.toUpperCase():brief(k))+"　"+flag));
 n.setAttribute("aria-label",n.textContent+(isMix(key)?"，"+recipe(key):"")+"，並排比較");
 return n;
}
function previewRole(){
 const picked=chosen(state).filter(k=>prints.includes(k));
 const pool=shortlist(has(state),true).filter(k=>prints.includes(k));
 const first=pool.filter(k=>k[1]==="0"&&Number(k[2])<7),last=pool.filter(k=>!first.includes(k));
 const show=unique([...picked.filter(k=>first.includes(k)).slice(0,1),...picked.filter(k=>last.includes(k)).slice(0,1),...picked,...["p02","p11"].filter(k=>pool.includes(k)),...pool]).slice(0,2);
 const seq=["k0b",...show];
 if(seq.length===2)seq.unshift("b04");
 seq.forEach((k,i)=>{ref($('[data-role-view="'+i+'"]'),"drawing-"+k);set($('[data-role-name="'+i+'"]'),brief(k));});
 const holder=el("role-links");holder.replaceChildren();
 for(const k of show)holder.append(comparisonButton(k,"對照 K0B"));
 set(el("role-guide"),picked.length>2?"這裡選兩款並排。圈選的 "+picked.length+" 款都會留在回覆裡。":picked.length===show.length?"圓形縮圖和分頁最終只用一款。":"尚未選定的組別暫用範例，預覽不會加入回覆。");
}
function prepareOptions(){
 // Only the recipes explicitly added by the reader enter the radio group.
 const holder=el("favourites"),saved=savedKeys().filter(k=>!match[k]);
 for(const n of all("[data-custom]",holder))if(!saved.includes(n.dataset.option))n.remove();
 const template=$('[data-option="k0b"]',holder);
 let after=template;
 for(const key of saved){
   let n=$('[data-option="'+key+'"]',holder);
   if(!n){
     n=template.cloneNode(true);n.dataset.custom="";n.dataset.option=key;
     const radio=$("input",n);radio.value=key;radio.setAttribute("aria-label",print(key));
     const caption=$(".ww-field__label",n);
     const text=document.createElement("strong");set(text,key.toUpperCase());caption.replaceChildren(text,document.createTextNode("自配"));
     for(const svg of all("svg",n)){
       if(svg.hasAttribute("data-crop"))svg.dataset.crop=key;
       ref($("use",svg),"drawing-"+key);
     }
     after.after(n);
   }
   after=n;
 }
}
function preparePickers(right,left){
 // Retain an unsaved preview while inspecting it, never while exporting.
 for(const side of ["left","right"]){
   const slot=el("extra-"+side),select=el("pick-"+side),prior=select.value;
   const keys=unique([...savedKeys(),...(current==="mix"?[liveCode()]:[]),right,left].filter(k=>isMix(k)&&!match[k]));
   slot.hidden=!keys.length;
   slot.replaceChildren(...keys.map(k=>new Option(k.toUpperCase(),k)));
   select.value=codes.includes(prior)||keys.includes(prior)?prior:side==="left"?"k0b":"b04";
 }
}
el("start").onchange=e=>{view.start=e.target.value;loadRecipe("m"+menu.assemblies[view.start]);};
el("from-reset").onclick=()=>loadRecipe("m"+menu.assemblies[view.start]);
el("keep-mix").onclick=()=>{
 const k=liveCode();
 render(updateChoice(draft,state,"mix",k,!state.answers.mix.includes(k)),true);
};
el("look-mix").onclick=()=>{
 const key=instance(liveCode());
 compare(key,view.start!==key?view.start:key==="k0b"?"b04":"k0b");
};
