const instruments=el("instruments"),large=el("large"),press=el("press"),amount=el("amount");
const preferences={};
let skipTap=false;
let artboard="fauna",object="whale",ink="p3",view=0,dragging=null;
const hint={sea:"sea",fauna:"whale",scene:"scene",work:"floor"};
const selected=id=>state.answers[id]?.find(k=>recipes.includes(k));
const usingMix=()=>state.answers.base?.includes("mix");
const starting=zone=>usingMix()?recommendation[zone]:selected("base");
function fresh(key,color){
 const tile=el("object-"+key).content.firstElementChild.cloneNode(true);
 tile.dataset.ink=color;
 return tile;
}
function resetViewer(){
 for(const key of Object.keys(preferences))delete preferences[key];
 view=0;artboard="fauna";ink="p3";object="whale";dragging=null;
 setCut(0);
}
function labelled(text,cls=""){
 const span=document.createElement("span");
 if(cls)span.className=cls;
 span.textContent=text;
 return span;
}
function control(value,label,call){
 const b=document.createElement("button");b.type="button";b.dataset.select=value;
 b.className="ww-fw__nav";b.textContent=label;b.onclick=()=>call(value);
 return b;
}
function mark(n,yes){n.setAttribute("aria-pressed",String(yes));}
function layoutSet(host,id){
 const first=selected("base");
 const panels=samples.subjects.map(([zone,title])=>{
  const appliedInk=id==="places"?starting(zone):applied(state,zone);
  const version=appliedInk||"p0";
  const fig=document.createElement("figure");
  fig.dataset.check=zone;
  const desc=document.createElement("figcaption");
  desc.append(labelled(title),labelled(appliedInk?labels[recipes.indexOf(version)]:"待選，暫看原印"));
  const group=document.createElement("div");
  group.className="ww-lens__group";
  const items=zone==="fauna"?["ray","shell","fish","jelly","whale"]:zone==="work"?["floor","lineage"]:[zone];
  for(const key of items){
   const tile=fresh(key,version);
   if(zone==="work")tile.dataset.view="1";
   if(key==="scene")tile.dataset.view="0";
   group.append(tile);
  }
  fig.append(desc,group);
  if(id==="whole"&&state.visible.includes(zone)){
   const jump=control(zone,"改選"+title,()=>go("flow",zone));
   fig.append(jump);
  }
  return fig;
 });
 host.replaceChildren(...panels);
 const text=document.createElement("p");
 text.className="ww-fw__aside";
 text.textContent=id==="places"?(usingMix()?"目前採用建議的四區搭配。":first?"目前四區都先用 "+labels[recipes.indexOf(first)]+"。":"還沒有選起點。先用原印對照。"):"使用原圖試色。文字和狀態色維持不變。";
 host.prepend(text);
}
const curtain=el("after-ink").animate?.([
 {clipPath:"inset(0 0 0 0%)"},{clipPath:"inset(0 0 0 100%)"}
],{duration:1000,fill:"both"});
curtain?.pause();
const clamped=v=>Math.round(Math.min(100,Math.max(0,v)));
function setCut(v){
 const pct=ink==="p0"?0:clamped(v);
 amount.value=pct;
 amount.setAttribute("aria-valuetext","左側原印 "+pct+"%，右側試色 "+(100-pct)+"%");
 if(curtain)curtain.currentTime=pct*10;
 else el("after-ink").hidden=pct>=50;
 el("divide").toggleAttribute("hidden",!pct||pct===100);
 for(const l of all("line",el("divide"))){l.setAttribute("x1",pct+"%");l.setAttribute("x2",pct+"%");}
 $("circle",el("divide")).setAttribute("cx",pct+"%");
 put(el("half"),pct?"看整張":"對半看");
}
amount.oninput=()=>setCut(amount.value);
el("half").onclick=()=>setCut(+amount.value?0:50);
const cutAt=e=>{
 const rect=press.getBoundingClientRect();
 setCut(100*(e.clientX-rect.x)/rect.width);
};
press.addEventListener("pointerdown",e=>{
 if(e.button||!e.isPrimary||ink==="p0"||zoom>1)return;
 skipTap=false;
 dragging={x:e.clientX,y:e.clientY,id:e.pointerId,locked:false};
});
press.addEventListener("pointermove",e=>{
 if(!dragging||dragging.id!==e.pointerId)return;
 const dx=e.clientX-dragging.x,dy=e.clientY-dragging.y;
 if(!dragging.locked){
  if(Math.hypot(dx,dy)<6)return;
  if(Math.abs(dy)>Math.abs(dx)){dragging=null;return;}
  dragging.locked=skipTap=true;
  press.setPointerCapture(e.pointerId);
 }
 cutAt(e);
});
for(const k of ["pointerup","pointercancel","lostpointercapture"])press.addEventListener(k,e=>{
 if(k==="lostpointercapture"&&e.target!==press)return;
 if(!dragging||e.pointerId!==dragging.id)return;
 if(k==="pointerup"&&dragging.locked)cutAt(e);
 dragging=null;
});
press.addEventListener("click",e=>{
 if(skipTap||artboard!=="scene"||zoom>1)return;
 const items=all("#after-ink .ww-lens__icons>span");
 const hit=items.findIndex(n=>{const r=n.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<r.right&&e.clientY>=r.top&&e.clientY<r.bottom;});
 if(hit>=0){view=hit;action();}
});
function action(){
 for(const target of [el("before-ink"),el("after-ink")])target.firstElementChild.dataset.view=String(view);
 const scene=artboard==="scene";
 for(const [i,b] of all("button",el("actions")).entries())mark(b,i===view);
 if(artboard==="work"){
  const p=samples.works.find(x=>x.key===object);
  put(el("outcome"),p.results[view]+" · Illustrative data");
 }
 el("outcome").hidden=scene;
}
function drawing(){
 const record=samples.works.find(x=>x.key===object);
 const artist=samples.animals.find(x=>x[0]===object);
 put(el("object-name"),artist?.[2]||record?.title||(artboard==="sea"?"Ocean section":"First meeting"));
 press.dataset.subject=artboard;
 el("before-ink").replaceChildren(fresh(object,"p0"));
 el("after-ink").replaceChildren(fresh(object,ink));
 const buttons=artboard==="scene"?["檔案館","音樂教室","餐廳"]:record?.choices||[];
 el("options").hidden=buttons.length===0;
 el("actions").replaceChildren(...buttons.map((s,i)=>control(i,s,k=>{view=k;action();})));
 for(const b of all("button",el("objects")))mark(b,b.dataset.select===object);
 action();
 if(zoom>1)resizeView(zoom);
}
function switchSection(area,name=hint[area]){
 artboard=area;object=name;view=0;
 for(const b of all("[data-subject]"))mark(b,b.dataset.subject===area);
 const keys=area==="fauna"?samples.animals:area==="work"&&current!=="meaning"?samples.works.map(x=>[x.key,x.label]):[];
 el("objects").hidden=!keys.length;
 const buttons=keys.map(([k,title])=>{
  const button=control(k,title,c=>{object=c;view=0;drawing();});
  if(area==="fauna"){
   const tile=fresh(k,ink);
   tile.setAttribute("aria-hidden","true");
   button.prepend(tile);
  }
  return button;
 });
 el("objects").dataset.kind=area;
 el("objects").replaceChildren(...buttons);
 drawing();
 if(current==="base"&&usingMix())pickInk(recommendation[area],false);
}
function pickInk(value,remember=true){
 ink=value;
 if(remember)preferences[current]=value;
 el("after-ink").firstElementChild.dataset.ink=ink;
 for(const n of all(".ww-pigment",el("objects")))n.dataset.ink=ink;
 for(const n of all("[data-try]"))mark(n,n.dataset.try===ink);
 put(el("ink-id"),ink.toUpperCase());
 const selectedInk=selected(current);
 const canApply=byId[current].rows.some(a=>a[0]===ink);
 el("apply").hidden=!canApply;
 const label=labels[recipes.indexOf(ink)];
 put(el("peek"),current==="base"&&usingMix()?"已選建議搭配":selectedInk?"已選 "+labels[recipes.indexOf(selectedInk)]:canApply?"試看不會代答":"請在選項裡寫下直覺");
 put(el("apply"),selectedInk===ink?"已選 "+label:"選 "+label);
 el("slidebar").hidden=ink==="p0";
 press.dataset.plateInk=ink;
 setCut(+amount.value===100?0:amount.value);
}
function displayProof(){
 const q=byId[current];
 if(mode!=="flow")return;
 if(q.board)layoutSet($("[data-board]",panel(current)),current);
 instruments.hidden=!q.sample;
 if(!q.sample)return;
 const base=starting(current==="base"?"fauna":current);
 const experiment=q.sample==="all",detail=q.sample==="detail";
 const first=detail?applied(state,"work"):preferences[current]||selected(current)||base;
 ink=first||recommendation[current]||"p3";
 el("subjects").hidden=!experiment;
 $("[data-stand]",panel(current)).append(instruments);
 switchSection(experiment?"fauna":detail?"work":q.sample);
 setCut(0);pickInk(ink,false);
}
for(const b of all("[data-try]"))b.onclick=()=>pickInk(b.dataset.try);
for(const b of all("#subjects [data-subject]"))b.onclick=()=>switchSection(b.dataset.subject);
el("apply").onclick=()=>{
 if(!state.options[current].includes(ink))return;
 render(updateChoice(draft,state,current,ink,true),true);
 pickInk(ink);
 if(large.open)large.close();
};
let zoom=1,pan=null;
// Touch panning stays native. A mouse or pen can also drag a magnified plate.
const canvasView=el("viewport");
press.addEventListener("pointerdown",e=>{
 if(zoom<=1||e.pointerType==="touch"||e.button||!e.isPrimary)return;
 pan={id:e.pointerId,x:e.clientX+canvasView.scrollLeft,y:e.clientY+canvasView.scrollTop};
 press.setPointerCapture(e.pointerId);
 e.preventDefault();
});
press.addEventListener("pointermove",e=>{
 if(!pan||e.pointerId!==pan.id)return;
 canvasView.scrollLeft=pan.x-e.clientX;
 canvasView.scrollTop=pan.y-e.clientY;
});
for(const type of ["pointercancel","lostpointercapture","pointerup"])
 press.addEventListener(type,e=>{if(e.pointerId===pan?.id)pan=null;});
