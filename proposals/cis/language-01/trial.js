// Self-contained review exercise. No action here touches the questionnaire.
const trialDefault=()=>({finder:false,query:"",filter:false,tiles:false,selected:"camera",done:new Set(["pear"]),last:""});
let trial=trialDefault();
const terms={camera:"camera rangefinder photo 相機 鏡頭",pen:"pen fountain ink 鋼筆 筆 墨",pear:"pear fruit 梨 果"};
const matches=()=>info.ids.filter(id=>(!trial.filter||!trial.done.has(id))&&
  (!trial.finder||terms[id].includes(trial.query.toLowerCase().trim())));
function paintTrial(keepRows=false){
  const visible=matches();
  if(!visible.includes(trial.selected))trial.selected=visible[0]||"";
  const selected=trial.selected,done=trial.done.has(selected);
  const active={find:trial.finder,filter:trial.filter,switch:trial.tiles};
  write(el("fraction"),trial.done.size+" / 3 reviewed");
  el("finder").hidden=!trial.finder;
  if(el("query").value!==trial.query)el("query").value=trial.query;
  for(const n of all("[data-act]")){
    const id=n.dataset.act,caption=$("[data-english]",n);
    caption.hidden=!view.labels;
    n.classList.toggle("ww-btn--icon",!view.labels);
    if(id==="check")n.disabled=!selected;
    n.setAttribute("aria-pressed",String(id==="check"?done:active[id]));
    const label=id==="check"&&done?"Undo":id==="switch"?(trial.tiles?"List":"Grid"):id==="filter"?(trial.filter?"Show all":"Filter"):info.descriptions[id];
    n.setAttribute("aria-label",id==="check"&&done?"Undo confirmation":label);
    write(caption,label);
  }
  const container=el("rows");
  if(!keepRows||!container.children.length){
    container.className=trial.tiles?"ww-folio__swatches":"ww-stack ww-stack--xs";
    const nodes=visible.map(id=>{
      const b=document.createElement("button");
      b.type="button";b.dataset.record=id;b.className="ww-btn ww-btn--secondary ww-btn--sm";
      const title=info.classes[id];
      b.setAttribute("aria-label",title+(trial.done.has(id)?", reviewed":", to review"));
      const wrapper=document.createElement("span");
      wrapper.className=trial.tiles?"ww-stack ww-stack--xs":"ww-plates__control";
      const t=document.createElementNS("http://www.w3.org/2000/svg","svg");
      t.setAttribute("viewBox","0 0 24 24");
      for(const [k,v] of Object.entries({width:24,height:24,"aria-hidden":"true",fill:"none",stroke:"currentColor","stroke-linejoin":"round","stroke-width":1.5}))t.setAttribute(k,v);
      const use=document.createElementNS(t.namespaceURI,"use");
      use.setAttribute("href","#mark-"+id+"-24-b");
      t.append(use);
      if(!trial.tiles)wrapper.append(t);
      else wrapper.classList.add("ww-plates__specimen");
      if(trial.tiles){
        const cell=document.createElement("span");cell.append(t);wrapper.append(cell);
      }
      const label=document.createElement("span");
      label.textContent=title+(trial.done.has(id)?" ✓":"");wrapper.append(label);
      b.append(wrapper);
      b.onclick=()=>{trial.selected=id;trial.last="";paintTrial(true);};
      return b;
    });
    container.replaceChildren(...nodes);
  }
  for(const b of all("[data-record]",container))b.setAttribute("aria-pressed",String(b.dataset.record===selected));
  write(el("selection"),selected?info.names[selected]+(done?" · Reviewed":" · To review"):"No matching records");
  const flags=[trial.finder?"Search open":"",trial.filter?"To review only":"",trial.tiles?"Grid view":"List view"].filter(Boolean);
  const response=selected?flags.join(" · "):"Clear the search or show all records.";
  write(el("outcome"),[trial.last,response].filter(Boolean).join(" "));
}
for(const n of all("[data-act]"))n.onclick=()=>{
  const key=n.dataset.act;
  trial.last="";
  if(key==="find")trial.finder=!trial.finder;
  if(key==="filter")trial.filter=!trial.filter;
  if(key==="switch")trial.tiles=!trial.tiles;
  if(key==="check"){
    const id=trial.selected;
    if(!id)return;
    if(trial.done.has(id)){trial.done.delete(id);trial.last=info.classes[id]+" returned to review.";}
    else{trial.done.add(id);trial.last=info.classes[id]+" confirmed.";}
  }
  paintTrial();
  if(key==="find"&&trial.finder)el("query").focus();
  if(n.disabled)$("[data-act=filter]").focus({preventScroll:true});
};
el("query").oninput=()=>{trial.query=el("query").value;trial.last="";paintTrial();};
el("query").onkeydown=e=>{
  if(e.key==="Escape"){e.preventDefault();trial.finder=false;trial.query="";paintTrial();$("[data-act=find]").focus();}
};
el("restore-demo").onclick=()=>{trial=trialDefault();paintTrial();};
