function openBook(){
 const panels={case:q("#case"),essay:q("#essay"),desk:q("#desk")};
 const host=()=>root.closest("dialog[open]");
 const inline=()=>review&&!host();
 const bar=q(".ww-book__bar"),menu=q("#book-menu"),contents=q("#show-chapters"),meter=q(".ww-chapter-strip__progress");
 const views=q(".ww-book__nav");
 const home={case:0,essay:0,desk:0};
 let showing="",frame=0,marked=null;
 const position=()=>host()?host().scrollTop:window.scrollY;
 const inset=()=>host()?.getBoundingClientRect().top||0;
 const travel=y=>{
  if(inline())return;
  (host()||window).scrollTo({top:Math.max(0,y),behavior:"instant"});
 };
 const topOf=n=>position()+n.getBoundingClientRect().top-inset();
 function reach(n,focus=n,offset=18){
  if(!n)return;
  focus?.focus({preventScroll:true});
  if(!inline())travel(topOf(n)-bar.offsetHeight-offset-(host()?qbar():0));
 }
 function qbar(){return host()?.querySelector(".ww-room09__bar")?.offsetHeight||0;}
 function hideMenu(back=false){
  menu.hidden=true;contents.setAttribute("aria-expanded","false");
  if(back)contents.focus({preventScroll:true});
 }
 function clip(id){
  const el=q('[data-clip="'+id+'"]'),item=passages[id];
  const extract=root.dataset.share==="f2"?"“"+item.quote+"”":item.excerpt;
  const value=[item.title+" · "+item.label,extract,id==="case"?"Illustrative example · Walking Whale":"Walking Whale · Field notes"].join("\n\n");
  const target=q("[data-clip-text]",el);
  if(value!==target.textContent){
   target.textContent=value;
   q("textarea",el).value=value;
   q("[data-manual]",el).hidden=true;
   q("[data-clip-state]",el).textContent="";
  }
 }
 function progress(){
  frame=0;
  if(!showing||showing==="desk"||!root.offsetWidth)return;
  const pane=panels[showing],sections=all("[data-ordinal]",pane);
  const sample=inline()&&root.closest("#specimen");
  const start=bar.getBoundingClientRect().bottom+26;
  const bottom=(sample||host())?.getBoundingClientRect().bottom??innerHeight;
  let active=Math.max(0,sections.filter(n=>n.getBoundingClientRect().top<=start+30).length-1);
  const finish=q("[data-ordinal]:last-of-type",pane).getBoundingClientRect().bottom;
  const rectangle=pane.getBoundingClientRect();
  const ratio=Math.max(0,Math.min(1,(start-rectangle.top-26)/Math.max(1,finish-rectangle.top-(bottom-start+26))));
  if(ratio>=1)active=sections.length-1;
  const number=Math.round(ratio*100);
  q("#percent").textContent=number+"%";q("#read-line").value=number;
  meter.setAttribute("aria-valuenow",String(number));
  all("path",meter).forEach((p,i)=>p.toggleAttribute("data-passed",i<Math.round(ratio*20)));
  for(const link of [...all("[data-jump-to]",pane),...all("[data-jump-to]",menu)]){
   if(+link.dataset.jumpTo===active)link.setAttribute("aria-current","location");else link.removeAttribute("aria-current");
  }
  const title=q("span",contents);
  title.textContent=rectangle.top>=start-30?"Contents":q('[data-jump-to="'+active+'"]',pane).lastChild.textContent;
  contents.setAttribute("aria-label","Contents, "+title.textContent);
  if(!inline()){
   const link=q('[data-memory="'+showing+'"]');
   if(number>2&&link){
    if(!link.dataset.original)link.dataset.original=link.textContent;
    link.dataset.finished=number>=100?"yes":"no";
    link.textContent=number>=100?"Read again":("Continue reading · "+number+"%");
   }
  }
 }
 function refresh(){if(!frame)frame=requestAnimationFrame(progress);}
 function open(id,{keep=false,scroll=true,focus=false}={}){
  if(!panels[id])return;
  if(showing&&!inline()&&scroll)home[showing]=position();
  showing=id;root.dataset.mode=id;
  for(const [key,pane] of Object.entries(panels))pane.hidden=id!==key;
  for(const n of all("[data-go]",views)){
   if(n.dataset.go===id)n.setAttribute("aria-current","page");else n.removeAttribute("aria-current");
  }
  hideMenu();
  if(id!=="desk"){
   menu.replaceChildren(...all("[data-jump-to]",panels[id]).map(n=>n.cloneNode(true)));
   clip(id);
  }
  if(scroll&&!inline()){
   const saved=keep?home[id]:0;
   if(focus)(saved?q("[aria-current=page]",views):q("h1",panels[id]))?.focus({preventScroll:true});
   travel(saved||(!review&&id==="desk"?Math.round(q(".ww-book__imprint").getBoundingClientRect().height):0));
  }
  refresh();
 }
 const roster=openDesk({root:q("#desk"),reach,refresh,back:()=>{
  open("case",{scroll:false});if(review)syncRoom("case");
  if(marked?.isConnected)reach(marked,marked,64);
  else travel(home.case);
 }});
 function example(n){
  marked=n;
  if(inline()){viewInRoom("desk",n.dataset.example);return;}
  if(review)syncRoom("desk");
  open("desk",{scroll:false});
  roster.open(n.dataset.example,true);
 }
 root.addEventListener("click",e=>{
  const a=e.target.closest("a[href]");
  if(!a||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  // An inline link can move this very anchor into the reading dialog.
  // Keep the global drawer click handler from closing it in the same event.
  if(review)e.stopPropagation();
  if(a.hasAttribute("data-example")){e.preventDefault();example(a);return;}
  if(a.dataset.go){
   e.preventDefault();
   if(inline()){viewInRoom(a.dataset.go);return;}
   const id=a.dataset.go;
   if(!review&&id!==showing)try{history.pushState({field:id},"","#"+id);}catch{}
   if(review)syncRoom(id);
   const newPage=id!==showing;
   const finished=a.closest(".ww-library")&&q("[data-memory]",a)?.dataset.finished==="yes";
   open(id,{keep:newPage&&!finished,focus:true});return;
  }
  if(a.hasAttribute("data-jump-to")||a.hasAttribute("data-endref")||a.hasAttribute("data-backref")){
   e.preventDefault();hideMenu();
   const dest=q(a.hash);
   if(!dest)return;
   if(inline()){viewInRoom(showing,null,a.hash);return;}
   if(a.hasAttribute("data-backref")){const link=q("[data-endref]",dest);reach(link,link,60);return;}
   reach(dest,q("h2",dest)||dest);
  }
 });
 for(const a of all("[data-cite]")){
  const note=q("#"+a.getAttribute("aria-controls"));note.hidden=true;
  a.onclick=()=>{
   note.hidden=!note.hidden;a.setAttribute("aria-expanded",String(!note.hidden));
   a.lastChild.textContent=note.hidden?" Read the note":" Close note";
   refresh();
  };
 }
 for(const el of all("[data-clip]")){
  const select=()=>{
   q("[data-manual]",el).hidden=false;
   const t=q("textarea",el);t.focus();t.select();t.setSelectionRange(0,t.value.length);
   q("[data-clip-state]",el).textContent="Selected. Use your device to copy.";
  };
  q("[data-all-text]",el).onclick=select;
  q("[data-prepare]",el).onclick=async()=>{
   const text=q("[data-clip-text]",el).textContent;
   try{
    await navigator.clipboard.writeText(text);
    q("[data-clip-state]",el).textContent="Passage copied.";
   }catch{select();}
  };
 }
 contents.addEventListener("click",()=>{
  if(!menu.hidden){hideMenu(true);return;}
  menu.hidden=false;contents.setAttribute("aria-expanded","true");
 });
 document.addEventListener("click",e=>{if(!bar.contains(e.target)&&!menu.hidden)hideMenu();});
 root.addEventListener("keydown",e=>{if(e.key==="Escape"&&!menu.hidden){e.stopPropagation();e.preventDefault();hideMenu(true);}});
 q("#read-top").onclick=()=>{travel(0);q("[aria-current=page]",views).focus({preventScroll:true});};
 document.addEventListener("scroll",refresh,{capture:true,passive:true});
 window.addEventListener("resize",refresh);
 new ResizeObserver(refresh).observe(root);
 if(!review)window.addEventListener("popstate",()=>{
  const id=location.hash.slice(1);open(panels[id]?id:"case",{keep:true});
 });
 const apply=values=>{
  for(const name of ["cover","summary","toc","meter","join","quote","notes","share"]){
   if(values[name])root.dataset[name]=values[name];
  }
  clip("case");clip("essay");roster.style(values);refresh();
 };
 root.setAttribute("data-enhanced","");
 const start=location.hash.slice(1);
 open(!review&&panels[start]?start:"case",{scroll:false});
 return {open,refresh,apply,roster,get page(){return showing;},go:hash=>{
  const el=q(hash);if(el)reach(el,q("h2",el)||el);
 },reset(){
  roster.reset();hideMenu();marked=null;
  for(const n of all("details"))n.open=false;
  for(const n of all('[data-cite][aria-expanded="true"]'))n.click();
  for(const n of all("[data-manual]"))n.hidden=true;
  for(const n of all("[data-clip-state]"))n.textContent="";
  for(const id of Object.keys(home))home[id]=0;
  for(const n of all("[data-original]")){n.textContent=n.dataset.original;delete n.dataset.finished;}
 }};
}
