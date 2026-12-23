function printRoom(){
 const book=id("papers"),sheets=all("[data-sheet]",book),keys=sheets.map(n=>n.dataset.sheet),selector=id("choose-paper");
 const single=id("black-only");
 let page="profile",ink=false,choice=null;
 function fit(){
  book.dataset.size=choice||(book.clientWidth&&book.clientWidth<575?"read":"proof");
  for(const n of all("[data-paper-view]"))pressed(n,n.dataset.paperView===book.dataset.size);
 }
 function refresh(){
  selector.value=page;book.dataset.selected=page;
  for(const n of sheets){
   n.toggleAttribute("data-present",n.dataset.sheet===page);
   n.toggleAttribute("data-black",ink||["estimate","agreement","sign"].includes(n.dataset.sheet));
  }
  const only=["estimate","agreement","sign"].includes(page);
  single.disabled=only;pressed(single,only||ink);set(single,only?"Black ink only":ink?"Black ink ✓":"Black ink");
  for(const b of all("[data-pick-page]")){
   if(b.dataset.pickPage===page)b.setAttribute("aria-current","page");
   else b.removeAttribute("aria-current");
  }
  const j=keys.indexOf(page);
  id("paper-prev").disabled=j===0;id("paper-next").disabled=j===keys.length-1;
  set(id("paper-number"),"0"+(j+1)+" / 08");fit();
 }
 function choose(k,move=false){
  if(!keys.includes(k))return;
  page=k;refresh();
  if(move){
   const bar=one(".ww-papers12__strip");bar.scrollIntoView({block:"start",behavior:"instant"});
   const n=one("[data-present] h2",book);n.tabIndex=-1;n.focus({preventScroll:true});
  }
 }
 function reset(){ink=false;choice=null;choose("profile");}
 function sample(k){ink=false;choice=null;choose(k==="header"?"agreement":k);}
 for(const n of all("[data-paper-view]"))n.onclick=()=>{choice=n.dataset.paperView;fit();};
 single.onclick=()=>{ink=!ink;refresh();};
 selector.onchange=()=>choose(selector.value);
 for(const n of all("[data-pick-page]"))n.onclick=()=>choose(n.dataset.pickPage,true);
 id("paper-prev").onclick=()=>choose(keys[keys.indexOf(page)-1],true);
 id("paper-next").onclick=()=>choose(keys[keys.indexOf(page)+1],true);
 id("print-all").onclick=()=>window.print();
 new ResizeObserver(fit).observe(book);
 reset();
 return {reset,refresh,fit,sample,choose};
}
