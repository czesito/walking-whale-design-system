function type(g,font,size,space=0){
 g.font=`400 ${size}px "${font}", ${font==="Marcellus"?"serif":font==="IBM Plex Mono"?"monospace":"sans-serif"}`;
 g.letterSpacing=(space*size)+"px";
}
function letterform({g,w,h,route,brief}){
 const pad=limit(w*.066,22,116);
 const width=w-pad*2;
 const underwater=route==="AD";
 const span=clamp((width-448)/448);
 const natural=mix(42,64,span);
 const headline=brief?["What we noticed"]:["We work with people","before we work on systems"];
 let lines=headline;
 let size=natural;
 type(g,"Marcellus",size,-.01);
 const fits=rows=>rows.every(s=>g.measureText(s).width<=width);
 if(!fits(lines)&&!brief){
  lines=["We work with people","before we work","on systems"];
  if(!fits(lines)&&!brief){
   const whole=width/g.measureText(lines[0]).width;
   if(whole>=.784)size*=whole;
   else lines=["We work with","people before we","work on systems"];
  }
 }
 const bodySize=limit(w/23,15,17),bodyLead=bodySize*1.62;
 const body=[];
 const full=h>430&&!brief;
 if(full){
  type(g,"Libre Baskerville",bodySize);
  const measure=min(width,631);
  const copy="Custom AI and software systems for ambitious teams who think in years, not quarters.";
  const preferred=[
   ["Custom AI and software systems for ambitious teams","who think in years, not quarters."],
   ["Custom AI and software systems","for ambitious teams who think","in years, not quarters."],
   ["Custom AI and software","systems for ambitious teams","who think in years, not quarters."],
   ["Custom AI and software","systems for ambitious teams","who think in years,","not quarters."]
  ];
  const setting=preferred.find(lines=>lines.join(" ")===copy&&lines.every(line=>g.measureText(line).width<=measure));
  if(setting)body.push(...setting);
  else for(const word of copy.split(" ")){
   if(!body.length||g.measureText(body.at(-1)+" "+word).width>measure)body.push(word);
   else body[body.length-1]+=" "+word;
  }
 }
 const gap=full?max(20,h*.035):0;
 const byHeight=(h*(underwater?.50:.514)-body.length*bodyLead-gap)/(1.10*lines.length+.63);
 type(g,"Marcellus",size,-.01);
 const shrink=min(1,...lines.map(s=>width/g.measureText(s).width),max(22,byHeight)/size);
 size*=shrink;
 type(g,"Marcellus",size,-.01);
 const lead=size*1.10;
 const kicker=limit(13*size/natural,10,13);
 let length=max(...lines.map(s=>g.measureText(s).width));
 type(g,"Libre Baskerville",bodySize);
 length=max(length,...body.map(s=>g.measureText(s).width));
 const meta=underwater?h*.431:max(27,h*.105);
 const baseline=meta+size*1.36;
 const top=baseline+lead*(lines.length-1)+size*.21+gap;
 const low=top+body.length*bodyLead;
 const right=(pad+length+12)/w;
 const floor=(low+max(19,h*.046))/h;
 return {pad,lines,size,lead,kicker,meta,baseline,right,floor,low,width,bodySize,bodyLead,body,top};
}
function rule(g,x,y,dx,dy,colour,size=1){
 g.beginPath();g.moveTo(x,y);g.lineTo(x+dx,y+dy);
 g.lineWidth=size;g.strokeStyle=colour;g.stroke();
}
function arrow(g,x,y,span,dir,colour){
 const s=span/(dir==="both"?2:1);
 g.save();g.translate(x,y);
 if(dir==="down")g.rotate(PI*.5);
 rule(g,-s,0,2*s,0,colour,1.33);
 for(const sign of (dir==="both"?[-1,1]:[1])){
  for(const v of [-1,1])rule(g,s*sign,0,-5*sign,5*v,colour,1.33);
 }
 g.restore();
}
function cue(scene,peak,opacity){
 const {g,w,h,layout,route,hint,touch,time,used,narrow}=scene;
 const {pad}=layout;
 const pulse=1-cos(.358*time);
 const tap=touch?"Swipe up":"Scroll";
 const down=tap+(route==="A"?" to read":" to dive");
 const ink=S.ink;
 const demo=hint==="type";
 const straight=hint==="pull";
 const size=limit(w*.017,15,21);
 const y=h*limit(h<460?.147:.11,.09,.168);
 g.save();g.globalAlpha=opacity;
 if(demo){
  type(g,"Marcellus",limit(w*.053,24,53),-.01);
  const words="Move the water";
  g.fillStyle=ink;
  g.fillText(words,pad,y+14);
  type(g,"Inter",limit(size,14,17));
  g.fillStyle=S.blue;
  const line=touch?"Drag the wave.":"Drag the crest.";
  g.fillText(line+" "+down.toLowerCase().replace(/^./,q=>q.toUpperCase())+".",pad,y+47);
 }else{
  type(g,"Inter",limit(size,14,17));
  g.fillStyle=ink;
  const py=max(30,y-3);
  const left=peak.x<.32?w-pad-31-g.measureText(down).width:pad;
  arrow(g,left+8,py-4+pulse*2,9,"down",S.blue);
  g.fillText(down,left+27,py+1);
 }
 if(!demo){
  // A lead line and a small horizontal handle point to the live crest.
  const px=limit(w*peak.x,55,w-55),py=max(h*peak.y,38);

  const side=px>w*.54?-1:1;
  const sx=limit(px+side*(straight?48:28),58,w-58);
  const ey=max(28,py-(straight?36:28));
  const lineY=py+3;
  const alpha=used?0:1;
  g.globalAlpha=opacity*alpha;
  if(straight){
   rule(g,px,lineY,sx-px,ey-lineY,ink,1);
   rule(g,sx,ey,side*49,0,ink,1);
   const tx=sx+side*24;
   type(g,"IBM Plex Mono",12,.06);
   g.textAlign="center";g.fillStyle=ink;g.fillText("DRAG",tx,ey-9);
  }else{
   const handle=px+sin(time*1.07)*(used?0:5);
   arrow(g,handle,ey+5,49+5*pulse,"both",ink);
   type(g,"Inter",14);g.fillStyle=ink;g.textAlign="center";g.fillText("Drag",handle,ey-7);
   rule(g,px,ey+15,0,lineY-ey-15,S.blue,1);
  }
  g.beginPath();g.arc(px,lineY,4.6,0,TAU);g.fillStyle=S.ink;g.fill();g.lineWidth=1.7;g.strokeStyle=S.paper;g.stroke();
 }
 g.restore();
}
function print(scene,peak){
 const {g,layout,w,h,end,progress,read,unveil}=scene;
 const guidance=1-ramp(.024,.185,progress);
 if(guidance>.004)cue(scene,peak,guidance);
 if(unveil<.008)return;
 const {pad,lines,size,lead,kicker,meta,baseline,bodySize,bodyLead,body,top}=layout;
 const foreground=end?S.paper:S.ink,second=end?S.light:S.blue;
 g.save();g.globalAlpha=unveil;
 g.translate(0,14*(1-unveil));
 type(g,"IBM Plex Mono",kicker,.06);
 g.fillStyle=end?S.paper:second;const n=scene.brief?"No. 02":"No. 01";
 g.fillText(n,pad,meta);
 const dx=pad+g.measureText(n).width+14;
 type(g,"IBM Plex Mono",kicker,.14);g.fillText(scene.brief?"/ FIELD NOTES":body.length?"/ WHAT WE DO":"/ CUSTOM SOFTWARE",dx,meta);
 type(g,"Marcellus",size,-.01);
 for(let i=0;i<lines.length;i++){
  const words=lines[i].split(/(people)/);let x=pad;
  for(const word of words){
   g.fillStyle=word==="people"?second:foreground;
   g.fillText(word,x,baseline+i*lead);x+=g.measureText(word).width;
  }
 }
 type(g,"Libre Baskerville",bodySize);
 g.fillStyle=foreground;
 for(let j=0;j<body.length;j++)g.fillText(body[j],pad,top+bodySize+j*bodyLead);
 g.restore();
}
