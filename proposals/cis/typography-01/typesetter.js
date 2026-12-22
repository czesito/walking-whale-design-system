// Widths and baselines come from the embedded font files. For file viewers
// without JavaScript the builder emits the same lines as inline glyph paths.
const escapeXml=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
const short=v=>+v.toFixed(4);
const markId=(face,char)=>"letter-"+face+"-"+char.codePointAt(0);
const paint=key=>'class="ww-waterline__'+key+'" fill="currentColor"';
function dimensions(str,r,plot=null){
  const font=metrics[r.font],unit=r.size/font.units,spacing=r.size*r.track;
  let x=0,last="";
  for(const ch of str){
    if(font.advance[ch]==null)throw Error("Missing "+ch+" in "+r.font);
    if(last)x+=unit*(font.pairs[last+ch]||0)+spacing;
    if(plot&&ch!==" ")plot(ch,x,unit);
    x+=font.advance[ch]*unit;last=ch;
  }
  return x;
}
const measureWidth=t=>dimensions("0",t.body)*t.measure;
function styled(text,r,accent={}){
  if(!accent.word||!text.includes(accent.word))return [{text,r}];
  const start=text.indexOf(accent.word);
  return [{text:text.slice(0,start),r},{text:accent.word,r:accent.role||r,tint:accent.tint},
    {text:text.slice(start+accent.word.length),r}].filter(seg=>seg.text);
}
// The whole line, rather than individual words, retains normal kerning.
function lineWidth(line,r,accent){
  return styled(line,r,accent).reduce((w,seg,i)=>w+dimensions(seg.text,seg.r)+(i?seg.r.track*seg.r.size:0),0);
}
function wrapWords(sentence,r,room,kind="flow",inset=0,accent={}){
  const limit=Math.floor(room)-2;
  const strip=s=>s.replaceAll("|"," ").trim().replace(/\s+/g," ");
  if(!strip(sentence))return [];
  if(kind==="phrase"&&sentence.includes("|")&&lineWidth(strip(sentence),r,accent)>limit-inset){
    const lines=[];
    for(const phrase of sentence.split("|")){
      lines.push(...wrapWords(phrase,r,room,"balance",lines.length?0:inset,accent));
    }
    return lines;
  }
  if(kind==="phrase")kind="balance";
  const words=strip(sentence).split(" ");
  const fit=(x,indent)=>lineWidth(x,r,accent)<=limit-indent;
  const greedy=[];
  let line="";
  for(const word of words){
    const next=line?line+" "+word:word;
    if(line&&!fit(next,greedy.length?0:inset)){
      greedy.push(line);line=word;
    }else line=next;
  }
  if(line)greedy.push(line);
  if(kind==="balance"&&greedy.length>1){
    // Minimise the difference in line lengths while keeping the natural
    // number of lines. Never split a word or add discretionary hyphens.
    const target=lineWidth(strip(sentence),r,accent)/greedy.length;
    const memo=new Map();
    const best=(i,left)=>{
      if(left===0)return i===words.length?{cost:0,rows:[]}:null;
      const key=i+"/"+left;
      if(memo.has(key))return memo.get(key);
      let winner=null;
      for(let j=i+1;j<=words.length-left+1;j++){
        const str=words.slice(i,j).join(" ");
        const w=lineWidth(str,r,accent);
        if(w>limit-(i===0?inset:0))break;
        const rest=best(j,left-1);
        if(!rest)continue;
        const cost=rest.cost+(w-target)**2;
        if(!winner||cost<winner.cost)winner={cost,rows:[str,...rest.rows]};
      }
      memo.set(key,winner);
      return winner;
    };
    const b=best(0,greedy.length);
    if(b)return b.rows;
  }
  if(kind==="prose"&&greedy.length>1){
    const i=greedy.length-1,last=greedy[i],prev=greedy[i-1].split(" ");
    if(last.split(" ").length===1&&prev.length>2&&fit(prev.at(-1)+" "+last,0)){
      greedy[i]=prev.pop()+" "+last;greedy[i-1]=prev.join(" ");
    }
  }
  return greedy;
}
function board(w,mode="native",dark=false){
  const main=dark?"paper":"abyss",sub=dark?"paper":"tidal",paper=dark?"abyss":"paper";
  const parts=[],alt=[],debug=[];
  let y=0;
  const box=(x,top,width,height,key)=>`<rect ${paint(key)} x="${short(x)}" y="${short(top)}" width="${short(width)}" height="${short(height)}"/>`;
  function run(str,r,x,base,key=main){
    if(!str)return;
    const font=metrics[r.font];
    const [family,weight,style]=families[r.font];
    if(mode==="native"){
      parts.push(`<text ${paint(key)} x="${short(x)}" y="${short(base)}" xml:space="preserve" font-family="&quot;${family}&quot;" font-weight="${weight}" font-style="${style}" font-size="${r.size}" letter-spacing="${short(r.track*r.size)}" text-rendering="geometricPrecision">${escapeXml(str)}</text>`);
    }else{
      const glyphs=[];
      dimensions(str,r,(ch,dx,u)=>glyphs.push(`<use href="#${markId(r.font,ch)}" x="${short(dx/u)}"/>`));
      const s=r.size/font.units;
      parts.push(`<g ${paint(key)} transform="translate(${short(x)} ${short(base)}) scale(${s} ${-s})">${glyphs.join("")}</g>`);
    }
  }
  function text(str,r,x,room,options={}){
    const {tint=false,wrap="prose",indent=0,accent={},maxLines=500}=options;
    const ink=tint?sub:main;
    const leading=r.size*r.line;
    const fm=metrics[r.font],ascent=(fm.ascent+fm.descent)*r.size/(2*fm.units)+leading/2;
    const rows=str.split("\n").flatMap((t,i)=>wrapWords(t,r,room,wrap,i?0:indent,accent)).slice(0,maxLines);
    const start=y;
    let remaining=accent.word||"";
    for(const [i,line] of rows.entries()){
      let pen=x+(i===0?indent:0);
      const base=y+ascent;
      const active={...accent};
      // When a multi-word emphasis spans two lines, retain both pieces.
      if(remaining&&!line.includes(remaining)){
        const head=remaining.split(" ")[0];
        if(remaining.includes(" ")&&line.endsWith(head)){active.word=head;remaining=remaining.slice(head.length+1);}
        else active.word="";
      }else if(remaining){active.word=remaining;remaining="";}
      else active.word="";
      for(const [j,seg] of styled(line,r,active).entries()){
        if(j)pen+=seg.r.track*seg.r.size;
        run(seg.text,seg.r,pen,base,seg.tint?sub:ink);
        pen+=dimensions(seg.text,seg.r);
      }
      if(pen>w+.1||pen>x+room+1)debug.push([line,short(pen),short(x+room)]);
      y+=leading;
    }
    alt.push(rows.join(" "));
    return {rows,top:start,bottom:y};
  }
  function rule(x,length){
    parts.push(`<path class="ww-table__edge" d="M${short(x)} ${Math.floor(y)+.5}h${short(length)}" stroke-width="1"/>`);y+=1;
  }
  function logo(width,x){
    const h=width*585.32/1740.36;
    parts.push(`<use ${paint(main)} href="#ww-v2" data-identity="B5-G3" x="${short(x)}" y="${short(y)}" width="${width}" height="${h}"/>`);
    alt.push("Walking Whale.");y+=h;
  }
  function render(title=""){
    const h=Math.ceil(y);
    if(debug.length)throw Error("Width overflow "+JSON.stringify({w,debug,title}));
    const label=escapeXml([title,...alt].filter(Boolean).join(" "));
    const svg=`<svg class="ww-folio__media" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" lang="en" focusable="false"><title>${label}</title>${box(0,0,w,h,paper)}${parts.join("")}</svg>`;
    return {svg,w,h};
  }
  return {text,run,rule,logo,render,main,sub,paper,
    gap:delta=>{y+=delta;},cursor:()=>y,move:value=>{y=value;},note:s=>alt.push(s)};
}
