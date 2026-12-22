// Preview state is independent from the questionnaire draft.
const el=id=>document.getElementById(id);
const $=(s,node=document)=>node.querySelector(s);
const all=(s,node=document)=>Array.from(node.querySelectorAll(s));
const set=(n,t)=>{if(n.textContent!==t)n.textContent=t;};
const ref=(node,id)=>node.setAttribute("href","#"+id);
const originalView=()=>({lens:"large",crop:"circle",compare:"vector",layer:"both",night:false,start:"k0b",axis0:"0",axis1:"0",axis2:"0",axis3:"0"});
const raster=new Map();
// The local SVG has a tree of shared anatomy. Resolve its internal fragments
// into a detached copy before 1x rasterization. No other artwork is used.
function drawing(k){
 const root=el("drawing-"+k);
 function expand(g){
   const n=g.cloneNode(true);n.removeAttribute("id");
   for(const u of all("use",n)){
     const target=el(u.getAttribute("href").slice(1));
     u.replaceWith(expand(target));
   }
   return n;
 }
 return expand(root);
}
const inkURL=k=>"data:image/svg+xml,"+encodeURIComponent('<svg width="16" height="16" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">'+new XMLSerializer().serializeToString(drawing(k))+'</svg>');
function buildPixels(k){
 if(!raster.has(k))raster.set(k,(async()=>{
   const image=new Image();
   image.src=inkURL(k);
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
 const next=(source==="pixels"?"pixel-":source==="round"?"round-":"drawing-")+k;
 ref(u,next);
 if(source==="pixels")buildPixels(k).catch(()=>{
    if(u.getAttribute("href")!=="#"+next)return;
    ref(u,"drawing-"+k);
    el("font-warning").hidden=false;
    set(el("font-warning"),"無法模擬像素，放大區改為顯示原稿。");
    if(u.id==="final-pixel")set(el("your-pair"),"無法讀取像素，兩邊均顯示原稿。上方仍有原寸。");
    else set(el("compare-caption"),"無法讀取像素，目前顯示原稿。");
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
}
function showPair(){
 const box=el("collection");theme(box);
 const a=el("pick-left").value,b=el("pick-right").value;
 const overlay=view.compare==="overlay";
 el("overlay-keys").hidden=!overlay;
 el("divider").setAttribute("opacity",overlay?"0":"1");
 el("compare-art").setAttribute("viewBox",overlay?"0 0 320 232":"0 0 480 240");
 for(const side of ["left","right"]){
   const k=side==="left"?a:b;
   const target=el("zoom-"+side),group=target.parentNode;
   group.setAttribute("transform",overlay?"translate(52 8) scale(2.16)":(side==="left"?"translate(20 20)":"translate(260 20)")+" scale(2)");
   const alpha=overlay?(view.layer==="both"?(side==="left"?".26":"1"):view.layer===side?"1":"0"):"1";
   group.setAttribute("opacity",alpha);
   magnify(target,k,view.compare);
   set(el("slot-"+side),k.toUpperCase());
   set(el("label-"+side),print(k));
   set(el("tab-"+side),k.toUpperCase()+"　16 px");
   set(el("code-"+side),brief(k));
   set(el("note-"+side),isMix(k)?"依序從頭骨、步姿、尾圈與骨節各選一種。":study[k][3]);
   for(const n of all('[data-native="'+side+'"]',box))ref($("use",n),n.dataset.shape+"-"+k);
 }
 el("compare-art").setAttribute("aria-label","左圖 "+print(a)+"，右圖 "+print(b));
 const hint={overlay:"兩款放在同一個位置。重疊時左款用淡色，右款用實色。切換「只看左款」和「只看右款」能看清位移。",pixels:"每格是一個像素。用目前的瀏覽器模擬 16 × 16 點陣。",round:"淡圈標出頭像的圓形裁切範圍，圖形大小和位置固定。",vector:"放大原稿看頭骨、斷筆與留白。下方另有 64、32 和 16 px 原寸。"};
 set(el("compare-caption"),a===b?"左右選到同一款，換一側就能比較。":hint[view.compare]);
}
function application(){
 const k=priority(state);
 el("chosen-mark").hidden=!k;el("see-pair").hidden=!k;
 set(el("your-head"),k?print(k):"尚未指定首選");
 if(!k){set(el("your-pair"),"可以先回上一題選一款，或留下一則通用的備註。");return;}
 ref($("#head-sample use"),"round-"+k);
 for(const id of ["small-sample","tab-sample"])ref($("#"+id+" use"),"drawing-"+k);
 ref(el("final-form"),"drawing-"+k);
 magnify(el("final-pixel"),k,"pixels");
 set(el("your-pair"),"上方是 64 px 頭像、16 px 分頁和 32 px 方形。下方左邊是原稿，右邊是 16 × 16 像素放大。不同螢幕的筆緣會略有差異。");
 set(el("see-pair"),k==="k0b"?"與 B04 對照":"與 K0B 對照");
}
function preview(){
 if(mode==="collection"){showPair();return;}
 if(mode!=="flow")return;
 const area=panel(current);theme(area);
 if(names.includes(current)){
   for(const n of all("[data-size]",area))n.hidden=n.dataset.size!==view.lens;
   const text={large:"原稿放大。點圖可複選，切換檢視不會改答。",round:"上方 64 px，下方 32 px。淡圈只標示裁切範圍。",tab:"每格中間是 16 px 原寸。「對照」可看像素放大。"};
   set($("[data-size-note]",area),text[view.lens]);
 }
 if(current==="choice"){
   for(const n of all("[data-crop]",area))ref($("use",n),(view.crop==="circle"?"round-":"drawing-")+n.dataset.crop);
   if(menu.prior.includes(priority(state)))el("past").open=true;
 }
 if(current==="mix")previewMix();
 if(current==="role")previewRole();
 if(current==="finish")application();
}
function selected(){
 const root=el("selected-results"),list=unique([priority(state),...chosen(state)].filter(Boolean));
 root.replaceChildren();el("choices-overview").hidden=!list.length;
 for(const k of list){
   const flag=priority(state)===k?"首選":state.options.choice.includes(k)?"候選":"腳印參考";
   root.append(comparisonButton(k,flag));
 }
}
