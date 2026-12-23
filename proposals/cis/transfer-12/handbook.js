function makeGuide(){
 const query=id("manual-term"),group=id("manual-group"),status=id("manual-state"),rail=one(".ww-manual12__rail");
 const detail=id("manual-detail"),screen=id("manual-preview"),earlier=id("previous");
 const rows=new Map(guidebook.map((d,i)=>[d.name,{...d,number:String(i+1).padStart(2,"0")}]));
 const buttons=all("[data-part]",rail);
 let part="button",shown="",signature="";
 function renderWith(d){
  const key=[part,root.dataset.snippet,root.dataset.migration].join("/");
  if(shown===key)return;
  shown=key;
  set(id("manual-title"),d.title);set(id("manual-rule"),d.rule);set(id("manual-avoid"),d.avoid);
  set(id("manual-sector"),d.number+"   /   "+d.task);
  set(id("manual-badge"),{Use:"Adopted rule",Base:"Base example",Move:"Migration",Study:"Under review"}[d.status]);
  set(id("manual-change"),d.change);set(id("manual-dr"),d.dr+" · decisions/"+d.doc);
  set(id("manual-path"),d.path);
  set(id("manual-code"),d.snippet);
  const t=document.createElement("template");
  // Only local, versioned fragments from the manifest enter the preview.
  t.innerHTML=d.snippet;
  for(const img of all("img",t.content)){
   const logos=all("img",id("brand-library"));img.src=logos[Number(img.getAttribute("src").includes("mark/walking-whale-navigation"))].src;
  }
  for(const n of all("*",t.content)){
   for(const a of ["id","name","href","for","aria-labelledby","aria-describedby","aria-controls","autofocus","tabindex"])n.removeAttribute(a);
  }
  screen.replaceChildren(t.content);
  id("before-card").hidden=!d.old;id("manual-new").hidden=!!d.old;
  id("before-card").open=!!d.old&&root.dataset.migration==="m2";
  if(d.old){
   earlier.src=d.old;earlier.alt=d.title+" · earlier English example";
   set(id("before-label"),"Earlier specimen　 /　 "+String(d.oldIndex+1).padStart(2,"0"));
  }else earlier.removeAttribute("src");
  id("code-fold").open=root.dataset.snippet==="s1";
  set(id("related"),rows.get(d.related).title+" →");
  resetCopy(detail);
 }
 function draw(){
  const byName=root.dataset.lookup==="g2";
  const terms=query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const ordered=buttons.slice().sort((a,b)=>{
   const l=rows.get(a.dataset.part),r=rows.get(b.dataset.part);
   return byName?l.title.localeCompare(r.title,"en"):Number(l.number)-Number(r.number);
  });
  if(signature!==String(byName)){rail.append(...ordered);signature=String(byName);}
  let available=[];
  for(const b of ordered){
   const d=rows.get(b.dataset.part);
   const words=[d.zh,d.verb,d.name,d.title,d.rule,d.task,d.dr,d.change,d.avoid,d.status,d.path].join(" ").toLowerCase();
   b.hidden=!((!group.value||group.value===d.task)&&(!status.value||status.value===d.status)&&terms.every(t=>words.includes(t)));
   if(!b.hidden)available.push(d.name);
  }
  if(!available.includes(part)&&available.length)part=available[0];
  for(const b of buttons){
   if(b.dataset.part===part)b.setAttribute("aria-current","true");
   else b.removeAttribute("aria-current");
  }
  id("manual-miss").hidden=!!available.length;
  detail.hidden=rail.hidden=!available.length;
  set(id("found-parts"),available.length+" of "+rows.size+"　 /　 "+(byName?"Name":"Task"));
  id("show-parts").hidden=!status.value&&!group.value&&!terms.length;
  id("erase-manual-term").hidden=!query.value;
  if(available.length)renderWith(rows.get(part));
 }
 function jump(k){
  part=k;draw();
  const n=id("manual-title");n.focus({preventScroll:true});
  const title=detail.getBoundingClientRect();
  if(title.top<130||title.top>innerHeight*.48)detail.scrollIntoView({block:"start",behavior:"instant"});
 }
 function clear(){query.value=group.value=status.value="";}
 const reset=()=>{part="button";shown="";clear();rail.scrollTop=0;draw();};
 for(const b of buttons)b.onclick=()=>jump(b.dataset.part);
 query.oninput=group.onchange=status.onchange=()=>{rail.scrollTop=0;draw();};
 id("show-parts").onclick=id("manual-all").onclick=()=>{clear();draw();query.focus();};
 id("part-top").onclick=()=>{one('[aria-current="true"]',rail)?.focus();};
 id("related").onclick=()=>{const k=rows.get(part).related;clear();jump(k);};
 function sample(task){
  clear();shown="";
  part=task==="recipe"?"table":task==="migration"?"button":task==="snippet"?"button":"layout";
  rail.scrollTop=0;draw();
 }
 return {draw,reset,sample};
}
