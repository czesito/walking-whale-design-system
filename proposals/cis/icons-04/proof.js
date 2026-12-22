// Preview state is independent from the questionnaire draft.
const el=id=>document.getElementById(id);
const $=(s,node=document)=>node.querySelector(s);
const all=(s,node=document)=>Array.from(node.querySelectorAll(s));
const set=(n,t)=>{if(n.textContent!==t)n.textContent=t;};
const ref=(node,id)=>node.setAttribute("href","#"+id);
const originalView=()=>({poseView:"full",detailView:"full",compare:"vector",layer:"both",night:false});
const base="k0b-d13",alternate="b13-d10";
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
 const next=(source==="pixels"?"pixel-":source==="round"?"round-":"raw-")+k;
 ref(u,next);
 if(source==="pixels")buildPixels(k).catch(()=>{
    if(u.getAttribute("href")!=="#"+next)return;
    ref(u,"drawing-"+k);
    el("font-warning").hidden=false;
    set(el("font-warning"),"無法模擬像素，放大區改為顯示原稿。");
    set(el("compare-caption"),"無法讀取像素，目前顯示原稿。");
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
   set(el("tried"),"已指定 "+short(k)+" 的"+(view.night?"反白":"深藍")+"稿。若分頁列沒有更新，請以上方原寸為準。");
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
 const hold=state.held.includes(current);
 el("add-pair").hidden=entry!=="flow";
 el("memo-pair").disabled=hold||a===b;
 set(el("memo-pair"),"把代號加到「"+byId[current].name+"」備註");
 set(el("pair-message"),hold?"請先回填答確認或刪除舊備註。":"");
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
   set(el("code-"+side),short(k));
   const [pose,detail]=k.split("-");
   set(el("note-"+side),recipe(k)+"。"+(a.split("-")[0]===b.split("-")[0]?counts[detail][4]:stances[pose][2]));
   for(const n of all('[data-native="'+side+'"]',box))ref($("use",n),n.dataset.shape+"-"+k);
 }
 el("compare-art").setAttribute("aria-label","左圖 "+print(a)+"，右圖 "+print(b));
 const hint={overlay:"兩款放在同一個位置。重疊時左款用淡色，右款用實色。切換「只看左款」和「只看右款」能看清位移。",pixels:"每格是一個像素。用目前的瀏覽器模擬 16 × 16 點陣。",round:"淡圈標出頭像的圓形裁切範圍，圖形使用與合樣相同的比例及位置。",vector:"放大原稿看頭骨、步伐和尾圈。原寸區另有 64、32 和 16 px。"};
 set(el("compare-caption"),a===b?"左右選到同一款，換一側就能比較。":hint[view.compare]);
}
const samplePose=()=>poseOf(state)||"k0b";
const chosenProof=()=>proofOf(state)||samplePose()+"-"+(detailOf(state)||"d13");
const compareWith=(key,other=base)=>other===key?(key===base?alternate:base):other;
function inspect(k,id){
 const pose=id==="pose",key=pose?k+"-d13":samplePose()+"-"+k;
 const baseline=pose?({b14:"b13",b15:"b02",k0b:"b13"}[k]||"k0b")+"-d13":samplePose()+(k==="d13"?"-d08":"-d13");
 compare(key,baseline,"vector");
}
function galleryView(id,area){
 const pose=id==="pose",lens=view[id+"View"],tab=lens==="native",p=samplePose();
 for(const n of all("[data-plate]",area))n.hidden=tab;
 for(const n of all("[data-actual]",area))n.hidden=!tab;
 for(const u of all("[data-figure]",area)){
   const k=u.dataset.figure,key=pose?k+"-d13":p+"-"+k;
   ref(u,(lens==="cut"?id:"raw")+"-"+key);
   ref($("use",u.closest("[data-option]").querySelector("[data-actual]")),"round-"+key);
 }
 const guide=tab?"圓形頭像為 64 px 原寸。淡圈只標出裁切範圍。":lens==="cut"?
   (pose?"背脊和肋骨暫時淡化，便於看腳步與尾尖。":"頭、腳和尾圈暫時淡化，便於看骨節。"):
   "全形按同一位置與比例排印。";
 set($("[data-guide]",area),guide);
 if(!pose)set(el("base-label"),poseOf(state)?"沿用 "+stanceName(p)+" 的姿勢。":"暫用 K0B 示範，還沒指定姿勢。");
 const k=pose?poseOf(state):detailOf(state);
 const heading=k?(pose?stanceName(k):countName(k)):(pose?"K0B 與 B13":"D13 與 D08");
 const firstChoice=pick(state,id);
 const message={
   pose:"K0B 保留原步，B13 略微低頭。想原樣定稿，可以選「完整保留 K0B」直接看合樣。",
   detail:"D13 沿用 K0B 的骨架。D08 只取 B07 的疏密，保持所選姿勢。"
 };
 const copy=firstChoice==="intact"?"完整保留姿勢與骨節，下一頁直接看 K0B 原稿。":
   k?(pose?stances[k][2]:counts[k][4]):firstChoice==="other"?"接著可以留下希望再試的地方。":message[id];
 set(el("read-"+id),heading);set(el("tip-"+id),copy);
 set(el("inspect-"+id),k?"放大比較":"並排看");
}
function proofView(){
 const k=proofOf(state);
 el("signature").hidden=!k;el("need-key").hidden=!!k;
 set(el("proof-name"),k?short(k):"還沒指定組合");
 set(el("proof-ref"),aliases[k]||"");
 if(!k)return;
 const [p,d]=k.split("-");
 for(const u of all("[data-signed]"))ref(u,"drawing-"+k);
 for(const n of all("[data-proof-size]"))ref($("use",n),n.dataset.proofSize+"-"+k);
 set(el("proof-description"),stances[p][0]+"，"+countName(d)+"。左圖正色，右圖反白。");
 el("twins").setAttribute("aria-label",print(k)+"，左圖正色，右圖反白。");
 set(el("proof-compare"),k===base?"與微俯疊看":"與 K0B 疊看");
}
function preview(){
 if(mode==="collection"){showPair();return;}
 if(mode!=="flow")return;
 const area=panel(current);theme(area);
 if(current==="pose"||current==="detail")galleryView(current,area);
 if(current==="proof")proofView();
 if(current==="focus"){
   const k=chosenProof();
   set(el("focus-label"),(proofOf(state)?"目前合樣　":"參考　")+short(k));
   set(el("focus-note"),proofOf(state)?recipe(k):"還沒有指定完整組合。這張只供對照。");
   ref(el("focus-fig"),"drawing-"+k);
 }
}
function selected(){
 const k=proofOf(state),root=el("selected-results");
 el("choices-overview").hidden=!k;root.replaceChildren();
 if(!k)return;
 const b=document.createElement("button");b.type="button";
 b.className="ww-btn ww-btn--secondary";
 b.innerHTML='<svg width="48" height="48" aria-hidden="true" viewBox="0 0 100 100"><use href="#drawing-'+k+'"/></svg>';
 b.append(document.createTextNode(print(k)));
 b.onclick=()=>compare(k,compareWith(k),"vector");
 root.append(b);
}
