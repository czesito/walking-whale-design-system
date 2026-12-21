// Both the interactive and the script-free edition use these same outlines.
// Coordinates are CSS pixels. Each comparison fixes the H cap, baseline, artwork
// width and the skeleton. Ink spacing is the only adjustment to the typeface.
function makePlates(specimens, choice, tone = "day", manual = false) {
  const {samples,detail}=specimens;
  const {paper,ink,secondary,decoration}=choice.palette;
  // The reverse & single-ink tests deliberately carry no unapproved accent.
  const palette = tone === "day" ? [paper,ink,secondary,decoration] :
    tone === "night" ? [ink,paper,paper,paper] : ["white","black","black","black"];
  const [base,main,sub,hair] = palette;
  const n = v => Number(v.toFixed(5));
  function paint(key) {
    if(manual) return 'class="ww-waterline__'+(key==="pearl"?"paper":key)+'" fill="currentColor"';
    const value = key === "white" || key === "black" ? key :
      getComputedStyle(document.documentElement).getPropertyValue("--ww-color-"+key).trim();
    return `fill="${value}" color="${value}"`;
  }
  const rect = (x,y,w,h,c) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" ${paint(c)}/>`;
  const rule = (x,y,w) => manual ?
    `<path class="ww-table__edge" d="M${x} ${Math.floor(y)+.5}h${w}" stroke-width="1"/>` :
    rect(x,Math.floor(y),w,1,hair);
  const markHeight = width => width*610.84/1524.52;
  const gap = width => Math.ceil(width * 405 / 1524.52 * choice.clear.skeletonHeights);
  function mark(id,w,y,width) {
    const x=(w-width)/2;
    return `<use href="#mark-${id}" data-mark="${id}" x="${n(x)}" y="${n(y)}" width="${width}" height="${n(markHeight(width))}" ${paint(main)}/>`;
  }
  const measure = (key,text,size) => {
    const run=samples[key][text];
    return run.advance * size / run.em;
  };
  function letters(run,size,x,y,c,from=0,to=Infinity) {
    const s=size/run.em;
    const dx=run.glyphs.find(g=>g[3]>=from)[1];
    const paths=run.glyphs.filter(([id,,,i])=>i>=from && i<to && specimens.inkIds.includes(id))
      .map(([id,gx,gy])=>`<use href="#${id}" x="${gx-dx}" y="${gy}"/>`).join("");
    return `<g ${paint(c)} transform="translate(${n(x)} ${n(y)}) scale(${s} ${-s})">${paths}</g>`;
  }
  const text = (key,string,size,x,y,c) => letters(samples[key][string],size,x,y,c);
  function svg(w,h,label,art) {
    h=Math.ceil(h);
    return `<svg xmlns="http://www.w3.org/2000/svg" lang="en" role="img" aria-label="${label}" width="100%" ${manual?'class="ww-folio__media"':'height="'+h+'"'} viewBox="0 0 ${w} ${h}" focusable="false"><title>${label}</title>${rect(0,0,w,h,base)}${art}</svg>`;
  }
  const label = (i,x,y) => text("mono",i==="A"?"A   /   Original":"B   /   Marcellus",13,x,y,sub);
  function lineOne(x,y,size,prefix="We work with ") {
    return text("display",prefix,size,x,y,main) +
      text("display",choice.stress.example,size,x+measure("display",prefix,size),y,sub);
  }
  function pair(w,small=false) {
    const width = small ? 160 : Math.min(338,Math.floor(w*.68));
    const inset=Math.floor(w*.07);
    const pad=gap(width), mh=markHeight(width);
    const size=Math.min(31, (w-2*inset-1) / (measure("display","We work with ",1)+measure("display","people",1)));
    const start=26+pad;
    const divider=Math.ceil(start+mh+pad);
    const title=divider+size+13;
    const h=Math.ceil(small?divider+1:title+size*.3+17);
    let out="";
    for(const [i,id] of ["A","B"].entries()){
      const y=h*i;
      out+=label(id,inset,y+24)+mark(id,w,y+start,width);
      if(!small)out+=rule(inset,divider+y,w-2*inset)+lineOne(inset,title+y,size);
      if(i===0)out+=rule(0,h,w);
    }
    return {width,art:svg(w,h*2,"A. Approved Walking Whale. B. Marcellus lettering study."+
       (small?" Both at 160 pixels.":" Each with the same Marcellus heading, We work with people."),out)};
  }
  function enlarged(w){
    const inset=Math.floor(w*.075);
    const columns=[.26,.59,.845];
    const h=Math.floor(Math.min(86, w*.178));
    const block=h+86;
    let out=rule(0,block,w);
    for(const [row,id] of ["A","B"].entries()){
      const y=row*block,top=y+53;
      out+=label(id,inset,y+27);
      out+=rule(inset,top,w-inset*2)+rule(inset,top+h,w-inset*2);
      for(const [i,ch] of ["W","A","E"].entries()){
        const [path,bounds]=detail[ch][row];
        const x=w*columns[i], k=h/102.47;
        const tx=x-(bounds[0]+bounds[2])*k/2;
        const ty=top-517.47*k;
        out+=`<path ${paint(main)} transform="translate(${n(tx)} ${n(ty)}) scale(${n(k)})" fill-rule="evenodd" d="${path}"/>`;
      }
    }
    return svg(w,block*2,"Enlarged W, A and E. The approved W has crossing strokes. The Marcellus W has a lower central peak.",out);
  }
  function paragraph(x,y,available) {
    const [source,run]=Object.entries(samples.body)[0];
    const size=17, step=size*choice.leading.lineHeight;
    const words=Array.from(source.matchAll(/\S+/g),m=>[m.index,m.index+m[0].length]);
    function width(a,b) {
      return run.glyphs.reduce((sum,[,,,i,advance])=>sum+(i>=a&&i<b?advance:0),0)*size/run.em;
    }
    // Preserve whole words. Prefer a short final phrase to an isolated last word.
    const rows=[];
    let line=[];
    for(const word of words) {
      if(line.length && width(line[0][0],word[1])>available){
        rows.push(line);line=[];
      }
      line.push(word);
    }
    rows.push(line);
    if(line.length===1 && rows.length>1) {
      const prev=rows[rows.length-2];
      if(prev.length>2 && width(prev.at(-1)[0],line[0][1])<=available) line.unshift(prev.pop());
    }
    return {source,end:y+(rows.length-1)*step,art:rows.map((r,i)=>
      letters(run,size,x,y+step*i,main,r[0][0],r.at(-1)[1])).join("")};
  }
  function together(w,id,width) {
    const inset=Math.floor(Math.min(42,w*.076)), inner=w-2*inset;
    const pad=gap(width);
    let y=pad+8, out=mark(id,w,y,width);
    y+=markHeight(width)+pad;
    out+=rule(inset,y,inner);
    y+=34;
    out+=text("mono","No. 01",13,inset,y,sub);
    const measureFull=measure("display","before we work on systems",1);
    const measureShort=measure("display","We work with ",1)+measure("display","people",1);
    const two=(inner-3)/measureFull>=29;
    const size=Math.min(41,(inner-3)/(two?measureFull:measureShort));
    const lines=two?["before we work on systems"]:["before we work","on systems"];
    y+=size+10;
    out+=lineOne(inset,y,size);
    for(const line of lines) {
      y+=size*1.16;
      out+=text("display",line,size,inset,y,main);
    }
    y+=size*.26+32;
    const body=paragraph(inset,y,inner-2);
    out+=body.art;
    y=body.end+28;
    out+=rule(inset,y,inner);
    out+=text("mono","Fig. 01   /   12 May 2026",13,inset,y+25,sub);
    out+=text("caption","Notes from a first meeting",14,inset,y+50,main);
    return svg(w,y+75,(id==="A"?"A. Approved logo.":"B. Marcellus study.")+
      " We work with people before we work on systems. "+body.source+
      " Fig. 01. 12 May 2026. Notes from a first meeting.",out);
  }
  return {pair,enlarged,together,gap};
}
