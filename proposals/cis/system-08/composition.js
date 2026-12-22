const spread=el("spread");
let anchor=null;
function setSheet(value){
 const proof=area=>value==="p0"?"p0":value==="mix"?recommendation[area]
  :current==="base"?ink:current==="places"?starting(area):applied(state,area);
 for(const n of all("[data-picture]",spread)){
  if(!n.firstElementChild){
   const tile=fresh(n.dataset.picture,"p0");
   tile.dataset.view="1";
   n.append(tile);
  }
  const tile=n.firstElementChild;
  tile.dataset.ink=proof(tile.dataset.plate)||"p0";
 }
 let open=0;
 for(const n of all("[data-recipe]",spread)){
  const k=proof(n.dataset.recipe);
  if(!k)open++;
  put(n,k?labels[recipes.indexOf(k)]:"待選，暫看原印");
 }
 for(const n of all("[data-sheet]",spread))mark(n,n.dataset.sheet===value);
 put(el("spread-note"),value==="p0"?"沿用 07 原色":value==="mix"?"局部用暖色，案例保留冷色"
    :open?"待選的地方暫看原印":current==="base"?"全用 "+labels[recipes.indexOf(ink)]:"目前的搭配");
 const use=current==="base";
 const button=el("use-palette");
 button.hidden=!use;button.dataset.pick=value==="mine"?ink:value;
 put(button,value==="mix"?"選建議搭配當起點":value==="p0"?"選原印當起點":"選 "+ink.toUpperCase()+" 當起點");
 put(el("spread-explain"),use?"按選用才會記入第一題。下一題可以只改一區。":"切換只供比較，收起後可繼續填答。");
}
for(const button of all("[data-compose]"))button.onclick=()=>{
 anchor=button;
 const start=current==="base";
 put($('[data-sheet="mine"]',spread),start?"全用 "+ink.toUpperCase():"我的搭配");
 setSheet(start?"mix":"mine");
 spread.showModal();spread.scrollTop=0;focus(el("fold"));
};
for(const button of all("[data-sheet]",spread))button.onclick=()=>setSheet(button.dataset.sheet);
el("fold").onclick=el("fold-end").onclick=()=>spread.close();
el("use-palette").onclick=()=>{
 if(current!=="base")return;
 const choice=el("use-palette").dataset.pick;
 render(updateChoice(draft,state,"base",choice),true);
 pickInk(starting(artboard),true);
 spread.close();
};
spread.addEventListener("close",()=>{if(!spread.open)focus(anchor);});
spread.addEventListener("click",e=>{if(e.target===spread)spread.close();});
