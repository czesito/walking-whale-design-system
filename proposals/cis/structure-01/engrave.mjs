// All coordinates refer to a drawing, never to a logo. Separate contour,
// construction and hatching passes leave the figure usable at several sizes.
export const fixed=n=>String(+n.toFixed(1));
export const pt=p=>p.map(fixed).join(" ");
export const seq=(n,draw)=>Array.from({length:n},(_,i)=>draw(i/Math.max(1,n-1),i)).join("");
export const pi=Math.PI;
export const lerp=(a,b,f)=>a+(b-a)*f;
export const between=(a,b,f)=>a.map((v,i)=>lerp(v,b[i],f));
export const trace=(fn,n=32,start="M")=>start+Array.from({length:n+1},(_,i)=>pt(fn(i/n))).join(" ");
export const path=(d,width=2,cls="")=>`<path${cls?' class="ww-engraving__'+cls+'"':""} d="${d}" stroke-width="${fixed(width)}"/>`;
export const line=(a,b,w,cls)=>path("M"+pt(a)+"L"+pt(b),w,cls);
export const ellipse=(x,y,rx,ry,w=2,cls="")=>`<ellipse${cls?' class="ww-engraving__'+cls+'"':""} cx="${fixed(x)}" cy="${fixed(y)}" rx="${fixed(rx)}" ry="${fixed(ry)}" stroke-width="${fixed(w)}"/>`;
export const group=(part,inner)=>`<g data-pass="${part}">${inner}</g>`;
export const fine=s=>group("shade",s);
export const detail=s=>group("structure",s);
export const board=(points,w=2,cls="stock")=>path("M"+points.map(pt).join("L")+"Z",w,cls);
export const rule=(x,y,w)=>line([x,y],[x+w,y],1.45,"guide");
// Feathered ground. The bands describe a cast shadow, shared by the three objects.
export function shadow(cx,y,rx,ry,skew=0){
  return fine(seq(17,(f,i)=>{
    const u=f*2-1,r=rx*Math.sqrt(Math.max(0,1-u*u));
    const left=cx-r+10*Math.sin(3*i),right=cx+r-8*Math.cos(2*i);
    return line([left,y+u*ry-skew*r],[right,y+u*ry+skew*r],Math.max(.65,(1-f)*1.85+.45),"hatch");
  }));
}
export function frame(drawing,label,cls=""){
  return `<svg xmlns="http://www.w3.org/2000/svg" class="ww-engraving${cls?' '+cls:''}" viewBox="0 0 960 600" role="img" aria-label="${label}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" focusable="false"><title>${label}</title>${drawing}</svg>`;
}
