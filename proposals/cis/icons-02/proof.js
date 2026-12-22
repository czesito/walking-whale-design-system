// Preview state is independent from the questionnaire draft.
const el=id=>document.getElementById(id);
const $=(s,node=document)=>node.querySelector(s);
const all=(s,node=document)=>Array.from(node.querySelectorAll(s));
const set=(n,t)=>{if(n.textContent!==t)n.textContent=t;};
const ref=(node,id)=>node.setAttribute("href","#"+id);
const print=k=>k.toUpperCase()+"　"+study[k][1];
const originalView=()=>({lens:"64",crop:"circle",detail:"vector",compare:"64",night:false});
const oldPNG=$("[data-old-png]").src;
const raster=new Map();
const inkURL=k=>{
 const content=el("drawing-"+k+"-16").innerHTML;
 return "data:image/svg+xml,"+encodeURIComponent('<svg width="16" height="16" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">'+content+'</svg>');
};
function buildPixels(k){
 if(!raster.has(k))raster.set(k,(async()=>{
   const image=new Image();
   image.src=k==="k0"?oldPNG:inkURL(k);
   await image.decode();
   const canvas=document.createElement("canvas");canvas.width=16;canvas.height=16;
   const ctx=canvas.getContext("2d");
   ctx.drawImage(image,0,0,16,16);
   const rgba=ctx.getImageData(0,0,16,16).data;
   const parts=[];
   for(let i=0;i<256;i++){
     const a=rgba[i*4+3];
     if(!a)continue;
     const rect=document.createElementNS("http://www.w3.org/2000/svg","rect");
     for(const [field,value] of Object.entries({x:i%16*6.25,y:Math.floor(i/16)*6.25,width:6.25,height:6.25,fill:"currentColor","fill-opacity":(a/255).toFixed(4),"shape-rendering":"crispEdges"}))rect.setAttribute(field,value);
     parts.push(rect);
   }
   if(!parts.length)throw Error("Missing 1x rendering");
   const target=el("pixel-"+k);
   target.replaceChildren(...parts);target.dataset.ready="true";
   return canvas;
 })());
 return raster.get(k);
}
function magnify(u,k,source){
 const fallback="drawing-"+k+"-16";
 const next=source==="pixels"?"pixel-"+k:"drawing-"+k+"-"+source;
 ref(u,next);
 if(source==="pixels")buildPixels(k).catch(()=>{
    if(u.getAttribute("href")!=="#"+next)return;
    ref(u,fallback);
    el("font-warning").hidden=false;
    set(el("font-warning"),"此預覽器無法讀取像素，目前顯示 16 px 向量稿。");
 });
}
let trySerial=0;
function stopTrial(){
 trySerial++;
 el("local-trial")?.remove();set(el("tried"),"已取消分頁試看。");
}
async function tryIcon(side){
 if(side==="clear"){stopTrial();return;}
 const id=++trySerial,k=el("pick-"+side).value;
 const ink=getComputedStyle(el("compare-art")).color;
 try{
   const source=await buildPixels(k);
   if(id!==trySerial)return;
   const canvas=document.createElement("canvas");canvas.width=canvas.height=16;
   const ctx=canvas.getContext("2d");ctx.drawImage(source,0,0);
   ctx.globalCompositeOperation="source-in";ctx.fillStyle=ink;ctx.fillRect(0,0,16,16);
   const icon=document.createElement("link");
   icon.rel="icon";icon.id="local-trial";icon.type="image/png";icon.setAttribute("sizes","16x16");
   icon.href=canvas.toDataURL("image/png");el("local-trial")?.remove();document.head.append(icon);
   set(el("tried"),"已指定 "+k.toUpperCase()+" 的"+(view.night?"反白":"深藍")+"稿。若分頁列沒有更新，請以上方原寸為準。");
 }catch{set(el("tried"),"此預覽器不支援試放。請以上方原寸為準。");}
}
function theme(root){
 for(const n of all("[data-select]",root))n.setAttribute("aria-pressed",String(view[n.dataset.select]===n.dataset.val));
 for(const n of all("[data-night]",root))n.checked=view.night;
 for(const n of all("[data-ground]",root))n.classList.toggle("ww-on-dark",view.night);
 for(const n of all("[data-old-png]",root))n.hidden=view.night;
 for(const n of all("[data-old-ink]",root))n.hidden=!view.night;
}
function showPair(){
 const box=el("collection");theme(box);
 const a=el("pick-left").value,b=el("pick-right").value;
 for(const side of ["left","right"]){
   const k=side==="left"?a:b;
   magnify(el("zoom-"+side),k,view.compare);
   set(el("slot-"+side),k.toUpperCase());
   set(el("label-"+side),print(k));
   set(el("tab-"+side),k.toUpperCase()+"　16 px");
   set(el("code-"+side),print(k));
   set(el("note-"+side),study[k][3]);
   for(const n of all('[data-native="'+side+'"]',box)){
     const original=k==="k0"&&!view.night&&n.getAttribute("width")==="16";
     let png=n.previousElementSibling;
     if(!png?.hasAttribute("data-native-png"))png=null;
     if(original&&!png){
       png=new Image(16,16);png.src=oldPNG;png.alt="";png.dataset.nativePng="";n.before(png);
     }
     if(png)png.hidden=!original;
     n.toggleAttribute("hidden",original);
     ref($("use",n),n.dataset.shape+"-"+k+"-"+n.getAttribute("width"));
   }
 }
 el("compare-art").setAttribute("aria-label","左圖 "+print(a)+"，右圖 "+print(b));
 const size=view.compare==="pixels"?"每格是一個像素。用本次開啟的瀏覽器把圖稿畫進 16 × 16 格，再放大看筆畫。":("放大檢視 "+view.compare+" px 的向量稿。");
 set(el("compare-caption"),a===b?"左右選到同一款，換一側就能比較。":size+([a,b].includes("k0")?" K0 淺底分頁和像素稿使用原版 PNG。":""));
}
function arrangeTabs(){
 const main=el("tab-favourites"),more=el("tab-more"),rest=el("tab-rest");
 const picked=state.answers.tab[0];
 const favourites=new Set(["k4",priority(state),...chosen(state)].filter(k=>codes.includes(k)));
 const tiles=all("#q-tab .ww-folio__preview");
 const parked=new Map(tiles.map(n=>[n.dataset.option,n]));
 main.replaceChildren(...[...favourites].map(k=>parked.get(k)));
 const other=codes.filter(k=>!favourites.has(k));
 more.replaceChildren(...other.map(k=>parked.get(k)));
 rest.hidden=!other.length;
 rest.open=other.includes(picked)||!chosen(state).length;
 set(el("rest-title"),"其餘 "+other.length+" 款分頁稿");
}
function application(){
 const a=priority(state),b=favicon(state);
 el("final-head").hidden=!a;el("final-tab").hidden=!b;
 el("final-empty").hidden=!!(a||b);
 if(a)ref($("#head-sample use"),"round-"+a+"-64");
 const tab=el("tab-sample");
 if(b){
   ref($("use",tab),"drawing-"+b+"-16");
   ref($("#tab-close use"),"drawing-"+b+"-16");
   if(b==="k0"&&!el("tab-native-png")){
     const pic=new Image(16,16);pic.alt="";pic.id="tab-native-png";pic.src=oldPNG;tab.before(pic);
   }
   const usePNG=b==="k0"&&!view.night;
   if(el("tab-native-png"))el("tab-native-png").hidden=!usePNG;
   tab.toggleAttribute("hidden",usePNG);
 }
 const headText=a?print(a):!possible(has(state)).length?"這輪沒有保留":label("avatar",state.answers.avatar?.[0])||"尚未指定";
 const tabText=b?print(b):label("tab",state.answers.tab[0])||"尚未指定";
 set(el("your-head"),"頭像　"+headText);set(el("your-tab"),"分頁　"+tabText);
 set(el("your-pair"),a&&b?(a===b?"同一款在兩種尺寸的實際樣子。":"上方是圓形頭像，下方是分頁原寸和三倍放大。"):"只顯示已選定的圖形。");
 el("see-pair").hidden=!a||!b||a===b;
}
function preview(){
 if(mode==="collection"){showPair();return;}
 if(mode!=="flow")return;
 const area=panel(current);theme(area);
 if(names.includes(current)){
   const circle=view.lens==="round";
   for(const n of all("[data-raw]",area))n.hidden=circle;
   for(const n of all("[data-circles]",area))n.hidden=!circle;
   const n=circle?64:view.lens;
   for(const u of all("[data-lens]",area))ref(u,"drawing-"+u.dataset.lens+"-"+n);
   for(const u of all("[data-original] use",area))ref(u,"drawing-k0-"+n);
   set($("[data-size-note]",area),circle?"圓形頭像原寸，上圖 64 px，下圖 32 px。淡圈只標出裁切範圍。":"放大檢視 "+n+" px 稿。切換尺寸不會改答。");
 }
 if(current==="avatar"){
   for(const n of all("[data-crop]",area))ref($("use",n),(view.crop==="circle"?"round-":"drawing-")+n.dataset.crop+"-"+n.getAttribute("width"));
 }
 if(current==="tab"){
   for(const n of all("[data-zoom]",area))magnify($("use",n),n.dataset.zoom,view.detail==="pixels"?"pixels":16);
   set($("[data-detail-guide]",area),view.detail==="pixels"?"右側是 16 × 16 像素放大。螢幕密度不同，實際筆緣會略有差異。":"右側放大 16 px 向量稿。切到「1 倍像素」看低密度螢幕的筆緣。");
 }
 if(current==="finish")application();
}
function selected(){
 const root=el("selected-results"),keys=[...new Set([...chosen(state),priority(state),favicon(state)].filter(k=>codes.includes(k)))];
 root.replaceChildren();el("choices-overview").hidden=!keys.length;
 for(const k of keys){
   const n=document.createElement("button");
   n.type="button";n.className="ww-btn ww-btn--secondary";
   const label=[priority(state)===k?"頭像":"",favicon(state)===k?"分頁":""].filter(Boolean).join("、")||"候選";
   n.innerHTML='<svg aria-hidden="true" width="32" height="32" viewBox="0 0 100 100"><use href="#drawing-'+k+'-32"/></svg>';
   n.append(document.createTextNode(print(k)+"　"+label));
   n.setAttribute("aria-label","對照 "+print(k)+"　"+label);
   n.onclick=()=>compare(k==="k4"?"sl1":k,k.startsWith("k0")&&k!=="k0"?"k0":"k4");
   root.append(n);
 }
}
