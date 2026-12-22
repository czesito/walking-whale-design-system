import {sin,cos,sqrt,abs,pow,min,max,PI,tau,round,dec,pt,run,sample,loop,path,ellipse,group,tx,shift,line,fill,shape,dash,mark,curve,pass,cross,tag,fit,wrap} from "./engrave.mjs";
const arc=(a,r,x=0,y=0)=>[x+r*cos(a),y+r*sin(a)];
const rosette=(arms,dots,fn)=>curve(dots,t=>arc(t*tau,fn(t*tau*arms,t*tau)));
function ticket(){
 const cut="M-297-124H297V-94Q277-94 277-74Q277-54 297-54V-20Q277-20 277 0Q277 20 297 20V54Q277 54 277 74Q277 94 297 94V124H-297V94Q-277 94-277 74Q-277 54-297 54V20Q-277 20-277 0Q-277-20-297-20V-54Q-277-54-277-74Q-277-94-297-94Z";
 const edge="M-266-110H261V110H-266Z";
 const guide=run(7,i=>ellipse(105,-103+34*i,3.2));
 let s=shift(5,7,shape(cut,"ink"))+shape(cut,"paper",3);
 s+=line(edge,1.75)+line("M-260-104H255V104H-260Z",.95)+fill(guide,"mid");
 s+=line("M-253-60H89M-253 60H89M118-60H249M118 60H249",1.8);
 const spiral=run(13,i=>rosette(14,175,(a,b)=>57+2.72*i+10*cos(a+i*.148)+3*sin(2*a)));
 s+=fit(-168,0,.88,fill(ellipse(0,0,99),"ink")+line(spiral,.89,"paper",.98)+
  shape(ellipse(0,0,46),"paper",3)+mark(0,18,"01",52,"ink","initial"));
 s+=mark(4,-75,"CLUB   /   07",14,"mid")+mark(7,-9,"Friday",42,"ink","initial")+
  mark(7,31,"18:00",31)+mark(5,90,"SWIM · A",17)+mark(185,-76,"No. 381",16);
 const bars=run(28,i=>path([[129+4*i,-43],[129+4*i,43]]));
 s+=line(bars,1.7)+line(run(12,i=>path([[129+8.4*i,-43],[129+8.4*i,43]])),3.6);
 s+=mark(184,90,"ADMIT ONE",18);
 return tx("rotate(-13)",s);
}
function gearPath(teeth,r){
 const tooth=(i,a,s)=>arc(tau*(i+a)/teeth,r*s);
 const outline=Array.from({length:teeth},(_,i)=>[tooth(i,-.48,.89),tooth(i,-.28,.895),tooth(i,-.175,1),tooth(i,.18,1),tooth(i,.29,.895)]).flat();
 const holes=run(6,i=>{
  const a=tau*i/6;
  return loop([...sample(16,t=>arc(a+.118+.79*t,r*.726)),...sample(9,t=>arc(a+.817-.61*t,r*.29))]);
 });
 return loop(outline)+holes+ellipse(0,0,r*.123);
}
function rotor(n,r,offset,reverse){
 const g=gearPath(n,r);
 const body=run(4,j=>shift(0,12-j*3,fill(g,"ink")))+shape(g,reverse?"mid":"paper",2.5);
 const ticks=run(n*3,i=>path([arc(i*tau/(n*3),r*.806),arc(i*tau/(n*3),i%3===0?r*.88:r*.838)]));
 const pattern=line(ellipse(0,0,r*.767)+ellipse(0,0,r*.866)+ellipse(0,0,r*.22),1.23,reverse?"paper":"mid")+
  line(ellipse(0,0,r*.245)+ellipse(0,0,r*.169),2.1,reverse?"paper":"ink")+
  line(ticks,1.25,reverse?"paper":"mid");
 const bolts=run(6,i=>shape(ellipse(...arc(i*tau/6,r*.53),r*.041),"paper",1.85));
 return tx(`rotate(${offset})`,body+pattern+bolts);
}
function works(){
 let s=dash("M-346 83L335-98M-98-183V206M134-214V186",1,"mid","10 7");
 s+=shift(-109,20,rotor(29,194,11,false));
 s+=shift(171,-61,rotor(17,113,1.2,true));
 s+=shift(179,118,rotor(12,78,13,false));
 s+=cross(-109,20,14)+cross(171,-61,8)+cross(179,118,6);
 return s;
}
function tape(){
 const cut=run(3,i=>{
  const a=tau*i/3;
  return loop([...sample(26,t=>arc(a+.131+t*1.75,134)),...sample(12,t=>arc(a+1.704-t*1.359,56))]);
 });
 const body=ellipse(0,0,198)+cut+ellipse(0,0,26);
 const film=fill(ellipse(0,0,177),"ink")+line(run(28,i=>ellipse(0,0,51+i*4.5)),1.46,"paper",.8);
 const disc=shift(-82,0,shift(6,8,fill(body,"ink"))+film+shape(body,"paper",3)+
   line(ellipse(0,0,188)+ellipse(0,0,147),2,"mid")+
   line(run(90,i=>path([arc(i*tau/90,160),arc(i*tau/90,i%5?167:176)])),1.9,"mid")+
   shape(ellipse(0,0,42),"paper")+shape(ellipse(0,0,26),"ink")+fill(ellipse(0,0,10),"paper")+
   run(3,i=>shape(ellipse(...arc(i*tau/3,100),8),"paper",2.5)));
 const ribbon=run(6,i=>`M-106 ${149+3*i}C200 ${191+3*i} 119 ${-56+3*i} 329 ${-37+3*i}`);
 const track=run(33,i=>{
  const x=136+i*6;
  const y=6+abs(sin(i*.54)+.79*sin(i*1.6))*39*max(0,sin(i*PI/32));
  return path([[x,-99-y],[x,-99+y]]);
 });
 return line(ribbon,1.7)+line(track,2.8,"mid")+disc;
}
function chip(){
 let pins="",blades="",leads="";
 for(let i=0;i<15;i++){
  const x=-123.2+i*17.6;
  pins+=loop([[x-5,-154],[x+5,-154],[x+5,-217],[x-5,-217]]);
  blades+=path([[x-3,-178],[x-3,-210]]);
  leads+=path([[x,-159],[x,-131],[x*.496,-72],[x*.496,-64]]);
 }
 const banks=run(4,i=>tx("rotate("+i*90+")",shape(pins,"paper",1.6)+line(blades,2,"mid")));
 let s=banks+shape("M-168-168H121L168-121V168H-168Z","ink",2.65);
 s+=run(4,i=>tx("rotate("+i*90+")",line(leads,1.22,"paper",.95)+
    fill(run(12,j=>ellipse(j*20-115,-147,2.35)),"paper")));
 s+=shape("M-66-66H66V66H-66Z","paper",3,"mid")+
   line("M-55-55H55V55H-55Z",2)+
   line(run(7,i=>path([[i*16-48,-51],[i*16-48,50]])),5.4)+
   line(run(5,i=>path([[-51,i*23-46],[49,i*23-46]])),2,"paper");
 s+=fill(ellipse(-145,141,11),"paper");
 return tx("matrix(1.11 .43 -.87 .58 0 0)",shift(0,16,fill("M-168-168H121L168-121V168H-168Z","ink"))+
 shift(0,11,line("M168-122V168H-168",3.5,"paper"))+s);
}
function seal(){
 const d=run(29,i=>rosette(15,255,(a,b)=>106+2.09*i+37*sin(a+i*.147)+9*cos(b*6+.45*i)));
 const ink=run(20,i=>rosette(9,135,a=>52+2.06*i+21*sin(a+i*.25)));
 const frame="M-182-225H182V225H-182Z";
 let s=shift(0,0,shape(frame,"paper",2.4)+
  line("M-163-202H163V202H-163Z",1,"mid")+
  line("M-131-211H-29 M27-211H131 M-131 211H-29 M27 211H131",1.8)+mark(0,-207,"03",14));
 s+=shift(-153,-192,cross(0,0))+shift(153,192,cross(0,0));
 s+=fit(0,0,.742,line(d,1.55,"ink",.94)+line(ink,1.65,"mid"))+
  line(ellipse(0,0,44),1.3)+fill(ellipse(0,0,18),"mid");
 const loupe=shift(129,11,tx("rotate(-38)",line("M0 84V195",18)+line("M0 111V195",32)+
   line("M-4 113V194",2.2,"paper")+
   shape(ellipse(0,0,98),"paper",8)+line(ellipse(0,0,88),2)+
   line(run(14,i=>rosette(6,126,a=>41+1.93*i+19*sin(a+i*.33))),1.7,"mid")));
 return tx("rotate(-12)",s+loupe);
}
export const objects=[ticket,works,tape,chip,seal];
export const objectNames=["A numbered swimming class ticket with a perforated stub","An exploded gear train with three interlocking wheels","A reel of audio tape unrolling into a recorded waveform","A lead frame and the circuit at its center","A loupe over a guilloche design proof"];
export function object(i){
 const k=[.98,.98,.98,.88,.848][i];
 return wrap(fit(397,255,k,objects[i]()),objectNames[i],"0 0 800 520");
}
