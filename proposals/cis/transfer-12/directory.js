function library(){
 const byId=new Map(records.map(r=>[r.id,r]));
 const term=id("query-12"),entries=all("[data-entry]"),draw=id("short-draw");
 const tags=id("tags-toggle"),panel=id("tag-list"),bookmark=id("resume-top");
 const record=id("send-record"),card=id("card-canvas"),message=id("short-message");
 const find=k=>one('[data-entry="'+k+'"]');
 const folded=()=>root.dataset.find==="f2";
 let topic="all",resume=null,preview="case",entry="tables",crop="wide",origin="index",ticket=0,expanded=false;
 const refresh=()=>{
  const words=term.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let left=0;
  for(const n of entries){
   const d=byId.get(n.dataset.entry);
   const search=[d.title,d.company,d.field,d.kind,d.scopeText,d.line,d.body,...d.tags].join(" ").toLowerCase();
   n.hidden=!(topic==="all"||d.tags.includes(topic))||!words.every(w=>search.includes(w));
   n.toggleAttribute("data-front",!n.hidden&&left===0);
   n.toggleAttribute("data-lean",!d.art&&!one("svg.ww-print",n));
   if(!n.hidden)left++;
   const prev=one("[data-old]",n);
   prev?.remove();
   if(resume?.key===d.id&&root.dataset.trail==="r1"){
    const b=document.createElement("button");b.type="button";b.className="ww-quiet";b.dataset.old="";
    b.textContent="Continue · "+resume.value+"%";
    b.onclick=()=>read(d.id,true);one(".ww-index12__caption",n).append(b);
   }
  }
  bookmark.hidden=root.dataset.trail!=="r2"||!resume;
  if(resume)one("button",bookmark).textContent="Continue · "+byId.get(resume.key).title+" · "+resume.value+"%";
  tags.hidden=!folded();
  tags.setAttribute("aria-expanded",String(expanded));
  panel.hidden=folded()&&!expanded;
  set(one("span",tags),topic==="all"?"Tags":"Tags (1)");
  id("index-empty").hidden=left>0;
  id("reading-list").hidden=left===0;
  id("show-all").hidden=!(words.length||topic!=="all");
  id("erase-query-12").hidden=!term.value;
  set(id("result-count"),left+" of "+entries.length+(topic!=="all"?" · "+topic:"")+" · "+(left===1?"entry":"entries"));
  for(const b of all("[data-subject]"))pressed(b,b.dataset.subject===topic);
 };
 function clear(){term.value="";topic="all";expanded=false;refresh();}
 function watch(){
  const key=currentView();
  if(!["case","essay"].includes(key)||root.hasAttribute("data-peek"))return;
  const pct=parseInt(id("percent").textContent,10);
  if(pct>=99){if(resume?.key===key)resume=null;}
  else if(pct>=3)resume={key,value:pct,top:lastOffset(key)};
 }
 const mutation=new MutationObserver(watch);
 mutation.observe(id("percent"),{childList:true,characterData:true,subtree:true});
 function brief(k){
  entry=k;
  const d=byId.get(k);
  set(one("h1",id("short-note")),d.title);
  set(id("short-label"),d.number+"　 /　 "+d.kind);set(id("short-name"),d.company);
  set(id("short-question"),d.line);set(id("short-ask"),d.ask);set(id("short-body"),d.body);set(id("short-fact"),d.scopeText||"");
  id("short-fact").hidden=!d.scopeText;
  const svg=one("svg.ww-print",find(k));
  draw.closest("figure").hidden=!svg;
  draw.replaceChildren();id("short-options").replaceChildren();
  if(!svg)return;
  draw.append(svg.cloneNode(true));set(id("short-key"),d.heading+" · Example");
  for(const [i,word] of d.options.entries()){
   const b=document.createElement("button");b.type="button";b.textContent=word;
   id("short-options").append(b);
   b.onclick=()=>{
    draw.dataset.view=i;
    for(const btn of all("button",id("short-options")))pressed(btn,btn===b);
    set(id("operation"),d.results[i]);
   };
  }
  one("button",id("short-options")).click();
 }
 function read(k,again=false){
  if(["case","essay"].includes(k)){
   const y=again&&resume?.key===k?resume.top:0;
   request(k,{restore:y,section:again?resume?.section?.id:null,trigger:one("a",find(k))});
  }else{
   request(k,{trigger:one("a",find(k))});
  }
 }
 function refer(k){
  const page=currentView();
  origin=page==="pass"?origin:page==="short-note"?entry:page;
  preview=k;
  request("pass",{article:k});
 }
 function scale(svg){
  const replica=svg.cloneNode(true),src=[svg,...svg.querySelectorAll("*")],dest=[replica,...replica.querySelectorAll("*")];
  for(const [i,el] of src.entries()){
   const out=dest[i];
   if(el.matches('[data-detail="1"]')){out.remove();continue;}
   if(el.hasAttribute("fill")||el.hasAttribute("stroke")||el.nodeName==="text"){
    let computed=getComputedStyle(el);
    for(const key of ["fill","stroke"])if(el.getAttribute(key)==="currentColor")out.setAttribute(key,computed.color);
    if(el.nodeName==="text")out.setAttribute("font-family","monospace");
   }
  }
  const vb=svg.viewBox.baseVal;
  replica.setAttribute("width","1600");replica.setAttribute("height",String(Math.round(1600*vb.height/vb.width)));
  const img=new Image();
  img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(replica));
  return img;
 }
 async function paint(){
  const serial=++ticket,wide=crop==="wide",d=byId.get(preview),mode=root.dataset.jacket;
  const svg=one("svg.ww-print",find(preview))||one("#image-bank svg"),logo=one("#image-bank img");
  id("save-image").disabled=true;card.dataset.ready="pending";id("image-status").textContent="";
  const proof=one(".ww-jacket12__proof");proof.hidden=true;proof.removeAttribute("src");card.hidden=false;
  try{
   const img=scale(svg);
   await Promise.all([img.decode(),logo.decode(),document.fonts.ready,document.fonts.load('400 64px Marcellus'),document.fonts.load('400 26px "Libre Baskerville"'),document.fonts.load('400 21px "IBM Plex Mono"')]);
   if(ticket!==serial)return;
   const W=wide?1200:1080,H=wide?630:1080;
   card.width=W;card.height=H;
   const ctx=card.getContext("2d"),css=getComputedStyle(root),col=name=>css.getPropertyValue(name).trim();
   const ink=col("--navy"),sea=col("--sea"),paper=col("--chalk"),bone=col("--hair");
   const words=(s,x,y,size,font,color=ink)=>{ctx.fillStyle=color;ctx.font='400 '+size+'px "'+font+'"';ctx.fillText(s,x,y);};
   const rule=(y)=>{ctx.fillStyle=bone;ctx.fillRect(62,y,W-124,2);};
   const fit=(source,x,y,w,h)=>{
    const r=Math.min(w/source.naturalWidth,h/source.naturalHeight),a=source.naturalWidth*r,b=source.naturalHeight*r;
    ctx.drawImage(source,x+(w-a)/2,y+(h-b)/2,a,b);
   };
   const lines=(s,x,y,limit,size,h,font,c)=>{
    ctx.font='400 '+size+'px "'+font+'"';
    let row="";
    for(const w of s.split(" ")){
     const next=(row?row+" ":"")+w;
     if(row&&(w==="|"||ctx.measureText(next).width>limit)){words(row,x,y,size,font,c);row=w==="|"?"":w;y+=h;}
     else row=next;
    }
    words(row,x,y,size,font,c);
    return y;
   };
   ctx.fillStyle=paper;ctx.fillRect(0,0,W,H);
   fit(logo,64,36,wide?214:256,wide?74:93);
   ctx.textAlign="right";
   words(d.number+"   /   "+d.kind.toUpperCase(),W-64,wide?88:96,wide?24:29,"IBM Plex Mono",sea);
   ctx.textAlign="left";rule(wide?145:170);
   if(mode==="c1"){
    const mainTitle=wide?({essay:"Before we | say yes",supply:"A part | on the shelf",note:"Write down | the exception",care:"A record | of care"})[d.id]||d.title:d.title;
    const y=lines(mainTitle,62,wide?284:308,wide?562:944,wide?76:96,wide?88:106,"Marcellus",ink);
    lines(d.line,65,y+(wide?62:73),wide?510:940,wide?28:36,wide?43:52,"Libre Baskerville",sea);
    if(wide)fit(img,637,167,504,338);else fit(img,112,550,856,372);
   }else if(mode==="c2"){
    const y=wide?151:177,h=wide?263:545;
    ctx.save();ctx.beginPath();ctx.rect(63,y,W-126,h);ctx.clip();
    fit(img,wide?-24:8,y-h*.27,wide?1248:1064,h*1.53);
    ctx.restore();rule(y+h);
    lines(d.title,62,wide?498:849,W-126,wide?64:73,wide?66:82,"Marcellus",ink);
   }else{
    const coverTitle=d.id==="case"?"Can we offer | the last place?":(!wide&&({essay:"Before we | say yes",supply:"A part | on the shelf",care:"A record | of care",note:"Write down | the exception"})[d.id])||d.title;
    lines(coverTitle,62,wide?292:364,W-124,wide?99:121,wide?108:141,"Marcellus",ink);
    ctx.save();ctx.beginPath();ctx.rect(66,wide?441:640,W-132,wide?88:287);ctx.clip();
    for(let j=0;j<20;j++){
     ctx.strokeStyle=j%6?sea:ink;ctx.lineWidth=j%6?1:2.6;ctx.beginPath();
     for(let x=0;x<=W;x+=4){
      const z=(wide?468:729)+j*(wide?2:6)+(wide?19:58)*Math.sin(x/148+j*.11+Number(d.number)*.48);
      ctx.lineTo(x,z);
     }
     ctx.stroke();
    }
    ctx.restore();
   }
   rule(H-89);
   words(d.company,64,H-39,wide?24:28,"Inter",ink);ctx.textAlign="right";
   words("ILLUSTRATIVE",W-64,H-39,wide?19:22,"IBM Plex Mono",sea);
   card.setAttribute("aria-label",d.title+" · "+d.company+" · "+d.kind);
   card.dataset.ready="yes";id("save-image").disabled=false;
  }catch(e){if(ticket===serial){id("image-status").textContent="The illustration could not load. You can still copy the introduction.";card.dataset.ready="failed";}}
 }
 function compose(){
  const d=byId.get(preview);record.value=preview;
  for(const b of all("[data-crop]"))pressed(b,b.dataset.crop===crop);
  const opener=d.title+" · "+d.company;
  const body=d.id==="case"?copyCase:d.id==="essay"?copyEssay:d.line+" "+(d.scopeText||d.body);
  set(message,[opener,body,root.dataset.intro==="d1"?d.ask:"","Walking Whale · Illustrative example"].filter(Boolean).join("\n\n"));
  set(id("dimensions-12"),crop==="wide"?"1200 × 630 px":"1080 × 1080 px");
  resetCopy(id("pass"));
  paint();
 }
 function refreshPass(k="case"){preview=k;compose();}
 term.oninput=refresh;id("show-all").onclick=id("reset-search").onclick=()=>{clear();term.focus();};
 tags.onclick=()=>{expanded=!expanded;refresh();};
 for(const b of all("[data-subject]"))b.onclick=()=>{topic=b.dataset.subject;refresh();};
 for(const b of all("[data-crop]"))b.onclick=()=>{crop=b.dataset.crop;compose();};
 record.onchange=()=>{
  preview=record.value;compose();
  if(!embedded)try{history.replaceState({page:"pass"},"","#pass-"+preview);}catch{}
 };
 for(const b of all("[data-read]"))b.onclick=e=>{e.preventDefault();read(b.dataset.read);};
 for(const b of all("[data-pass12]"))b.onclick=()=>refer(b.dataset.pass12);
 id("pass-short").onclick=()=>refer(entry);
 id("receive").onclick=()=>read(preview);
 id("return-pass").onclick=()=>request(origin,{back:true});
 id("save-image").onclick=()=>{
  const uri=card.toDataURL("image/png");
  const a=document.createElement("a");a.download="Walking-Whale-"+preview+"-"+crop+".png";a.href=uri;
  const proof=one(".ww-jacket12__proof");proof.src=uri;proof.alt=card.getAttribute("aria-label");proof.hidden=false;card.hidden=true;
  a.click();set(id("image-status"),"If the download does not start, press and hold the image to save.");
 };
 one("button",bookmark).onclick=()=>{if(resume)read(resume.key,true);};
 return {refresh,compose,read,watch,clear,brief,refer,refreshPass,
  sample(k){
   if(k==="trail"){
    const note=id("essay-part-2");resume={key:"essay",value:46,top:0,section:note};
   }else if(k==="find"){topic="Bookings";expanded=false;term.value="";}
   refresh();
  },reset(){resume=null;origin="index";preview="case";crop="wide";clear();brief("tables");}};
}
