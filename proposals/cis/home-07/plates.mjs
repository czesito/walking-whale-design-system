// Six original section illustrations at index scale, and three continuous
// borders. The same whale drawing is also used in the service cross section.
import {sin,cos,PI,tau,group,tx,shift,shape,ellipse,loop,line,path,fill,fit,run,curve,wrap} from "../first-meeting-04/engrave.mjs";
import {blueWhale} from "../home-06/column.mjs";
const small=(s)=>wrap(s,"Section drawing","0 0 256 92");
function layers(){
 let s="";
 for(let j=2;j>=0;j--){
  const y=5+j*22;
  const p=(x,h)=>[123+x*97-h*99,y+15*x+19*h];
  s+=shape(loop([p(0,0),p(1,0),p(1,1),p(0,1)]),"paper",1.56)+line(run(11,i=>curve(22,x=>{
   const q=p(x,(i+1)/12);
   return [q[0],q[1]+((j+1)*1.95)*sin(PI*x)*sin((i+1)*PI/12)*cos(x*14+i*.32)];
  })),1.18,j?"ink":"mid");
 }
 return s+line("M129 6V30 M96 24L129 5L154 27 M118 29L142 31",1.6)+fill("M128 4V25L107 22Z");
}
function talk(){
 return run(2,i=>line(run(17,j=>curve(50,t=>[6+t*244,
  46+(2*i-1)*(24*sin(t*tau)+7*sin(t*tau*2+j*.06))+(j-8)*1.92*sin(PI*t)])),1.05,i?"mid":"ink",.9))+
  shape(ellipse(128,46,6),"paper",1.5)+fill(ellipse(128,46,2.4));
}
function fieldbook(){
 let s="";
 for(let i=0;i<3;i++){
  const x=24+69*i,y=i===1?9:24,k=i===1?15:-15;
  s+=shape(loop([[x,y],[x+69,y+k],[x+69,68+k+y],[x,y+68]]),"paper",1.58);
  s+=line(run(10,j=>curve(27,t=>[x+69*t,y+k*t+28+9*cos((i+t)*5+j*.22)+j*2.48])),1.3,i===1?"ink":"mid");
 }
 return s+line("M8 62H29L60 42M163 39L187 7H241",1.2)+fill(ellipse(60,42,3)+ellipse(163,39,3));
}
function coil(){
 const turn=4.95*PI;
 const r=t=>54*Math.exp(.187*(t-turn));
 const pt=t=>[123+r(t)*cos(t+.58),54+.92*r(t)*sin(t+.58)];
 const spiral=curve(136,t=>pt(turn*t));
 let s=shape(spiral+"L149 68L139 80L127 73Z","paper",1.85);
 for(let i=0;i<49;i++){
  const a=turn-i*.24;
  s+=line(curve(14,u=>{
   const p=pt(a-.14*sin(u*PI)),q=pt(a-tau-.1*sin(u*PI));
   return [p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u];
  }),1.12,i%4?"mid":"ink");
 }
 return s+line(spiral,1.88)+line(run(6,i=>`M140 ${68+i*1.74}q27 ${-13+i*2} 56 ${-8+i*2}`),1.06);
}
function companion(){
 // An orthographic impression of the guide at rest.
 return run(36,j=>{
  const latitude=((j+.5)/36-.5)*PI,shear=.54*cos(latitude*2.52)+.64;
  return line(curve(48,u=>{
   const x=cos(latitude)*cos(tau*u),z=cos(latitude)*sin(tau*u);
   const y=sin(latitude)*cos(shear)+z*sin(shear);
   return [128+42*(x*cos(.53)-y*sin(.53)),46+42*(y*cos(.53)+x*sin(.53))];
  }),1.1,j<19?"mid":"ink",.64);
 });
}
export const vignettes=[fit(10,10,.278,blueWhale()),layers(),talk(),fieldbook(),coil(),companion()].map(small);

const field=(s,box)=>wrap(s,"",box,' preserveAspectRatio="none"').replace('role="img" aria-label=""','aria-hidden="true"');
export function edge(){
 const arc=(a,t)=>68-38*Math.exp(-(((t-.29-a*.12)/.16)**2))-25*Math.exp(-(((t-.79+.17*a)/.113)**2))+7*sin(14*t+2*a)-17*a;
 const f=a=>curve(74,t=>[arc(a,t),820*t]);
 const face=fill(f(.98)+"L97 820L97 0Z","paper");
 return field(face+run(22,j=>line(f(j/22),j%5?.85:1.4,j%4?"mid":"ink",.22+j*.018)),"0 0 94 820");
}
export function water(){
 const f=j=>curve(76,t=>[580*t,52+15*sin(7.5*t-1.6+.049*j)+.67*j+6*cos(t*14+j*.113)]);
 return field(fill(f(1)+"L580 115H0Z","paper")+
  run(26,j=>line(f(j),j%4?.91:1.3,j%7?"mid":"ink",.54)),"0 0 580 115");
}
export function soundings(){
 let art="";
 for(let i=0;i<28;i++){
  const f=curve(38,t=>[t*160,27+i*1.19+11*sin(t*6-i*.061)+2.9*cos(t*11+i*.126)]);
  art+=line(f,1,i%3?"mid":"ink",.74-.015*i);
 }
 art+=line("M32 29H90L82 36H49Z M62 27V3L80 26Z M59 11L46 26H59Z",1.36);

 for(let i=0;i<18;i++){
  const x=62+((17*i)%77),y=168+.39*x+8*cos(i*3.88);
  art+=shift(x,y,fill("M-4 0Q0-3 3 0L6-2V2L3 0Q0 3-4 0Z","mid"));
 }
 for(let i=0;i<32;i++){
  art+=line(curve(60,t=>[160*t,540+i*.071-(91-i*2.38)*(.68+.35*cos(8*t+i*.1)+.19*sin(12*t+.11*i)+.04*sin(t*36))]),1.2,i%5?"mid":"ink",.84);
 }
 art+=line(run(90,i=>"M"+(i%5===0?"164":"171")+" "+(3+6*i)+"H178"),1,"mid",.8);
 return field(art,"0 0 180 546")+`<div data-baleen>${vignettes[0]}</div>`;
}
