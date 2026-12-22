// A fictional reading-room vignette. The same copy appears in every comparison.
const copy={
  line:"We work with people|before we work on systems",
  title:"A note|in the margin",
  lead:"Two books share a title, an author, and a shelf. A reader is looking for just one of them.",
  first:"The librarian sets both books on the desk. They have the same blue cover and the same call number.",
  second:"She opens the first book to page 42. The reader shakes her head.",
  question:"“May I see the copy with the whale?”",
  turn:"In the second book, a tiny pencil whale swims just below the page number. Now we know which copy the reader remembers.",
  mind:"We sit down with the librarian. What would help the next person at the desk find that whale?",
  h2:"The second copy",h3:"A detail worth keeping",
  minor:"Copy note", shelf:"The librarian suggests a short note on the record for that copy. We make it searchable.",
  caption:"A pencil sketch in the margin of the second copy, just below the page number.",
  fig:"Fig. 02",date:"Oct 7, 2026",kicker:"No. 02",label:"FIELD NOTES"
};
function kicker(b,t,x){
  if(t.v.kicker==="none")return;
  const k=t.kicker;
  const text=copy.kicker;
  const base=b.cursor()+k.size*(k.line/2+.375);
  b.run(text,k,x,base,b.sub);
  if(t.v.kicker==="full"){
    const slash=x+dimensions(text,k)+12;
    b.run("/",k,slash,base,b.sub);
    b.run(copy.label,{...k,track:t.labelTrack},slash+20,base,b.sub);
  }
  b.note(text+(t.v.kicker==="full"?" / "+copy.label:""));b.gap(k.line*k.size+11);
}
const inkWord={word:"people",tint:true};
const emphasis=t=>({word:"which copy",role:{...t.body,font:t.emphasis}});
function paragraph(b,t,s,x,width,more=false,accent={}){
  const inset=more?t.indent:0;
  if(more)b.gap(t.paragraph);
  return b.text(s,t.body,x,width,{indent:inset,accent});
}
function miniHead(b,t,x,width){
  if(t.v.minor==="block"){
    b.text(copy.minor,t.minor,x,width);b.gap(6);
    b.text(copy.shelf,t.body,x,width);
  }else if(t.v.minor==="inline"){
    b.text(copy.minor+". "+copy.shelf,t.body,x,width,{accent:{word:copy.minor+".",role:t.minor}});
  }else b.text(copy.shelf,t.body,x,width);
}
function caption(b,t,x,width,only=false){
  if(only){b.text(copy.caption,t.caption,x,width,{tint:true});return;}
  const codes=copy.fig+"   /   "+copy.date;
  const index=()=>b.text(codes,t.index,x,width,{tint:true,wrap:"flow"});
  const desc=()=>b.text(copy.caption,t.caption,x,width);
  if(t.v.layout==="inline"){
    const offset=dimensions(copy.fig,t.index)+12;
    const mark=b.cursor();b.text(copy.fig,t.index,x,width,{tint:true});
    b.move(mark);b.text(copy.caption,t.caption,x+offset,width-offset);
    b.gap(5);b.text(copy.date,t.index,x+offset,width-offset,{tint:true});
  }else if(t.v.layout==="top"){
    index();b.gap(5);desc();
  }else{desc();b.gap(5);index();}
}
function wrapExample(width,r){
  // Use identical copy and measure across the three choices. Prefer a title
  // where the natural, balanced and editorial breaks actually differ.
  const options=[
    "A small whale|in the margin|of a book",
    "A whale|on the last page|of a book",
    "What we saw|on the other side|of the desk",
    "Looking for|a single note|in a book",
    "The book|with a whale|on page 42"
  ];
  for(const factor of [1,.97,.94,.9,.86,.83,.8,.76]){
    const room=Math.floor(Math.min(width,14*r.size)*factor);
    for(const title of options){
      const all=["flow","balance","phrase"].map(k=>wrapWords(title,r,room,k));
      if(new Set(all.map(x=>x.join("/"))).size===3&&all.every(lines=>lines.length<=4))
        return {title,room};
    }
  }
  return {title:options[0],room:width};
}
function signature(b,wide,mid,extra){
  const logo=wide?220:160;
  const clear=Math.ceil(logo*locked.clear.skeletonHeights*lockup.skeleton_height/lockup.ink_width);
  b.gap(clear+extra);
  b.logo(logo,mid-logo/2);
  b.gap(clear+extra);
}
function example(id,cfg,width,wide,mode="native"){
  const b=board(width,mode),t=resolveType(cfg,wide);
  const x=wide?20:5, inner=width-x*2;
  const para=Math.min(inner,wide?535:inner);
  const head=Math.min(inner,wide?715:inner);
  const txt=(str,r,room=para,extra={})=>b.text(str,r,x,room,extra);
  const hdr=(str,r=t.h1,room=head)=>txt(str,r,room,{wrap:"balance"});
  const mark=(r)=>txt(copy.line,r,head,{wrap:cfg.wrap,accent:inkWord});
  const rn=(text)=>txt(text,t.body);
  const room=measureWidth(t);
  b.gap(wide?14:8);
  let note="";
  switch(id){
    case "scale":
      hdr("A second copy",t.h1);b.gap(13);
      hdr("The margin",t.h2);b.gap(9);
      hdr("A pencil sketch",t.h3);b.gap(6);
      rn("A whale swims across the page.");break;
    case "display":
      signature(b,wide,x+head/2,4);
      mark(t.opening);
      b.gap(17);b.rule(x,Math.min(52,inner));b.gap(15);
      hdr("A second copy",t.h1);break;
    case "displayTrack":
      txt("We work\nwith people",t.opening,head,{wrap:"balance",accent:inkWord});break;
    case "displayLine":
      hdr("Reading\ntogether",t.opening);break;
    case "headTrack":
      hdr("A visitor",t.h1);b.gap(9);hdr("Words we keep",t.h2);break;
    case "headLine":
      hdr("Looking\nat the page");break;
    case "wrap":{
      const trial=wrapExample(head,t.h1);
      const d=txt(trial.title,t.h1,trial.room,{wrap:cfg.wrap});
      b.gap(9);b.rule(x,trial.room);
      note=d.rows.length+" 行 · 比較欄寬 "+trial.room+" px";break;
    }
    case "body":
      rn("One copy has a tiny whale in the margin. The other has a faint blue line where the sea might be.");break;
    case "bodyTrack":
      rn("In pencil, a little whale swims between the letters at the edge of the page.");break;
    case "measure":{
      const w=Math.min(inner-3,room);
      b.rule(x,w);b.gap(11);
      const d=b.text(copy.first+" "+copy.second+" "+copy.question+" "+copy.turn,t.body,x,w);
      b.gap(12);b.rule(x,w);
      const count=d.rows.slice(0,-1).map(line=>line.length);
      note=d.rows.length+" 行 · 完整行平均約 "+Math.round(count.reduce((a,v)=>a+v,0)/Math.max(count.length,1))+" 個字元，含空格";break;
    }
    case "paragraph":
      rn("The librarian opens the first book. Its pages are clean.");
      paragraph(b,t,"In the second, a whale swims past the page number.",x,para,true);break;
    case "emphasis":
      txt("The reader knows which copy she wants. So does the librarian.",t.body,para,{accent:emphasis(t)});break;
    case "lead":
      hdr("The margin");b.gap(t.join);
      txt("Two copies of a book sit side by side. Only one has a whale.",t.lead);break;
    case "leadLine":
      txt(copy.lead,t.lead);b.gap(16);
      rn("The librarian opens a book.");break;
    case "openingGap":
      hdr("Page 42");b.gap(t.join);txt("In the margin, a tiny whale.",t.lead);break;
    case "sectionGap":
      rn("She turns the page.");b.gap(t.section[0]);
      hdr("The second copy",t.h2);b.gap(t.section[1]);
      rn("A whale swims into view.");break;
    case "minor":
      hdr("A closer look",t.h3);b.gap(10);
      miniHead(b,t,x,para);break;
    case "kicker":case "kickerTrack":
      kicker(b,t,x);hdr("A second copy");break;
    case "quote":{
      const inline=cfg.quote==="inside";
      if(inline)rn("The reader asks, "+copy.question);
      else{
        rn("The reader asks a question.");b.gap(18);
        txt(copy.question,t.quote,para,{wrap:"balance"});
      }
      break;
    }
    case "quoteLine":
      txt("“May I see the copy\nwith the whale?”",t.quote,para,{wrap:"balance"});break;
    case "caption":
      rn("There it is, just below the number.");b.gap(16);b.rule(x,para);b.gap(10);
      caption(b,t,x,para,true);break;
    case "captionLine":
      txt(copy.caption+" The paper is thin enough to see the outline from the other side.",t.caption,Math.min(para,365),{tint:true});break;
    case "index":
      txt(copy.fig+"   /   "+copy.date,t.index,para,{tint:true});b.gap(7);
      txt("The drawing on page 42.",t.caption);break;
    case "layout":caption(b,t,x,para);break;
    default:throw Error("No plate for "+id);
  }
  b.gap(wide?14:9);
  return {...b.render(),note};
}
function combined(cfg,width,wide,mode="native",night=false){
  const b=board(width,mode,night),t=resolveType(cfg,wide);
  const x=wide?Math.floor(width*.078):Math.min(24,Math.floor(width*.055));
  const full=width-x*2;
  const column=Math.min(full,measureWidth(t));
  const accent=emphasis(t);
  signature(b,wide,width/2,14);
  b.rule(x,full);b.gap(wide?46:29);
  b.text(copy.line,t.opening,x,full,{accent:inkWord,wrap:cfg.wrap});
  b.gap(wide?45:30);
  b.rule(x,full);b.gap(wide?45:32);
  kicker(b,t,x);
  b.text(copy.title,t.h1,x,full,{wrap:cfg.wrap});
  b.gap(t.join);b.text(copy.lead,t.lead,x,column);
  b.gap(t.section[0]);b.text(copy.h2,t.h2,x,column,{wrap:cfg.wrap});b.gap(t.section[1]);
  paragraph(b,t,copy.first,x,column);
  paragraph(b,t,copy.second,x,column,true);
  if(cfg.quote==="inside")paragraph(b,t,"The reader asks, "+copy.question,x,column,true);
  else{
    b.gap(t.section[0]*.8);
    b.text(copy.question,t.quote,x,column,{wrap:"balance"});
  }
  b.gap(t.section[0]*.72);b.text(copy.h3,t.h3,x,column,{wrap:cfg.wrap});b.gap(t.section[1]*.8);
  paragraph(b,t,copy.turn,x,column,false,accent);
  paragraph(b,t,copy.mind,x,column,true);
  if(cfg.minor==="none")paragraph(b,t,copy.shelf,x,column,true);
  else{b.gap(22);miniHead(b,t,x,column);}
  b.gap(33);b.rule(x,column);b.gap(15);
  caption(b,t,x,Math.min(505,column));
  b.gap(32);
  return b.render("Walking Whale. English type specimen.");
}
