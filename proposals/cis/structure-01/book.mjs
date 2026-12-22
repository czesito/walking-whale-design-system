import {pt,path,line,trace,between,seq,pi,detail,fine,board,shadow,frame} from "./engrave.mjs";

const cubic=(a,b,c,d,t)=>a.map((v,i)=>v*(1-t)**3+3*b[i]*t*(1-t)**2+3*c[i]*t*t*(1-t)+d[i]*t**3);
const depth=([x,y],v)=>[x+152*v+(405-x)*.035*v,y-226*v];
const cover=(side,u,v)=>depth([402+side*360*u,503+side*64*u+4*Math.sin(pi*u)],v);
function leaf(side,u,v,h=1){
  const left=side<0;
  const start=[402,460],end=left?[58,333]:[751,453];
  const top=cubic(start,left?[315,335]:[490,348],left?[175,308]:[655,338],end,u);
  const bottom=cover(side,u,0);
  const p=between([bottom[0]-side*(3*u),bottom[1]-8],top,h);
  return depth([p[0]+side*6*u*Math.sin(pi*h),p[1]-5*Math.sin(u*pi)*Math.sin(h*pi)],v);
}
const face=(p,w=2.5,cls="stock")=>path(trace(t=>p(t,0))+trace(t=>p(1,t),3,"L")+trace(t=>p(1-t,1),32,"L")+"Z",w,cls);
const stripe=(p,u1,u2,v,w=1.3,ink="")=>path(trace(t=>p(u1+t*(u2-u1),v),14),w,ink);
function boardEdge(side){
  const a=cover(side,0,0),b=cover(side,1,0),c=cover(side,1,1);
  const under=([x,y])=>[x-1,y+14];
  return board([a,b,c,under(c),under(b),under(a)],3.5,"solid")+
    board([a,b,c,cover(side,0,1)],3,"ink")+
    detail(line([a[0],a[1]+6],[b[0],b[1]+6],1.8,"cut")+
           line([b[0],b[1]+6],[c[0],c[1]+6],1.6,"cut"));
}
function deck(side){
  const f=(t,h)=>leaf(side,t,0,h),e=(t,h)=>leaf(side,1,t,h);
  let out="";
  if(side>0){
    out+=path(trace(t=>e(0,t))+trace(t=>e(t,1),2,"L")+trace(t=>e(1,1-t),18,"L")+ "Z",2.8,"stock");
    out+=detail(seq(8,f=>line(e(0,f),e(1,f),1.8)));
    out+=fine(seq(32,(f,i)=>line(e(.002,f*.97),e(1-.12*(i%4),f*.97),i%3===0?1.6:.85,"hatch")));
  }
  out+=path(trace(t=>f(t,0))+trace(t=>f(1,t),14,"L")+trace(t=>f(1-t,1),32,"L")+"Z",3,"stock");
  out+=detail(seq(8,(h,i)=>path(trace(t=>f(t,h)),(i%3===0)?2.3:1.45)));
  out+=fine(seq(31,(h,i)=>{
    const stop=1-.035*(i%3),start=i%5===1?.2:0;
    return path(trace(t=>f(start+t*(stop-start),h+.003*Math.sin(t*24+i))),i%4===0?1.45:.83,"hatch");
  }));
  // An unprinted binding throws a dark wedge onto the edges of the leaves.
  out+=fine(seq(22,(s,i)=>line(f(.008+s*.4,0),f(.007+s*.4,Math.max(.02,(1-s)**2-.04*(i%3))),1.5)));
  return out;
}
function surface(side){
  const p=(u,v)=>leaf(side,u,v);
  let out=face(p,3.3);
  out+=detail(stripe(p,.058,.96,.055,1.8)+line(p(.96,.055),p(.96,.95),1.6)+stripe(p,.06,.96,.95,1.4));
  out+=fine(seq(23,(u,i)=>line(p(.008+.18*u,.014),p(.008+.18*u,.95-(i%3)*u*.12),2.1-u*1.55,"hatch")));
  out+=fine(seq(11,(u,i)=>line(p(.91+.075*u,.02),p(.91+.075*u,.34+.06*(i%4)+u*.39),.8+u*.45,"hatch")));
  if(side<0){
    out+=detail(stripe(p,.34,.75,.794,4)+stripe(p,.41,.68,.75,1.7));
    out+=fine(seq(11,(t,i)=>stripe(p,.19+(i%6===1?.153:0),.873-(i%4===2?.05:0),.638-.033*i,i%5===4?.75:1.48,"hatch")));
    out+=detail(stripe(p,.47,.552,.118,1.6));
  }else{
    out+=fine(stripe(p,.22,.81,.27,1.5)+stripe(p,.34,.69,.22,1.05)+stripe(p,.45,.54,.125,1.8));
    out+=detail(whale());
  }
  return out;
}
function whale(){
  // A marginal sketch inside the fictional book, independent of the brand mark.
  return `<g transform="matrix(.77 .078 -.52 .64 616 222)">
    <path class="ww-engraving__solid" stroke-width="1.8" d="M4 34 Q10 16 43 12 C91 4 138 29 172 35 Q195 40 214 27 L208 16 Q195 10 181 14 Q194 3 212 5 L226 8 Q238 0 253 3 Q238 10 233 24 C227 49 193 59 151 58 L112 59 L124 72 Q134 82 144 86 C120 90 96 77 84 59 Q47 62 18 50 Q7 45 4 34Z"/>
    <path class="ww-engraving__cut" stroke-width="2.25" d="M6 34 Q28 45 77 37 M10 40 Q33 54 75 42 M17 46 Q44 59 78 47 M87 43 Q100 46 111 58 M120 52 Q164 56 195 47"/>
    <circle class="ww-engraving__stock" cx="64" cy="30" r="3" stroke-width="0"/>
  </g>`;
}
function fan(){
  // A leaf lifts from the sewn joint. The two curves share the spine.
  let out="";
  for(let k=0;k<3;k++){
    const p=(u,v)=>depth(cubic([402,460],[391-k*7,381-k*22],[307-k*12,287-k*18],[124+k*31,319-k*23],u),v);
    out+=face(p,k===2?2.8:2.1);
    out+=fine(seq(k===2?19:12,(t,i)=>{
      const u=.02+t*(k===2?.45:.74);
      return line(p(u,.026),p(u,.97-t*.39-.015*(i%5)),2.25-1.59*t,"hatch");
    }));
    if(k===2){
      out+=detail(stripe(p,.12,.943,.08,1.5)+line(p(.943,.08),p(.943,.936),1.65)+stripe(p,.08,.943,.936,1.25));
      out+=fine(seq(10,(t,i)=>stripe(p,.43+(i%6===0?.11:.01),.862,.735-t*.4,i%3===0?1.9:1.15,"hatch")));
    }
  }
  return out;
}
export function book(){
  const d=shadow(486,508,352,33,.14)+boardEdge(-1)+boardEdge(1)+deck(-1)+deck(1)
    +path("M367 488Q401 519 433 501L430 520Q397 543 364 503Z",3,"solid")
    +path("M368 499Q397 527 429 509",1.5,"cut")
    +surface(-1)+surface(1)+fan()
    +path("M402 461L554 234",4)
    +detail(path("M398 468Q405 495 362 528L303 563L314 541L283 542Q365 506 398 468Z",2.6,"ink")+
        path("M388 491Q361 518 318 539",1.5,"cut"));
  return frame(d,"An open book with an ink whale on the right page. A loose leaf rises from the binding.");
}
