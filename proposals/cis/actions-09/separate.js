// Run against the original standalone 08 press. Flatten only computed ink,
// visibility and type, leaving contours in their original SVG coordinates.
async () => {
 const stock=document.createElement("div");
 document.body.append(stock);
 const swatch=document.createElement("canvas").getContext("2d",{willReadFrequently:true});
 const solid=colour=>{
  if(colour==="none")return "none";
  swatch.clearRect(0,0,1,1);swatch.fillStyle=colour;swatch.fillRect(0,0,1,1);
  const [r,g,b,a]=swatch.getImageData(0,0,1,1).data;
  if(a!==255)throw Error("Unexpected transparency "+colour);
  return "#"+[r,g,b].map(x=>x.toString(16).padStart(2,"0")).join("").toUpperCase();
 };
 const images={};
 const emit=(key,svg,pad,background)=>{
  const clone=svg.cloneNode(true);
  const nodes=[svg,...svg.querySelectorAll("*")],result=[clone,...clone.querySelectorAll("*")];
  const v=svg.viewBox.baseVal;
  const bb=svg.getBBox();
  const x=Math.floor(Math.min(v.x,bb.x)-pad),y=Math.floor(Math.min(v.y,bb.y)-pad);
  const w=Math.ceil(Math.max(v.x+v.width,bb.x+bb.width)-x+pad);
  const h=Math.ceil(Math.max(v.y+v.height,bb.y+bb.height)-y+pad);
  for(const [i,node] of nodes.entries()){
   const item=result[i],css=getComputedStyle(node);
   if(css.display==="none"){item.remove();continue;}
   for(const attr of [...item.attributes]){
    if(attr.name==="class"||attr.name.startsWith("data-"))item.removeAttribute(attr.name);
   }
   if(css.opacity!=="1")item.setAttribute("opacity",css.opacity);
   if(["path","text","circle"].includes(node.localName)){
    item.setAttribute("fill",solid(css.fill));
    item.setAttribute("stroke",solid(css.stroke));
    if(css.stroke!=="none")item.setAttribute("stroke-width",parseFloat(css.strokeWidth));
    if(node.localName==="text")item.setAttribute("font-size",parseFloat(css.fontSize));
   }
  }
  const rect=document.createElementNS("http://www.w3.org/2000/svg","rect");
  const ground=solid(background);
  for(const [attr,val] of Object.entries({x,y,width:w,height:h,fill:ground}))rect.setAttribute(attr,val);
  clone.prepend(rect);
  clone.setAttribute("viewBox",[x,y,w,h].join(" "));
  clone.setAttribute("width",String(w));clone.setAttribute("height",String(h));
  if(images[key])throw Error(key);
  images[key]={title:svg.getAttribute("aria-label"),width:w,height:h,background:ground,
   xml:new XMLSerializer().serializeToString(clone)};
 };
 for(const template of document.querySelectorAll('template[id^="object-"]')){
  const plate=template.content.firstElementChild.cloneNode(true);
  const {plate:area,object:id}=plate.dataset;
  plate.dataset.ink=area==="fauna"?"p0":"p2";
  stock.replaceChildren(plate);
  await document.fonts.ready;
  const ground=getComputedStyle(plate).backgroundColor;
  const svg=plate.querySelector("svg");
  if(area==="sea")emit("P2/services/ocean",svg,15,ground);
  if(area==="fauna")emit("P0/people/"+id,svg,10,ground);
  if(area==="scene"){
   const names=["archive","music","restaurant"];
   for(const [i,item] of [...plate.querySelectorAll(".ww-lens__icons svg")].entries()){
    plate.dataset.view=String((i+1)%3);
    emit("P2/meeting/"+names[i],item,9,ground);
    plate.dataset.view=String(i);
    emit("P2/meeting/"+names[i]+"-selected",item,9,getComputedStyle(item.parentNode).backgroundColor);
   }
   emit("P2/meeting/seam",plate.querySelector("svg:last-child:not(span>svg)"),13,ground);
  }
  if(area==="work")for(const view of [0,1]){
   plate.dataset.view=String(view);
   emit("P2/projects/"+id+"-"+(view+1),svg,22,ground);
  }
 }
 stock.remove();
 return images;
}
