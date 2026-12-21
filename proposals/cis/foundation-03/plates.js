// All comparisons share a baseline and one scale per view. A working grid of
// 1,820 units leaves room for the widest line. Crops use the same scale by pair.
function spacingArt({sets,stats,center,magnification}){
  const fmt=x=>Number(x.toFixed(5));
  const mid=515.3263+(568.705-515.3263)*magnification;
  const ink='class="ww-waterline__abyss" fill="currentColor"';
  const guide=(x,y,x2,y2)=>`<path class="ww-table__edge" stroke-width="1" d="M${x} ${y}L${x2} ${y2}"/>`;
  const wrap=(w,h,art,label)=>`<svg xmlns="http://www.w3.org/2000/svg" class="ww-folio__media" aria-label="${label}" role="img" lang="en" viewBox="0 0 ${w} ${h}" width="100%" focusable="false"><title>${label}</title>${art}</svg>`;
  const group=(x,y,k,ox,oy,art)=>`<g ${ink} transform="translate(${fmt(x)} ${fmt(y)}) scale(${k}) translate(${fmt(-ox)} ${fmt(-oy)})">${art}</g>`;
  function logo(code,w,rails=false){
    const k=Math.min(w/2170,.276);
    const pad=Math.ceil(203*k)+2;
    const h=Math.ceil(618*k)+pad*2;
    const top=fmt(pad+(stats.headY-14)*k);
    const bg=rails?guide(w*.06,top,w*.94,top):"";
    const skeleton=code==="before"?"old-whale":"whale";
    return wrap(w,h,'<rect width="100%" height="100%" class="ww-waterline__paper"/>'+bg+group(w/2,pad,k,center,14,`<use href="#${skeleton}"/><use href="#row-${code}"/>`),
      code+". Walking Whale. "+(code==="before"?"Previous study B.":"The top of the tail is level with the skull."));
  }
  function words(code,w){
    const k=w/1820;
    const h=Math.ceil(119*k)+19;
    return wrap(w,h,group(w/2,h/2,k,center,mid,`<use href="#row-${code}"/>`),code+". Walking Whale.");
  }
  function close(code,w,question){
    const set=sets[code];
    const track=question==="track";
    const k=track?w/870:w/730;
    const h=Math.ceil(110*k)+20;
    let image="";
    const clusters=track?[[0,1],[2,3],[10,11]]:[[5,6,7,8]];
    const slots=track?[.186,.541,.852]:[.5];
    if(track)for(const x of [.381,.699])image+=guide(fmt(w*x),8,fmt(w*x),h-8);
    for(const [i,indices] of clusters.entries()){
      const a=set.bounds[indices[0]][0],b=set.bounds[indices.at(-1)][1];
      const ref=track?(a+b)/2:(set.bounds[6][1]+set.bounds[7][0])/2+34;
      const parts=indices.map(j=>`<use href="#letter-${j}" x="${set.dx[j]}"/>`).join("");
      image+=group(w*slots[i],h/2,k,ref,568.705,parts);
    }
    return wrap(w,h,image,code+(track?". Pairs WA, LK and LE.":". Space between NG and WH."));
  }
  return {logo,words,close};
}
