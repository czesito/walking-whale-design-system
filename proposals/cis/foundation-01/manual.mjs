// A compact manual counterpart for file viewers that disable scripts.
export function manual(items,letters,css) {
  const {outlines,samples}=letters;
  const defs=Object.entries(outlines).filter(([,d])=>d).map(([id,d])=>`<path id="glyph-${id}" d="${d}"/>`).join("");
  const resources=`<svg class="ww-visually-hidden" width="0" height="0" aria-hidden="true"><defs>${defs}</defs></svg>`;
  const text=(id,size,x,y,tint=false)=>{
    const run=samples[id];
    const s=size/run.units;
    const paths=run.refs.map(([n,dx,dy])=>`<use x="${dx}" y="${dy}" href="#glyph-${n}"/>`).join("");
    return `<g fill="currentColor"${tint?' class="ww-waterline__tidal"':""} transform="translate(${x} ${y}) scale(${s} ${-s})">${paths}</g>`;
  };
  const width=(id,size)=>size*samples[id].advance/samples[id].units;
  const cap=Math.min(...["a-title","b-title","c-title"].map(id=>275*samples[id].cap/width(id,1)));
  function proof(q,id,label){
    const wrap=(height,drawing)=>`<svg role="img" width="300" viewBox="0 0 300 ${height}" aria-label="${label}" lang="en"><title>${label}</title>${drawing}</svg>`;
    if(q==="clear") {
      const margin={half:22,three:32,one:43}[id];
      return `<svg role="img" aria-label="${label}" width="254" viewBox="0 0 254 164"><rect x="${47-margin}" y="${50-margin}" width="${160+2*margin}" height="${64+2*margin}" fill="none" stroke="currentColor" stroke-width=".8"/><rect x="47" y="50" width="160" height="64" fill="none" stroke="currentColor" stroke-width=".7" stroke-dasharray="2 3" opacity=".48"/>
      <use href="#master" x="47" y="50" width="160" height="64.11"/></svg>`;
    }
    if(q==="palette"||q==="green"){
      const colours=q==="green"?(id==="none"?["pearl","abyss"]:id==="signal"?["pearl","abyss","biolum-ink"]:["pearl","abyss","biolum-ink","biolum"]):
        id==="pair"?["pearl","abyss"]:["pearl","abyss","tidal","bone",...(id==="sand"?["sediment"]:id==="sea"?["surface"]:[])];
      const chips=colours.map((key,j)=>{
        const code=css.match(new RegExp("--ww-color-"+key+": (#[a-fA-F0-9]+);"))[1];
        const w=294/colours.length;
        return `<rect x="${3+j*w}" width="${w}" height="36" fill="${code}"/>`;
      }).join("");
      const vector=`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="36" viewBox="0 0 300 36">${chips}</svg>`;
      return `<img alt="${label}" width="300" src="data:image/svg+xml;base64,${Buffer.from(vector).toString("base64")}">`;
    }
    if(q==="display"){
      const font={cormorant:"a-title",libre:"b-title",marcellus:"c-title"}[id];
      return wrap(68,text(font,cap/samples[font].cap,5,43));
    }
    if(q==="stress"){
      const pre="a-phrase",word=id==="word"?"i-word":"a-word",lower=id==="line"?"i-second":"a-second";
      const sz=24;
      return wrap(74,text(pre,sz,4,28)+text(word,sz,width(pre,sz)+4,28,id==="tint")+text(lower,sz,4,57));
    }
    if(q==="body"||q==="leading"){
      const face=q==="body"?{source:"s",libre:"b",inter:"u"}[id]:"s";
      const size=17;
      const lh=size*({tight:1.45,open:1.8}[id]||1.62);
      return wrap(31+lh*3,[1,2,3,4].map((l,i)=>text(face+"-body"+l,size,4,21+i*lh)).join(""));
    }
    if(q==="notes"){
      return wrap(58,text(id==="ui"?"u-meta":"m-meta",13,4,18,true)+text(id==="mono"?"m-notes":"u-notes",15,4,44));
    }
    const x=(key,sz)=>id==="left"?5:(300-width(key,sz))/2;
    return wrap(119,text("m-meta",13,x("m-meta",13),17,true)+text("a-title",34,x("a-title",34),56)+text("s-body1",16,5,88)+text("s-body2",16,5,111));
  }
  return resources+items.map(q=>`<section class="ww-stack ww-stack--sm">
<h2>${q.title}</h2>
<div class="ww-grid">${q.options.map(([id,title,detail])=>`<div class="${q.id==="clear"?"ww-stack ww-stack--xs":"ww-card ww-card--plain"}">
  ${proof(q.id,id,title)}
  <p class="ww-field__label">${title}</p><p class="ww-sm">${detail}</p>
</div>`).join("\n")}</div></section>`).join("\n");
}
