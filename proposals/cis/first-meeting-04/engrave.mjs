// Original pen drawings. Build groups of marks in physical coordinates,
// then expose one scalable plate. No reference images or network fetches.
export const {sin,cos,abs,sqrt,pow,PI,max,min,round}=Math, tau=2*PI;
export const dec=x=>Math.round(x*10)/10,pt=a=>a.map(dec).join(" ");
export const run=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
export const sample=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
export const path=(points,closed=false)=>"M"+points.map(pt).join("L")+(closed?"Z":"");
export const loop=points=>path(points,true);
export const ellipse=(x,y,a,b=a)=>"M"+pt([x-a,y])+"a"+pt([a,b])+" 0 1 0 "+pt([a*2,0])+"a"+pt([a,b])+" 0 1 0 "+pt([-a*2,0])+"Z";
export const group=(attr,inside)=>`<g ${attr}>${inside}</g>`;
export const tx=(attr,inside)=>group(`transform="${attr}"`,inside);
export const shift=(x,y,inside)=>tx("translate("+pt([x,y])+")",inside);
export const line=(d,width=1.5,key="ink",alpha=1,other="")=>`<path class="ww-print__${key}" d="${d}" fill="none" stroke="currentColor" stroke-width="${width}"${alpha<1?` opacity="${dec2(alpha)}"`:""}${other}/>`;
const dec2=x=>Math.round(x*100)/100;
export const fill=(d,key="ink",alpha=1)=>`<path class="ww-print__${key}" fill="currentColor" fill-rule="evenodd" d="${d}"${alpha<1?` opacity="${dec2(alpha)}"`:""}/>`;
export const shape=(d,key="paper",width=2,pen="ink")=>fill(d,key)+(width?line(d,width,pen):"");
export const dash=(d,w=1.25,key="mid",pattern="6 7")=>line(d,w,key,1,` stroke-dasharray="${pattern}"`);
export const curve=(n,f)=>path(sample(n,f));
export const mark=(x,y,t,size=16,key="ink",font="number",anchor="middle")=>`<text x="${dec(x)}" y="${dec(y)}" text-anchor="${anchor}" fill="currentColor" class="ww-print__${key} ww-print__${font}" font-size="${size}">${t}</text>`;
export const pass=(type,s)=>group('data-pass="'+type+'"',s);
export const cross=(x,y,r=6,key="mid")=>line("M"+pt([x-r,y])+"h"+r*2+"M"+pt([x,y-r])+"v"+r*2,1.3,key);
export function tag(x,y,num,anchor,mid){
 const d=path([anchor,mid,[x,y]]);
 return group(`data-tag="${num}"`,line(d,5,"paper")+line(d,1.6)+shape(ellipse(...anchor,5),"ink",2.25,"paper")+
  shape(ellipse(x,y,23),"paper",1.7)+mark(x,y+6,"0"+num,19));
}
export const fit=(x,y,k,inside)=>tx("translate("+pt([x,y])+") scale("+k+")",inside);
export const wrap=(body,label,view="0 0 800 620",extra="")=>`<svg xmlns="http://www.w3.org/2000/svg" class="ww-print" role="img" aria-label="${label}" viewBox="${view}" stroke-linecap="round" stroke-linejoin="round" focusable="false"${extra}>${body}</svg>`;
