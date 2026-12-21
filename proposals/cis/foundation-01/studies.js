// The drawings here are type and colour proofs, never layouts for applications.
const byId = id=>document.getElementById(id);
const all = (q,inside=document)=>Array.from(inside.querySelectorAll(q));
const system=getComputedStyle(document.documentElement);
const colour=k=>k==="black"?"black":system.getPropertyValue("--ww-color-"+k).trim();
const esc=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
const rect=(x,y,w,h,k,attrs="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${colour(k)}" ${attrs}/>`;
const line=(x,y,r,b,k,wt=1,attrs="")=>`<path d="M${x} ${y}L${r} ${b}" fill="none" stroke="${colour(k)}" stroke-width="${wt}" ${attrs}/>`;
const dot=(x,y,r,k)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${colour(k)}"/>`;
const fonts={
 cormorant:["Cormorant Garamond",500,.625],
 libre:["Libre Baskerville",400,.77],
 marcellus:["Marcellus",400,.7001953125],
 source:["Source Serif 4",400,.67],
 inter:["Inter",400,.728],
 plex:["IBM Plex Mono",400,.698]
};
const defaultProof={clear:"three",palette:"line",green:"signal",display:"cormorant",stress:"word",body:"source",leading:"book",notes:"index",axis:"left"};
const lightMode={mark:"abyss",paper:"pearl",ink:"abyss",secondary:"tidal",rule:"bone"};
const reverseMode={mark:"pearl",paper:"abyss",ink:"pearl",secondary:"surface",rule:"bone"};
const printMode={mark:"black",paper:"white",ink:"black",secondary:"black",rule:"black"};
const schemes={day:lightMode,night:reverseMode,black:printMode};
const setting={logo:"day",combo:"day"};
const words="Working together";
const specimen="We came to the table with two different ideas. Together we made something neither of us had imagined.";
const lines={tight:1.45,book:1.62,open:1.80};
const gaps={half:22,three:32,one:43};
const gapLabel={half:"½ H",three:"¾ H",one:"1 H"};
const bodySize=17;
const board=document.createElement("canvas").getContext("2d");
function measure(t,f,size,it=false){
 const [family,weight]=fonts[f];
 board.font=(it?"italic ":"")+weight+" "+size+"px '"+family+"',serif";
 return board.measureText(t).width;
}
function type(t,x,y,key,sz,k,attrs="",italic=false){
 const [family,weight]=fonts[key];
 return `<text x="${x}" y="${y}" font-family="&quot;${family}&quot;" font-size="${sz}" font-weight="${weight}" font-style="${italic?"italic":"normal"}" letter-spacing="0" fill="${colour(k)}" ${attrs}>${esc(t)}</text>`;
}
function canvasSize(container){
 return Math.max(110,Math.floor(container.getBoundingClientRect().width));
}
function mount(container,w,h,label,markup){
 container.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(label)}" width="100%" height="${Math.ceil(h)}" viewBox="0 0 ${w} ${Math.ceil(h)}" focusable="false"><title>${esc(label)}</title>${markup}</svg>`;
}
function rows(text,font,size,available){
 const lines=[];
 for(const word of text.split(" ")){
  const last=lines.length-1;
  if(last<0 || measure(lines[last]+" "+word,font,size)>available)lines.push(word);
  else lines[last]+=" "+word;
 }
 return lines;
}
function paragraph(w,x,top,font,ratio,k,maxLines=999,txt=specimen){
 const parts=rows(txt,font,bodySize,w).slice(0,maxLines);
 const step=bodySize*ratio;
 const body=parts.map((str,i)=>type(str,x,top+bodySize+i*step,font,bodySize,k)).join("");
 return {body,end:top+bodySize+step*(parts.length-1)+7};
}
function mark(w,x,y,kind){
 const h=w*610.84/1524.52;
 return `<use href="#master" x="${x}" y="${y}" width="${w}" height="${h}" color="${colour(kind)}"/>`;
}
function markProof(container,choice,tone,guide){
 const w=canvasSize(container),h=191,centreX=w/2,centreY=h/2;
 const width=160,height=160*610.84/1524.52,edge=gaps[choice];
 const x=centreX-width/2,y=centreY-height/2;
 const sw=schemes[tone],ink=sw.ink,dim=sw.secondary;
 let out=rect(0,0,w,h,sw.paper);
 if(guide){
   const left=x-edge,right=x+width+edge,top=y-edge,low=y+height+edge;
   out+=rect(left,top,width+2*edge,height+2*edge,dim,'opacity=".045"');
   out+=rect(x,y,width,height,sw.paper);
   out+=`<rect x="${left}" y="${top}" width="${width+2*edge}" height="${height+2*edge}" fill="none" stroke="${colour(dim)}" stroke-width="1" opacity=".73"/>
   <rect x="${x}" y="${y}" width="${width}" height="${height}" fill="none" stroke="${colour(dim)}" stroke-width=".75" stroke-dasharray="3 4" opacity=".58"/>`;
   for(const dx of [left,right])for(const dy of [top,low]){
      out+=line(dx-4,dy,dx+4,dy,ink)+line(dx,dy-4,dx,dy+4,ink);
   }
   out+=line(centreX,top,centreX,y,dim,1);
   out+=line(centreX-4,top,centreX+4,top,dim,1.35)+line(centreX-4,y,centreX+4,y,dim,1.35);
   out+=type(edge+" px",centreX+7,(top+y)/2+4,"plex",12,dim);
   out+=type("160 px   /   "+gapLabel[choice],centreX,low+16,"plex",12,dim,'text-anchor="middle"');
 }
 out+=mark(width,x,y,sw.mark);
 mount(container,w,h,"Walking Whale. Mark width 160 px. Clear space "+edge+" px on every side.",out);
}
function swatch(container,key){
 const w=canvasSize(container),h=118;
 const two=key==="pair",base=two?"abyss":"tidal";
 const tint=key==="sand"?"sediment":key==="sea"?"surface":"pearl";
 let out=rect(0,0,w,h,"pearl");
 out+=rect(0,0,w*.62,12,"pearl")+rect(w*.62,0,w*(two?.38:.22),12,"abyss");
 if(!two)out+=rect(w*.84,0,w*.10,12,"tidal")+rect(w*.94,0,w*.06,12,"bone");
 out+=type("Field notes",10,57,"cormorant",Math.min(37,(w-24)/4.6),"abyss");
 out+=line(11,66,w-11,66,two?"abyss":"bone",1);
 if(tint!=="pearl")out+=rect(0,79,w,39,tint);
 out+=type("Fig. 01",11,103,"plex",13,tint==="pearl"?base:"abyss");
 out+=type("A shared idea",w-11,103,"inter",13,"abyss",'text-anchor="end"');
 mount(container,w,h,"Field notes · Fig. 01 · A shared idea",out);
}
function accentProof(container,key){
 const w=canvasSize(container);
 let out=type("Study notes",key==="accent"?23:0,35,"cormorant",Math.min(33,w/5.9),"abyss");
 if(key==="accent")out+=dot(8,26,5.5,"biolum")+`<circle cx="8" cy="26" r="5.5" fill="none" stroke="${colour("biolum-ink")}"/>`;
 out+=line(0,51,w,51,"bone");
 const col=key==="none"?"abyss":"biolum-ink";
 out+=`<path d="M2 74l4 4 9-11" fill="none" stroke="${colour(col)}" stroke-width="1.75"/>`;
 out+=type("Confirmed",25,78,"inter",15,col);
 mount(container,w,88,"Study notes. Confirmed.",out);
}
function headline(container,key,ceiling){
 const w=canvasSize(container),[,,cap]=fonts[key];
 const size=ceiling/cap;
 const baseline=ceiling+14;
 const meta="Ww   Gg   Rr   Qq   0123";
 let out=line(0,baseline+.5,w,baseline+.5,"bone",.65,'opacity=".7"');
 out+=type(words,0,baseline,key,size,"abyss");
 out+=type(meta,1,baseline+Math.max(42,ceiling*1.75),key,Math.min(16/cap,(w-8)/measure(meta,key,100)*100),"tidal",'xml:space="preserve"');
 mount(container,w,baseline+Math.max(42,ceiling*1.75)+14,words+". Ww Gg Rr Qq 0123.",out);
}
function headingBlock(w,x,top,key,em,ink,secondary,centred=false,capLimit=32){
 const [family,weight,ch]=fonts[key];
 const single=em==="word"&&key!=="marcellus",both=em==="line"&&key!=="marcellus";
 const texts=["We work with ","people","before we work on systems"];
 const desired=capLimit/ch;
 const widest=t=>Math.max(measure(t,key,desired),key==="marcellus"?0:measure(t,key,desired,true));
 const maximum=Math.max(measure(texts[0],key,desired)+widest(texts[1]),widest(texts[2]));
 const size=desired*Math.min(1,(w-9)/maximum);
 const cap=size*ch,leading=Math.max(size*1.10,cap*1.51);
 const base=top+cap+2,at=x+(centred?w*.5:1);
 const offset=centred?'text-anchor="middle"':'';
 let out=`<text x="${at}" y="${base}" font-family="&quot;${family}&quot;" font-weight="${weight}" font-size="${size}" fill="${colour(ink)}" letter-spacing="0" ${offset}>We work with <tspan fill="${colour(em==="tint"?secondary:ink)}" font-style="${single?"italic":"normal"}">people</tspan></text>`;
 out+=type(texts[2],at,base+leading,key,size,ink,offset,both);
 return {body:out,end:base+leading+.29*size};
}
function detail(w,x,top,kind,primary,secondary,centre=false){
 const ref=kind==="ui"?"inter":"plex",caption=kind==="mono"?"plex":"inter";
 const ax=centre?x+w*.5:x;
 const align=centre?'text-anchor="middle"':'';
 const meta="Fig. 01   /   12 May 2026";
 return type(meta,ax,top+14,ref,13,secondary,align+' font-variant-numeric="tabular-nums"')+
  type("Notes from a first meeting",ax,top+40,caption,Math.min(16,(w-3)/16.6),primary,align);
}
function fixture(target,q,k,c,cap) {
 if(!target || !target.getClientRects().length)return;
 const w=canvasSize(target);
 const tone=c.palette==="pair"?"abyss":"tidal";
 if(q==="palette"){swatch(target,k);return;}
 if(q==="green"){accentProof(target,k);return;}
 if(q==="display"){headline(target,k,cap);return;}
 if(q==="stress"){
   const h=headingBlock(w,0,12,c.display,k,"abyss",tone,false,26);
   mount(target,w,h.end+11,"We work with people before we work on systems",h.body);
   return;
 }
 if(q==="body"||q==="leading"){
   const f=q==="body"?k:c.body,ratio=q==="body"?1.62:lines[k];
   const para=paragraph(w-6,1,6,f,ratio,"abyss");
   mount(target,w,para.end+7,specimen,para.body);
   return;
 }
 if(q==="notes"){
   mount(target,w,64,"Fig. 01 / 12 May 2026. Notes from a first meeting.",detail(w,0,9,k,"abyss",tone));return;
 }
 if(q==="axis"){
   const composed=arrange(w,c,"day",false,k==="centre");
   mount(target,w,composed.height,"A sample of the proposed type hierarchy.",composed.art);return;
 }
}
function arrange(w,c,tone,full,center){
 const sw=schemes[tone],mono=c.palette==="pair"||tone==="black",night=tone==="night";
 const ink=sw.ink,secondary=mono?ink:sw.secondary;
 const inset=full?Math.min(42,Math.ceil(w*.067)):10;
 const width=w-inset*2;
 let y=full?gaps[c.clear]+14:18;
 let out="";
 if(full){
   const x=(w-160)/2;
   out+=mark(160,x,y,sw.mark);
   y+=160*610.84/1524.52+gaps[c.clear];
   out+=line(inset,y,w-inset,y,mono?ink:sw.rule,1);
   y+=35;
 }
 const ax=center?w*.5:inset;
 const align=center?'text-anchor="middle"':'';
 const green=c.green==="accent"&&!mono;
 let meta="No. 01     /     In conversation";
 const key=c.notes==="ui"?"inter":"plex";
 const msize=Math.min(13,(width-17)/17);
 if(green){
   const gx=center?ax-measure("No. 01 / In conversation",key,msize)*.5-12:ax+4;
   out+=dot(gx,y+1,4,"biolum");
 }
 out+=type(meta,ax+(!center&&green?17:0),y+5,key,msize,secondary,align);
 y+=29;
 const heading=headingBlock(width,inset,y,c.display,c.stress,ink,secondary,center,full?34:26);
 out+=heading.body;
 y=heading.end+22;
 if(!mono){out+=rect(center?ax-19:ax,y,38,3,sw.rule);y+=22;}
 const para=paragraph(width-3,inset,y,c.body,lines[c.leading],ink);
 out+=para.body;y=para.end+23;
 const tint=mono?sw.paper:c.palette==="sand"?(night?"abyss-raised":"sediment"):c.palette==="sea"?(night?"tidal":"surface"):sw.paper;
 const bordered=tint!==sw.paper;
 if(bordered)out+=rect(0,y,w,73,tint);
 else out+=line(inset,y,w-inset,y,mono?ink:sw.rule,1);
 out+=detail(width,inset,y+10,c.notes,ink,bordered?ink:secondary,center);
 const height=y+76;
 return {art:rect(0,0,w,height,sw.paper)+out,height};
}
function combined(c) {
 const node=byId("combined"),w=canvasSize(node);
 const a=arrange(w,c,setting.combo,true,c.axis==="centre");
 mount(node,w,a.height,"Walking Whale. We work with people before we work on systems. "+specimen,a.art);
}
function chart(id,keys){
 const parent=byId(id);
 const w=canvasSize(parent),h=keys.length*40;
 const rows=keys.map(([key,label],i)=>{
   let y=i*40;
   return rect(0,y+4,Math.min(w*.22,84),31,key,`stroke="${colour("bone")}" stroke-width=".6"`)+
    type(label,Math.min(w*.22,84)+10,y+25,"inter",13,"abyss")+
    type(colour(key).toUpperCase(),w-1,y+25,"plex",13,"tidal",'text-anchor="end"');
 });
 mount(parent,w,h,keys.map(([k,label])=>label+" "+colour(k)).join(". "),rows.join(""));
}
