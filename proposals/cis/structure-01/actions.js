const el=id=>document.getElementById(id);
const all=(s,r=document)=>Array.from(r.querySelectorAll(s));
const asInt=v=>parseInt(v,10);
const num=n=>String(n).padStart(2,"0");
const announce=(id,v)=>{if(el(id).textContent!==v)el(id).textContent=v;};
const view={arrange:"text",subject:"book",pass:"all",nominal:"24",ink:"dark"};
const chapterNodes=chapters.map(([id])=>el(id));
let current=-1,frame=0;
function updatePosition(){
  frame=0;
  const threshold=Math.max(innerHeight*.31,el("rail").querySelector(".ww-topbar__inner").offsetHeight+4);
  let i=chapterNodes.length-1;
  while(i>0&&chapterNodes[i].getBoundingClientRect().top>=threshold)i--;
  if(scrollY+innerHeight>document.documentElement.scrollHeight-4)i=chapters.length-1;
  if(current===i)return;
  current=i;
  all(".ww-layers i").forEach((node,j)=>node.className=j<i?"is-done":j===i?"is-current":"");
  all("#menu a").forEach((a,j)=>j===i?a.setAttribute("aria-current","location"):a.removeAttribute("aria-current"));
  announce("current",chapters[i][1]);announce("position",num(i+1)+" / "+num(chapters.length));
  announce("next",i===chapters.length-1?"開頭":"下一章");
}
function menu(open){
  el("menu").hidden=!open;
  el("toggle-menu").setAttribute("aria-expanded",String(open));
}
function go(n){
  menu(false);
  n.focus({preventScroll:true});
  const y=n.getBoundingClientRect().top+scrollY-el("rail").offsetHeight;
  window.scrollTo({top:Math.max(0,y),behavior:"instant"});
  updatePosition();
}
el("toggle-menu").onclick=()=>menu(el("menu").hidden);
el("next").onclick=()=>go(chapterNodes[(current+1)%chapters.length]);
all('a[href^="#"]').forEach(a=>a.addEventListener("click",e=>{
  const node=el(a.hash.slice(1));if(!node)return;
  e.preventDefault();go(node);
}));
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&!el("menu").hidden){menu(false);el("toggle-menu").focus();}
});
document.addEventListener("click",e=>{if(!el("rail").contains(e.target))menu(false);});
window.addEventListener("scroll",()=>{if(!frame)frame=requestAnimationFrame(updatePosition);},{passive:true});
el("grid").onclick=()=>{
  const on=el("guide").dataset.wwGrid!=="on";
  el("guide").dataset.wwGrid=on?"on":"off";
  el("grid").setAttribute("aria-pressed",String(on));
};
const advice={
 text:"主文優先。寬版左 7 欄，中版左 5 欄。最寬的常用外框為 1084 px，其中主文約 623 px，接近英文 52 ch 的上限。",
 plate:"主圖優先。寬版把右側 7 欄留給圖，中版 5 欄。左側只放短標與必要的說明。",
 pair:"等量比較。兩邊各半，保留單一欄距。適合比較兩項同等重要的資料，無須把其中一個縮成圖註。"
};
function plot(){
  const row=el("test-columns"), viewport=el("viewport"), style=getComputedStyle(row);
  const n=asInt(style.getPropertyValue("--_cols")),g=parseFloat(style.columnGap),w=row.getBoundingClientRect().width;
  const a=row.firstElementChild.getBoundingClientRect().width,b=row.lastElementChild.getBoundingClientRect().width;
  if(!w||!n)return;
  const unit=(w+g)/n,stack=n===4;
  const paper=Math.round(w);
  const over=viewport.scrollWidth>viewport.clientWidth+1;
  if(over)viewport.setAttribute("tabindex","0");else viewport.removeAttribute("tabindex");
  const cols=Array.from({length:n},(_,i)=>`<rect class="ww-waterline__surface" x="${i*unit}" y="0" width="${unit-g}" height="20"/>`).join("");
  const plan=`<svg viewBox="0 0 ${w} 46" width="100%" height="46" preserveAspectRatio="none">${cols}
  <rect class="ww-waterline__abyss" width="${a}" y="26" height="${stack?7:14}"/>
  <rect class="ww-waterline__tidal" width="${b}" x="${stack?0:w-b}" y="${stack?37:26}" height="${stack?7:14}"/></svg>`;
  el("plan").innerHTML=plan;
  const label=stack?"圖文上下排列":`左 ${Math.round(a)} ／ 右 ${Math.round(b)} px`;
  announce("dimensions",`${paper} px　·　${n} 欄　·　欄距 ${g} px　·　${label}`+(over?"。下方原寸圖文可左右滑動。":""));
  announce("layout-advice",stack?"這個寬度先讀文字，再看全寬圖版。切成中版或寬版，就能比較三種分欄。":advice[view.arrange]);
}
function annotations(){
  const wrapper=el("illustrations");
  const width=Math.floor(wrapper.querySelector('[data-art]:not([hidden]) .ww-illustration__drawing').getBoundingClientRect().width);
  const outline=view.pass==="outline";
  el("leader-control").hidden=outline;
  all("[data-leaders]").forEach(n=>n.toggleAttribute("hidden",outline||!el("leaders").checked));
  announce("annotation-note",outline?"輪廓省略了接點細節。切到「加結構」或「加明暗」可以對照引線位置。":
    !el("leaders").checked?"已隱藏標註。先看物件本身是否清楚，再打開引線。":
    width<640?`目前圖寬 ${width} px，改用編號與下方清單。圖寬達 640 px 才展開引線。每張最多五處。`:
    `目前圖寬 ${width} px。用一個圓點、一段斜線和水平托線。小於 640 px 時改用編號與圖下清單。`);
}
function select(key,value){
  view[key]=value;
  for(const button of all('[data-set="'+key+'"]'))button.setAttribute("aria-pressed",String(button.dataset.value===value));
  if(key==="arrange"){
    const row=el("test-columns");
    for(const mode of ["plate","pair"])row.classList.toggle("ww-columns--"+mode,value===mode);
    plot();
  }
  if(key==="subject"){
    all("[data-art]").forEach(n=>n.hidden=n.dataset.art!==value);
    announce("icon-note",subjects[value].note);annotations();
  }
  if(key==="nominal"){
    all("[data-study]").forEach(n=>n.hidden=n.dataset.study!==value);
    all("[data-cell]").forEach(n=>n.dataset.active=String(n.dataset.cell===value));
    announce("icon-metrics",`${value} px 畫板，線寬 ${sizes[value].line} px，每邊至少留 ${sizes[value].inset} px。`);
  }
  if(key==="pass"){
    el("illustrations").dataset.detail=value;
    annotations();
    announce("line-note",{
      outline:"只看外輪廓和主要面。書的中縫、碗的口沿和晶片的方形封裝，要先各自站得住。",
      structure:"補回結構。書頁邊、器身稜線與電路接腳交代構造。這一層適合中等尺寸和一般文件。",
      all:"排線跟著紙張、釉面和金屬的轉折走。亮面保留紙色，轉暗才加密。拿掉排線時，還能看出接縫和受力的位置。"
    }[value]);
  }
  if(key==="ink"){
    el("illustrations").dataset.ink=value;
    all(".ww-illustration__field",el("illustrations")).forEach(n=>n.classList.toggle("ww-on-dark",value==="dark"));
  }
}
all("[data-set]").forEach(n=>n.onclick=()=>{
  const top=n.getBoundingClientRect().top;
  select(n.dataset.set,n.dataset.value);
  const movement=n.getBoundingClientRect().top-top;
  if(Math.abs(movement)>1)window.scrollBy({top:movement,behavior:"instant"});
});
el("size").onchange=()=>{
  el("viewport").dataset.size=el("size").value;el("viewport").scrollLeft=0;plot();
};
el("leaders").onchange=annotations;
el("measure").onclick=()=>{
  const on=el("measure-demo").dataset.measure!=="on";
  el("measure-demo").dataset.measure=on?"on":"off";
  el("measure").setAttribute("aria-pressed",String(on));
};
el("guides").onchange=()=>el("construction").dataset.hide=String(!el("guides").checked);
el("mono").onchange=()=>el("records").dataset.mono=String(el("mono").checked);
all("[data-review]").forEach(btn=>btn.onclick=()=>{
  const article=btn.closest("article"),datum=subjects[btn.dataset.review],checked=article.dataset.done!=="true";
  article.dataset.done=String(checked);
  article.querySelector("[data-task]").textContent=checked?datum.action:datum.prompt;
  article.querySelector("[data-flag]").textContent=checked?"✓":"○";
  article.querySelector("[data-verdict]").textContent=checked?"Reviewed":"To review";
  btn.textContent=checked?"Undo review":"Mark as reviewed";
});
el("copy").onclick=async()=>{
  try {
    await navigator.clipboard.writeText(handout);announce("copy-state","已複製規格。");
  }catch{
    el("fallback").hidden=false;
    const area=el("plain");area.value=handout;area.focus();area.select();area.setSelectionRange(0,area.value.length);
    announce("copy-state","已全選規格，請使用裝置的複製功能。");
  }
};
all("[data-live]").forEach(n=>n.hidden=false);
Object.entries(view).forEach(([key,value])=>select(key,value));
updatePosition();
function measure(){
  const rows=all("#measure-demo h1,#measure-demo .ww-prose > *");
  for(let i=1;i<rows.length;i++){
    const actual=rectGap(rows[i-1],rows[i]);
    if(rows[i].dataset.gap!==actual)rows[i].dataset.gap=actual;
  }
}
function rectGap(a,b){
  return String(Math.round((b.getBoundingClientRect().top-a.getBoundingClientRect().bottom)*10)/10);
}
const fit=()=>{plot();annotations();measure();updatePosition();};
window.addEventListener("resize",fit);
if("ResizeObserver" in window){
  const observer=new ResizeObserver(()=>{plot();annotations();});
  observer.observe(el("test-frame"));
  observer.observe(el("illustrations"));
  const gapObserver=new ResizeObserver(measure);
  gapObserver.observe(el("measure-demo"));
}
if(document.fonts)document.fonts.ready.then(()=>{
  if(Array.from(document.fonts).some(f=>f.status==="error")){
    el("warning").hidden=false;
    announce("warning","預覽器目前無法顯示部分英文字型。請用瀏覽器開啟單檔 HTML。");
  }
  fit();
});
