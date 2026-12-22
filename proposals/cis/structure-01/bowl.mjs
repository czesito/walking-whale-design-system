import {path,pt,line,trace,ellipse,seq,pi,detail,fine,board,between,shadow,frame} from "./engrave.mjs";
const ring=(x,y,r,h,a)=>[x+r*Math.cos(a),y+h*Math.sin(a)];
const radius=t=>311-36*t-164*t*t;
const wall=(a,t)=>ring(452,218+252*t,radius(t),radius(t)*.37,a*pi);
const arc=(t,a=0,b=1)=>trace(f=>wall(a+(b-a)*f,t),54);
function base(){
  return shadow(474,507,235,32,.012)+
    path("M338 450L343 497C343 554 557 554 561 497L566 450Z",3.4,"stock")+
    path("M342 483C346 540 560 540 563 483L561 497C557 554 343 554 343 497Z",1.5,"solid")+
    fine(seq(66,(f,i)=>line([348+207*f,464],[348+207*f,490+35*Math.sin(pi*f)**.7+(i%4)*.8],1.1,"hatch")));
}
function shell(){
  const d=trace(t=>wall(1,t))+trace(t=>wall(1-t,1),50,"L")+trace(t=>wall(0,1-t),32,"L")+"Z";
  return path(d,3.6,"stock")+
    detail(path(arc(.08)+trace(f=>wall(1-f,.141),56,"L")+"Z",1.2,"solid")+
      path(arc(.109),1.5,"cut")+path(arc(.176),2.2,"hatch")+
      path(arc(.937),2.1)+path(arc(.962),3.8))+
    fine(seq(44,(s,i)=>{
      const a=.17+s*.76;
      return path(arc(a,.52+.148*Math.cos(s*4)-.007*(i%6),.999),1.35,"hatch")+
             path(arc(a,.003,.17-.09*s+.005*(i%6)),.9,"hatch");
    })+seq(18,(s,i)=>path(arc(.73+.218*s,.162-.002*i,.591+.08*s),.95,"hatch")))+
    detail(seq(24,(s,i)=>{
      const a=.015+.97*s;
      return path(trace(t=>wall(a+.016*Math.sin(t*pi),.19+t*.72)),i%4===1?2.1:1.6);
    }))+
    fine(seq(24,(s,i)=>{
      const a=.015+.97*s;
      const n=i>13||i<4?5:2;
      return seq(n,v=>path(trace(t=>wall(a+.016*Math.sin(t*pi)+.015*v+.003,.24+t*(.657-.055*v))),1-v*.4,"hatch"));
    }));
}
function hollow(uid){
  const e=(x,y,rx,ry,w=2,cls)=>ellipse(x,y,rx,ry,w,cls);
  const rim=e(452,218,311,115,3.7,"stock")+detail(e(452,218,301,107,1.5)+e(452,218,294,101,2.4));
  return rim+`<defs><clipPath id="${uid}-inner"><ellipse cx="452" cy="218" rx="293" ry="100"/></clipPath></defs><g clip-path="url(#${uid}-inner)">`+
    detail(e(452,220,291,103,4,"solid")+e(452,225,289,103,1,"stock"))+
    fine(seq(40,(s,i)=>{
      const rx=295-125*s,cy=217+121*s;
      return path(trace(t=>ring(452,cy,rx,.345*rx,pi*(1+t*(.87-.32*s+.022*(i%5)))),50),1.05,"hatch");
    })+seq(52,(s,i)=>path(trace(t=>ring(452,217+123*t,294-125*t,.348*(294-125*t),pi*(1+s*.32+.02*Math.sin(pi*t)))),i%5===0?1.3:.95,"hatch")))+
    detail(
      path("M158 208 C220 116 661 118 745 209",2,"hatch")+path("M252 313Q438 184 659 317",2.3))+
    fine(seq(30,(s,i)=>line([247+9*i,323],[265+9*i,313-55*Math.sin(pi*s)**.87],1,"hatch")))+"</g>";
}
function stick(a,b){
  const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
  const point=(t,z)=>{const m=between(a,b,t);return [m[0]-z*dy/len,m[1]+z*dx/len];};
  return board([point(0,-3),point(1,-9),point(1,9),point(0,3)],3.1,"stock")+
    detail(board([point(.004,0),point(.997,-2),point(.997,7.5),point(.004,2)],.8,"solid")+
     seq(4,t=>line(point(.82+.014*t,-7),point(.82+.014*t,6.5),1.65,"cut"))+
     line(point(.861,-8),point(.861,8),2.1)+line(point(.886,-8),point(.886,8),2.1))+
    fine(seq(14,t=>line(point(.9+.091*t,-8),point(.9+.091*t,7),1.23,"hatch")));
}
export function bowl(uid="bowl"){
  return frame(base()+shell()+hollow(uid)+stick([122,265],[853,44])+stick([123,274],[874,83]),
    "A fluted porcelain bowl with a narrow foot and two chopsticks across the rim.");
}
