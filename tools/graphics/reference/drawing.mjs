// Each original plate uses a 960 × 600 field. Use the same ink and reserve
// classes as DR-023 so a single drawing can be printed on either ground.
export const fmt=x=>Number(x.toFixed(2));
export const point=p=>p.map(fmt).join(" ");
export const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i,i/Math.max(1,n-1))).join("");
export const angle=d=>d*Math.PI/180;
export const polar=(x,y,r,a,h=r)=>[x+r*Math.cos(angle(a)),y+h*Math.sin(angle(a))];
export const wave=(n,fn,start="M")=>start+times(n+1,(i,t)=>point(fn(t))+" ").trimEnd();
export const group=(attr,body)=>"<g "+attr+">"+body+"</g>";
export const move=(x,y,a,content)=>group('transform="translate('+x+' '+y+') rotate('+a+')"',content);
const colour={p:"stock",i:"solid",m:"ink",b:"cut",t:"hatch"};
function props(fill,width,stroke){
  const cls=colour[fill]||colour[stroke];
  return (cls?' class="ww-engraving__'+cls+'"':"")+
    (width?' stroke-width="'+fmt(width)+'"':' stroke="none"');
}
export const path=(d,fill="",w=0,s="")=>'<path d="'+d+'"'+props(fill,w,s)+'/>';
export const line=(d,w=2,s="")=>path(d,"",w,s);
export const stroke=(x,y,w,s)=>line("M"+point(x)+"L"+point(y),w,s);
export const box=(x,y,w,h,r,fill="",width=0,s="")=>
  '<rect x="'+fmt(x)+'" y="'+fmt(y)+'" width="'+fmt(w)+'" height="'+fmt(h)+'" rx="'+fmt(r)+'"'+props(fill,width,s)+'/>';
export const oval=(x,y,rx,ry,fill="",w=0,s="")=>
  '<ellipse cx="'+fmt(x)+'" cy="'+fmt(y)+'" rx="'+fmt(rx)+'" ry="'+fmt(ry)+'"'+props(fill,w,s)+'/>';
export const dot=(x,y,r,f="i",w=0,s="")=>oval(x,y,r,r,f,w,s);
export const arc=(x,y,r,a,z,w=2,s="",h=r)=>line("M"+point(polar(x,y,r,a,h))+"A"+[r,h,0,z-a>180?1:0,1,...polar(x,y,r,z,h).map(fmt)].join(" "),w,s);
export const plane=(draw)=>'<g fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">'+draw+"</g>";
export function ground(x,y,r,v){
  if(v==="c")return "";
  if(v==="b")return path(`M${x-r} ${y} Q${x+20} ${y-7} ${x+r} ${y} Q${x-75} ${y+11} ${x-r} ${y}Z`,"i");
  return times(15,(i,t)=>{
    const m=r*Math.sqrt(1-(t*2-1)**2);
    return stroke([x-m+3*Math.sin(i*16),y+i*1.92-13],[x+m-5*Math.cos(i*7),y+i*1.92-13],2.1-t*1.32,"t");
  });
}
export const names={camera:"Rangefinder camera",pen:"Fountain pen",pear:"Pear in section"};
export const zh={camera:"相機",pen:"鋼筆",pear:"剖梨"};
export const styles=["a","b","c"];
export const ids=Object.keys(names);
