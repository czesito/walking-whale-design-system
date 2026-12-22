// An original open-reel recorder, drawn in the same plate vocabulary as
// the sea section. The tape packs, flanges and level needle move separately.
import {sin,cos,PI,tau,dec,pt,run,path,ellipse,group,tx,shift,line,fill,shape,dash,mark,cross,wrap,curve} from "../first-meeting-04/engrave.mjs";
const polar=(r,t)=>[r*cos(t),r*sin(t)];
const ring=(r,x=0,y=0)=>ellipse(x,y,r);
const arc=(r,t,a,n=46)=>curve(n,f=>polar(r,t+a*f));
const polarTicks=(n,r,length=3,long=7,step=5)=>run(n,i=>{
 const t=tau*i/n;
 return path([polar(r,t),polar(r-(i%step?length:long),t)]);
});
const spin=(degrees,part)=>tx(`rotate(${dec(degrees)})`,part);
const copper=s=>s.replaceAll("<path ",'<path data-cut="flag" ');
const bolt=(x,y,r=6,angle=-24)=>shift(x,y,shape(ring(r),"paper",1.5)+spin(angle,line("M-"+dec(r*.67)+" 0h"+dec(r*1.34),1.9)));
const guide=(x,y,r)=>shift(x,y,shape(ring(r),"ink",1.3)+shape(ring(r*.7),"paper",0)+line(ring(r*.55),1.2,"mid")+bolt(0,0,r*.29));
const spokeWindow="M70 -22Q65 -29 61 -36L87 -108Q94 -119 105 -108A150 150 0 0 1 126 82Q118 94 108 85L62 40Q55 32 64 23Q74 0 70 -22Z";
const three=fn=>run(3,i=>fn(i*120,i));
const open=spokeWindow+snap(spokeWindow,120)+snap(spokeWindow,240);
function snap(d,degrees){
 // Expand the rotated arcs so the cut-outs share an even-odd fill path.
 const a=degrees*PI/180;
 const xy=(x,y)=>pt([x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)]);
 return d.replace(/A150 150 0 0 1 126 82/,"@").replace(/(-?\d+) (-?\d+)/g,(_,x,y)=>xy(+x,+y))
  .replace("@","A150 150 0 0 1 "+xy(126,82));
}
function pack(){
 const bands=run(33,i=>ring(44+i*3.15));
 const sheen=run(17,i=>arc(52+i*5.8,-2.37+i*.005,.42+.12*sin(i*.43),13));
 return fill(ring(150))+line(bands,.82,"paper",.62)+line(sheen,1.3,"paper",.62)+
   line(ring(147),3,"mid")+line(ring(150),1.4);
}
function flange(side){
 const dusk=run(9,i=>arc(162-.96*i,.4+i*.12,1.79+.07*i,50));
 const spoke=three((t,i)=>spin(t,line(run(17,j=>path([[53+j*.65,31+1.9*j],[98-j*.85,92+j*1.65]])),.84,"mid",.88)+
  line("M68 42L107 85 M63 -39L88 -107",1.85)+
  bolt(44,69,5.3,12)+bolt(72,110,4.7,25)+
  (i===1?copper(shape("M60 115l8 13-8 4-6-14z","ink",0)):"")));
 return fill(ring(166)+open,"paper")+line(ring(166),3.1)+
   line(open,2.2)+line(dusk,1,"mid",.68)+line(ring(162)+ring(154),1.3)+
   line(polarTicks(156,162,3.6,7,4),1,"mid",.88)+spoke+
   line(ring(59)+ring(64),1.7)+
   three(t=>spin(t,fill(ellipse(47,0,6.4))+line(ellipse(47,0,9.5),1.2,"mid")))+
   spin(side?31:-11,copper(fill("M-4 -167h8v14h-8Z"))+line("M-3 -151h6",1.3));
}
function spindle(){
 return shape(ring(35),"ink",1.8)+line(ring(31),1.3,"paper")+line(polarTicks(44,31,4,6,4),1.22,"paper")+
  shape(ring(24),"paper",1.1)+fill(ring(18))+line(ring(13),1.45,"paper")+
  three(t=>spin(t,fill("M-3 -8L-3 -21H3L3 -8Z","paper")))+bolt(0,0,7,40);
}
function spool(x,side,amount){
 const r=Math.sqrt(62*62+amount*(149*149-62*62));
 return shift(x,187,line(ring(174),1,"mid",.8)+dash(ring(181),1.3,"mid","3 8")+
  shape(ring(170),"paper",1.6)+line(arc(168,.22,2.28),2.6,"mid")+
  line(run(28,i=>{const y=8*(i-14);const h=Math.sqrt(152*152-y*y);return path([[-h,y],[h,y]]);}),.8,"mid",.37)+
  group(`data-pack="${side}" transform="scale(${r/150})"`,pack())+shift(-x,-187,leader(side))+
  group(`data-spool="${side}" transform="rotate(${side?-21:24})"`,flange(side))+spindle());
}
function readout(){
 const meter=shift(430,201,
  line("M-41 -55V-88L-30 -92H30L41 -88V-55M-34 -39H34",1.5,"mid")+
  line(arc(78,-2.05,.96,24)+arc(87,-2.05,.96,24),1.35)+
  line(run(17,i=>path([polar(87,-2.05+.06*i),polar(i%4?82:78,-2.05+.06*i)])),1.4)+
  copper(line(arc(87,-1.33,.24,8),3.6))+
  group('data-needle="" transform="rotate(-12)"',copper(line("M0 0V-75",2.6)))+
  guide(0,0,10));
 const counter=shift(430,273,shape("M-51 -20h102v40H-51Z","ink",0)+mark(0,7,"0 1 2 7",19,"paper").replace("<text ",'<text data-counter="" ')+
  line("M-53 -25h106M-53 25h106",1.4,"mid"));
 const spine=shift(430,64,line(run(11,i=>path([[i*5-25,5*Math.sin(i*1.73)],[i*5-25,14-5*Math.sin(i*1.4)]])),2.6,"mid"));
 return meter+counter+spine;
}
function bridge(){
 const capstan=shift(430,379,
  shape("M-128 -30H128L146 -13V18H-146V-13Z","paper",2)+
  shape("M-91 -6h182v40H-91Z","paper",1.6)+
  line(run(36,j=>`M${-68+4*j} 1v17`),1.4,"mid")+
  line("M-94 25H94M-146 22H-90M90 22H146",1.7)+
  bolt(-113,-4,7)+bolt(113,-4,7)+bolt(-81,14,4.8)+bolt(81,14,4.8)+
  shape("M-34 -45h68v24h-68Z","ink",0)+line("M-23 -34h46",1.45,"paper")+
  copper(fill("M-4 -39h8v10h-8Z")));
 return capstan+line("M122 382Q148 404 265 403H283M577 403H595Q714 404 738 382",2.4)+
  copper(line("M124 386Q148 408 264 407M596 407Q711 408 736 386",2.3))+
  guide(130,368,18)+guide(730,368,18)+guide(263,388,15)+guide(597,388,15)+
  guide(284,357,10)+guide(576,357,10)+
  line("M323 332h45l12 -15h100l12 15h45M281 409h44m210 0h44",1.5,"mid")+
  dash("M31 372H97M763 372h66",1.4,"mid","3 6")+
  cross(23,372,6)+cross(837,372,6);
}
const leader=side=>line(side?"M728 158L746 369":"M77 180L112 369",3.3,"ink",1,` data-leader="${side}"`);
export const recorder=wrap(
 cross(24,26,6)+cross(836,26,6)+
 line("M27 129V86L74 39H104M756 39H786L833 86V129",1.5,"mid")+
 readout()+spool(218,0,.84)+spool(642,1,.16)+bridge(),
 "Two spools of interview tape threaded through the reading head.","0 0 860 430",' data-recorder=""')
 .replace('class="ww-print"','class="ww-print ww-copper"');
export function trace(){
 const count=192;
 return wrap(line(run(count,i=>{
  const x=1+i*4;
  const y=1.15+Math.abs(7*sin(i*.21)+12*sin(i*.07+.4)+9*cos(i*.12))*(.21+.8*Math.pow(Math.abs(sin(i*12.23218)),2));
  return path([[x,32-y],[x,32+y]]);
 }),2.03,"mid",.83)+line("M0 32H768",1.1,"mid")+
 group('data-gate=""',copper(line("M0 1V63",3.5)+fill("M-5 0h10L0 7Z"))),
 "Index of three excerpts.","0 0 768 64").replace('class="ww-print"','class="ww-print ww-copper"');
}