function resizeView(level){
 zoom=level;pan=null;
 const viewport=el("viewport");
 viewport.dataset.size=level;
 for(const b of all("button[data-scale]"))mark(b,+b.dataset.scale===level);
 put(el("pan-note"),level===1?"放大後可移動圖面":"拖圖移動，拉下方滑桿比色");
 viewport.scrollLeft=Math.max(0,(viewport.scrollWidth-viewport.clientWidth)*.5);
 viewport.scrollTop=Math.max(0,(viewport.scrollHeight-viewport.clientHeight)*.5);
}
for(const b of all("button[data-scale]"))b.onclick=()=>resizeView(+b.dataset.scale);
el("big").onclick=()=>{
 if(large.open){large.close();return;}
 el("light-table").append(instruments);
 el("big").lastChild.textContent=" 收起";
 el("scale-options").hidden=false;
 large.showModal();large.scrollTop=0;
 resizeView(1);focus(el("big"));
};
large.addEventListener("close",()=>{
 if(large.open)return;
 resizeView(1);
 el("scale-options").hidden=true;
 const host=$("[data-stand]",panel(current));
 if(host)host.append(instruments);
 el("big").lastChild.textContent=" 放大";
 focus(el("big"));
});
large.addEventListener("click",e=>{if(e.target===large)large.close();});
header.hidden=false;
render(state);
displayProof();
document.fonts.ready.then(()=>{document.body.dataset.ready="true";});
