// The first view carries an unmodified master and a category. Meaning
// and work follow on one scrollable sheet underneath the live surface.
const reading=[
 {label:"Our approach",title:claim},
 {label:"What we build",lines:[
  ["The face you show","Websites, online booking, and AI agents on LINE and WhatsApp."],
  ["The systems you run on","Membership, payroll, and review workflows."],
  ["The data layer underneath","Text recognition, transcription, and retrieval on your own GPUs."]
 ]},
 {label:"Partners and projects",lines:[
  ["Otter Swim Club","Membership and course booking for swimmers."],
  ["TISDC 2026","Screening competition entries for AI-generated or harmful content."],
  ["EE Source","An electronic parts catalog with inventory and inquiry management."]
 ]}
];
const fieldName=descriptor;
function type(g,font,size,space=0){
 g.font=`400 ${size}px "${font}", ${font==="Marcellus"||font==="Libre Baskerville"?"serif":font==="IBM Plex Mono"?"monospace":"sans-serif"}`;
 g.letterSpacing=(space*size)+"px";
}
function fit(g,word,font,size,width,space=0){
 type(g,font,size,space);
 const n=min(1,width/g.measureText(word).width)*size;
 type(g,font,n,space);return n;
}
function wrap(g,words,measure){
 const out=[];
 for(const s of words.split(" ")){
  const last=out.at(-1);
  if(!out.length||g.measureText(last+" "+s).width>measure)out.push(s);
  else out[out.length-1]+=" "+s;
 }
 if(out.length>1&&!out.at(-1).includes(" ")){
  const line=out[out.length-2].split(" ");
  const after=line.at(-1)+" "+out.at(-1);
  if(line.length>=3&&g.measureText(after).width<=measure){
   out[out.length-2]=line.slice(0,-1).join(" ");out[out.length-1]=after;
  }
 }
 return out;
}
function typeset({g,w,h,cover}){
 const wide=w>=740&&w/h>1.07;
 const pad=limit(w*.064,22,118);
 const wm=limit(w*.165,160,220);
 const logoH=wm*(585.32/1740.36);
 const clearance=Math.ceil(wm*.107);
 const logoY=max(clearance,min(h*.085,78));
 const column=w-pad*2;
 const small=h<340;
 const narrowBar=small&&w>=582;
 const display=cover==="display"&&!small;
 const size0=display?limit(.051*w,34,64):limit(w*.026,19,34);
 const desc=display?["Bespoke AI systems","and software"]:[fieldName];
 const txBase=narrowBar?pad+wm+clearance+12:pad;
 const size=fit(g,desc[0],"Marcellus",size0,narrowBar?column-wm-clearance-151:column,display?-.01:0);
 const base=narrowBar?logoY+logoH*.5+size*.38:logoY+logoH+clearance+size*1.04+(display?9:8);
 const end=max(logoY+logoH+clearance,base+size*(desc.length-1)*1.10+size*.21);
 const extent=max(wm+2*clearance,g.measureText(desc[0]).width+txBase+42);
 const block=min(.766,(end+49)/h);
 const safety=max(.042,Math.min(.34,74/h));
 const shelter=u=>mix(block,max(safety,min(.53,(logoY+111)/h)*ramp(.71,.974,u)),ramp(extent/w-.017,extent/w+.223,u));
 return {pad,txBase,wm,logoH,logoY,desc,size,base,display,end,column,wide,shelter,
    right:wide?.941:.99};
}
function guide(g,x,y,dx,dy,ink){
 g.beginPath();g.moveTo(x,y);g.lineTo(x+dx,y+dy);
 g.lineWidth=1.12;g.strokeStyle=ink;g.stroke();
}
function drawCover(s,peak){
 const {g,w,h,progress:p,touch,layout:b,time,used,held}=s;
 const {pad,wm,logoY,logoH,display,base,size,desc,txBase}=b;
 const y=-h*.48*ramp(0,.48,p);
 const alpha=1-ramp(.082,.322,p);
 if(alpha<=0)return null;
 g.save();g.translate(0,y);g.globalAlpha=alpha;
 if(logo.naturalWidth)g.drawImage(logo,pad,logoY,wm,logoH);
 type(g,"Marcellus",size,display?-.01:0);
 g.fillStyle=S.ink;
 for(const [i,line] of desc.entries())g.fillText(line,txBase,base+i*size*1.1);
 const prompt=w<426?(touch?"Swipe up":"Scroll"):(touch?"Swipe up to dive":"Scroll to dive");
 type(g,"Inter",w<420?13:14);
 const tx=w-pad-g.measureText(prompt).width;
 const ty=logoY+min(logoH*.46,22);
 if(tx>pad+wm+Math.ceil(wm*.11)){
  g.fillStyle=S.blue;g.fillText(prompt,tx,ty);
  const ax=w-pad-6,ay=ty+11+1.8*(1-cos(time*.63));
  guide(g,ax,ay,0,19,S.blue);
  for(const side of [-1,1])guide(g,ax,ay+19,side*4.4,-4.6,S.blue);
 }
 g.restore();
 // One H2 leader. The dot and the line share the same hit area.
 const mx=limit(peak.x*w,9,w-9),my=max(46,h*peak.y+1);
 const side=mx>w*.53?-1:1;
 const deltaY=min(35,max(9,my-b.end-22));
 const turn=mx+side*37,ty2=my-(mx>b.pad+b.column*.67?35:deltaY);
 const tail=turn+side*66;
 const tx2=turn+side*33;
 const mark=touch?"DRAG":"MOVE";
 g.save();g.globalAlpha=alpha*(held?.19:used?.63:1);
 g.strokeStyle=S.ink;g.lineWidth=1.15;
 g.beginPath();g.moveTo(mx,my);g.lineTo(turn,ty2);g.lineTo(tail,ty2);g.stroke();
 g.beginPath();g.arc(mx,my,4.4,0,TAU);g.fillStyle=S.ink;g.fill();g.strokeStyle=S.paper;g.lineWidth=1.5;g.stroke();
 type(g,"IBM Plex Mono",12,.11);g.fillStyle=S.ink;g.textAlign="center";g.fillText(mark,tx2,ty2-8);
 g.restore();
 return {x:mx,y:my,u:turn,v:ty2,to:tail};
}
function pages(scene){
 const {g,w,h,layout:b,pale,progress:p}=scene;
 const {pad,column,wide}=b;
 const foreground=pale?S.ink:S.paper,accent=pale?S.blue:S.light;
 const range=clamp((column-448)/448);
 const start=h*scene.textTop;
 const parallel=w>=572&&h<425;
 const scale=parallel?limit(h/375,.84,1):limit(h/456,.75,1);
 const body=limit(w/23,15,17)*scale;
 const unit=limit(w/28,12,13)*scale;
 const header=mix(42,64,range)*scale;
 const rows=[];
 const insert=(word,x,y,font,sz,ink,tracking=0)=>rows.push({word,x,y,font,sz,ink,tracking});
 for(let i=0;i<reading.length;i++){
  const page=reading[i];
  const pos=clamp((p-.04)/.88)+clamp((p-1.045)/.91)+clamp((p-2.045)/.91)-1;
  const delta=i-pos;
  if(Math.abs(delta)>1.22)continue;
  const top=start+delta*(h-start+27);
  const index="No. 0"+(i+1);
  insert(index,pad,top,"IBM Plex Mono",unit,pale?accent:foreground,.06);
  insert("/ "+page.label.toUpperCase(),pad+unit*5.28,top,"IBM Plex Mono",unit,pale?accent:foreground,.14);
  if(!i){
   const measure=parallel?column*.445:column;
   let lines=["We work with people","before we work on systems"];
   type(g,"Marcellus",header,-.01);
   if(g.measureText(lines[1]).width>measure)lines=["We work with people","before we work","on systems"];
   if(g.measureText(lines[0]).width>measure*1.23)lines=["We work with","people before we","work on systems"];
   type(g,"Libre Baskerville",body);
   const wrapped=wrap(g,passage(scene),min(596,column*(parallel?.509:1)));
   const textH=parallel?6:(wrapped.length*body*1.62)+14*scale;
   const maxHeight=(.935*h-start-textH)/(1.1*lines.length+.42);
   type(g,"Marcellus",header,-.01);
   const widest=lines.reduce((a,b)=>g.measureText(a).width>g.measureText(b).width?a:b);
   const head=fit(g,widest,"Marcellus",min(header,max(20*scale,maxHeight)),measure,-.01);
   let y=top+head*1.36;
   for(const line of lines){
    let x=pad;
    for(const word of line.split(/(people)/)){
     if(word)insert(word,x,y,"Marcellus",head,word==="people"?accent:foreground,-.01);
     x+=g.measureText(word).width;
    }
    y+=head*1.10;
   }
   y+=max(9,22-head*.22)*scale;
   if(parallel)y=top+min(head*1.36,(h-top-body*1.62*(wrapped.length-1))*.53);
   for(const line of wrapped){insert(line,pad+(parallel?column*.491:0),y,"Libre Baskerville",body,foreground);y+=body*1.62;}
  }else{
   const head=limit(34*range+26*(1-range),21,34)*scale;
   const left=pad;
   const across=w>852||parallel;
   const x2=across?pad+column*.431:pad;
   const bodyWidth=across?min(498,column*.53):column;
   const rowSize=body;
   const data=page.lines.map(([title,description])=>{
    type(g,"Libre Baskerville",rowSize);
    return [title,wrap(g,description,bodyWidth)];
   });
   const avail=h*.925-start;
   const step=avail/3;
   const maxLines=max(...data.map(r=>r[1].length));
   const factor=across?1:min(1,step/(maxLines*rowSize*1.49+head+31));
   for(const [j,[title,lines]] of data.entries()){
    const y=top+step*j+(across?min(step*.66,head*1.74):min(step*.42,head*1.74)*factor);
    const sz=fit(g,title,"Marcellus",head*factor,across?column*.409:column);
    insert(title,left,y,"Marcellus",sz,foreground);
    const dy=across?y-(lines.length-1)*rowSize*.52:y+rowSize*1.59*factor;
    for(const [n,line] of lines.entries())insert(line,x2,dy+n*rowSize*1.52*factor,"Libre Baskerville",rowSize*factor,foreground);
   }
  }
 }
 return {rows,start};
}
function imprint(s,contact){
 const {g,h,progress:p}=s;
 const handle=drawCover(s,contact.peak);
 if(p<.44)return handle;
 const fade=ramp(.445,.886,p);
 const {rows,start}=pages(s);
 g.save();
 for(const row of rows){
  const {word,x,y,font,sz,ink,tracking}=row;
  const opacity=ramp(start-44,start-5,y-sz*.26)*ramp(h+5,h-21,y);
  if(!opacity)continue;
  type(g,font,sz,tracking);
  g.fillStyle=ink;g.globalAlpha=opacity*fade;
  g.fillText(word,x,y);
 }
 g.restore();
 return handle;
}
