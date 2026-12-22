// An exploded sea drawn in the same orthographic projection at all depths.
// Z points down. The four plumb lines remain fixed while the plates separate.
import {sin,cos,PI,run,loop,path,group,tx,shift,line,fill,shape,dash,curve,ellipse,cross,fit,wrap} from "../first-meeting-04/engrave.mjs";
const p=(x,y,z=0)=>[328+.94*x-.772*y,87+.271*x+.331*y+z];
const w=460,h=303;
const band=(a,b,n=40)=>loop([...Array.from({length:n+1},(_,i)=>a(i/n)),...Array.from({length:n+1},(_,i)=>b(1-i/n))]);
const peak=(x,y,a,b,c,d)=>Math.exp(-(((x-a)/c)**2+((y-b)/d)**2));
const ridge=(x,y)=>3.85*sin(y*.23+sin(x*.055)+x*.061)+1.61*sin(x*.19-y*.1+sin(y*.07))+.83*cos(x*.37+y*.091)+
  1.66*sin(x*.048-y*.13)-14*peak(x,y,341,215,89,43)-10*peak(x,y,56,117,83,37);
const deck=(x,y)=>p(x,y,ridge(x,y));
const from=(x,y)=>p(x,y,30);
function sailboat(){
 const hull="M-72 5Q-24 19 75 10Q65 22 42 24L-39 19L-63 15Z";
 const sail="M-5-85L-6 0L52 4Q21-18-5-85Z";
 const jib="M-15-69Q-27-29-59 0L-14-1Z";
 return line("M-11 13V-100M-62 5L-10-96L61 12M-15-9H15",1.5)+
  shape(sail,"ink",1.8)+line(run(12,i=>`M${-2+i*.03} ${-61+5*i}Q${4+i*1.8} ${-46+i*4} ${10+2.45*i} ${-36+3.14*i}`),.97,"paper",.62)+
  shape(jib,"paper",2.2)+line("M-17-51V-9L-44-6",1.5)+fill("M-11-99L-38-94L-11-90Z","ink")+
  shape("M-35 12L-23 3H13L29 15Z","paper",1.8)+line("M-22 8H7",3)+shape(hull,"ink",1.7)+
  line("M-53 12Q7 22 65 16",1.55,"paper");
}
function surface(){
 const right=band(t=>deck(w,t*h),t=>from(w,t*h),82);
 const front=band(t=>deck(t*w,h),t=>from(t*w,h),115);
 let art=shape(right,"ink",2)+line(run(64,i=>path([deck(w,i*h/64),from(w,i*h/64)])),1,"paper",.69)+
  shape(front,"paper",2.1)+line(run(9,i=>curve(105,u=>p(w*u,h,ridge(w*u,h)+(30-ridge(w*u,h))*(i+1)*.095))),1.05,"mid");
 const rim=loop([...Array.from({length:121},(_,i)=>deck(i*w/120,0)),...Array.from({length:81},(_,i)=>deck(w,i*h/80)),
  ...Array.from({length:121},(_,i)=>deck(w-i*w/120,h)),...Array.from({length:81},(_,i)=>deck(0,h-i*h/80))]);
 art+=shape(rim,"ink",2.4);
 let crest="",trough="",glints="";
 for(let j=0;j<82;j++){
  const y=h*(j+.54)/82;
  for(let i=0;i<6;i++){
   const x=(i+.021)*w/6,d=x=>p(x,y,ridge(x,y));
   const q=sin(x*.019-y*.182)+.55*sin(.18*y+.04*x)+.29*cos(.12*y);
   const part=curve(17,u=>d(x+u*(w/6-3)));
   if(q>.51)crest+=part;else trough+=part;
   if(q>.2||sin(i*45+j*3.5)>.67){
    const start=x+6+20*(1+sin(i*5.6-y*.083));
    glints+=curve(6,u=>d(start+u*(11+9*cos(y*2.61))));
   }
  }
 }
 art+=line(trough,1.04,"paper",.52)+line(crest,1.32,"paper",.95)+group('data-sheen=""',line(glints,2.18,"paper"));
 // A sailing boat and its wake give the section a human scale.
 const [bx,by]=p(181,137,-17);
 art+=shift(bx,by,line(run(7,j=>`M${-54+j*4} ${14+j*1.8}Q${-106+j*5} ${9+j*1.6} ${-138+j*10} ${2+j*2.7}`),1.5,"paper")+
   run(4,j=>line(ellipse(0,18,61+j*9,4+j*3.5),j<3?2:1,"paper",.92))+
   group('data-sail=""',sailboat()));
 art+=line("M488 76q8-5 16 5q10-4 18 6M524 63q7-3 12 3q8 0 12 6M561 82q7-3 12 4q8-2 11 5",1.95);
 return art;
}

// A long, low rostrum, a slight dip in the back, and a raised fluke.
// The ventral pleats and the small dorsal fin are separate impressions.
export function blueWhale(){
 const silhouette="M25 152C34 123 92 114 167 96C231 80 286 66 379 80C442 87 481 96 537 94Q562 92 575 79Q582 76 580 87L576 93C635 93 691 65 721 25L744 29C709 117 633 136 568 157C472 189 394 229 250 229C166 229 88 219 42 186Q20 170 25 152Z";
 const jaw="M26 157C80 169 126 149 177 150C230 151 249 174 289 171C353 167 401 149 441 153C374 212 267 237 159 221C85 213 29 188 18 164Q15 154 26 157Z";
 const fluke="M716 37C688 32 641 26 606-25C674-11 694-42 725 10L733 19C765-31 802-25 844-29C818-2 798 28 742 36L735 45";
 const wing="M316 175C366 190 392 224 460 243L505 259Q507 268 477 267C418 266 348 238 304 200";
 let s=shape("M192 199Q221 232 267 258Q269 267 257 263Q200 246 155 210Z","ink")+
  shape(silhouette,"ink",3.3)+fill(fluke)+line(fluke,2.8);
 s+=line(run(14,i=>`M${623+i*3.9} ${-17+i*3.45}Q${697+i*.52} ${-16+i*4} ${721+i*.54} ${19+i*1.31}`),1.38,"paper",.83)+
  line(run(13,i=>`M${737+i*.45} ${20+i*1.32}Q${772+i*3} ${-19+i*3} ${833-i*3} ${-26+i*3}`),1.22,"paper",.8);
 s+=line(run(9,i=>`M${66+i*9} ${142+2*i}C262 ${71+4*i} 304 ${65+4.7*i} 483 ${100+3.6*i}Q650 ${127+1.2*i} ${705+i*2} ${55+i*1.4}`),1.17,"paper",.49);
 let dots="";
 for(let j=0;j<132;j++){
  const x=86+(j*83)%463,level=sin(j*54.6)+.52*cos(j*2.4);
  const y=140+11*level+8*cos(.035*x)+4*sin(.07*j);
  dots+=ellipse(x,y,1.75+cos(j*3.5),.86+.4*sin(j*3.05));
 }
 s+=fill(dots,"paper",.72)+shape(jaw,"paper",2.25)+
  line(run(12,i=>`M${27+i*5.4} ${164+i*2.09}C${82+i*2} ${186+i*2.5} ${136+i*2} ${119+i*8} ${261+i*6} ${173+i*4.18}`),1.42,"ink",.94)+
  line(run(6,i=>`M${457+i*28} ${172-i*9}Q${558+i*12} ${155-i*5} ${657+i*6} ${106-i*6}`),1.3,"paper",.87);
 s+=fill(wing)+line(wing,5.4,"paper")+line(wing,2.46)+
  line(run(6,i=>`M${323+i*3} ${189+i*4}Q400 ${243+i*3} ${477-i*4} ${259+i*.52}`),1.43,"paper",.69);
 return s+shape(ellipse(248,149,6.5,5.2),"paper",2.5)+fill(ellipse(249,149,2.9))+
  line("M243 140Q253 135 259 146M168 102Q181 96 199 96",2.1,"paper");
}
const fish="M-13 0Q-2-7 10 0L15-4L14 5L10 1Q-3 6-13 0Z";
function currents(){
 const rim=loop([[0,0],[w,0],[w,h],[0,h]].map(([x,y])=>p(x,y,6)));
 let s=dash(rim,1.36,"ink","9 6");
 for(let i=0;i<23;i++){
  const j=i/22;
  const flow=curve(82,u=>p(435*(1-u)+12,8+280*j+18*sin(u*6+j*2.85)*sin(PI*u),14+17*sin(2*PI*u+j*2)*sin(PI*u)));
  s+=line(flow,1.05,"mid",.46);
 }
 s+=group('data-shoal=""',run(22,i=>{
  const x=161+(i*31)%138+22*cos(i*3.9),y=104+sin(i*27)*16+(i*7%21)-.22*(x-162);
  return fit(x,y,.35+(i%5)*.087,tx("rotate(-10)",fill(fish)));
 }));
 s+=group('data-swimmer=""',fit(138,138,.637,blueWhale()));
 s+=line(run(13,i=>ellipse(513+(i*47%109),213+19*cos(i*1.93)-i*.72,1.4+i%3)),1.13,"ink",.56);
 s+=group('data-school=""',run(12,i=>fit(542+(i*53%86),170+14*cos(i*22)+(i*3%19),.4+(i%4)*.071,tx("rotate(171)",fill(fish)))));
 return s;
}
function floor(){
 const bed=(x,y)=>13-108*peak(x,y,390,216,95,74)-86*peak(x,y,286,151,69,47)-66*peak(x,y,77,226,107,58)-
  35*peak(x,y,165,106,69,40)+4.2*sin(.058*x+.072*y)+2.7*cos(.091*x-.046*y)+1.35*sin(.23*x-.11*y);
 const edge=(x,y)=>p(x,y,bed(x,y));
 const face=band(t=>edge(w*t,h),t=>p(w*t,h,58),142);
 const side=band(t=>edge(w,t*h),t=>p(w,t*h,58),96);
 let s=shape(face,"paper",2.3)+shape(side,"ink",2.2);
 for(let i=1;i<12;i++){
  const d=i/12;
  const section=(x,y)=>p(x,y,(1-d)*bed(x,y)+d*58+3*sin(x*.036+i*.15)*sin(PI*d));
  s+=line(curve(113,t=>section(t*w,h)),i%4===1?1.68:1.06,"mid",.92)+line(curve(92,t=>section(w,t*h)),1.03,"paper",.74);
 }
 s+=line(run(40,j=>path([edge(w,j*h/40),p(w,j*h/40,57)])),.64,"paper",.63);
 // Draw from the rear edge to the foreground. Strip fills clip distant
 // contours behind the ridges without a bitmap or a depth texture.
 const N=54,n=89;
 for(let i=0;i<N;i++){
  const y=h*i/N,yn=h*(i+1)/N;
  const section=band(u=>edge(u*w,y),u=>edge(u*w,yn),n);
  s+=fill(section,"paper");
  s+=line(curve(n,u=>edge(u*w,yn)),i%5===0?2.1:1.31,"ink",.95);
  let hatch="";
  for(let j=0;j<88;j++){
   const x=w*j/88,d=bed(x+4,y)-bed(x,y);
   if(d>1.1||j%5===0)hatch+=path([edge(x,y),edge(x,yn)]);
  }
  s+=line(hatch,.84,"mid",.94);
 }
 for(const x of [0,w])s+=line(curve(90,u=>edge(x,u*h)),2.1);
 s+=line(curve(100,u=>edge(u*w,0)),2);
 for(const [x,y] of [[103,87],[312,237],[404,89]]){
  const [u,v]=edge(x,y);
  s+=shift(u,v,line(ellipse(0,0,19,8),1.25)+shape(ellipse(0,0,7,3.6),"ink")+
   line("M0 0V-44",4,"paper")+line("M0 0V-44",1.6)+shape(ellipse(0,-44,3.6),"ink"));
 }
 return s;
}
const anchor=(point,y,n)=>group('data-station="'+n+'"',line(path([point,[707,y],[792,y]]),6,"paper")+line(path([point,[707,y],[792,y]]),1.56)+shape(ellipse(...point,6.4),"ink",2.5,"paper"));
export const depths=[0,215,433];
export function seaColumn(){
 let art="";
 for(const [x,y] of [[0,0],[0,h],[w,0],[w,h]]){
  const bottom=p(x,y,505);
  art+=dash(path([p(x,y,-5),bottom]),1.56,"mid","4 7")+cross(...bottom,5);
 }
 for(const [i,ink,point,y] of [[2,floor,[565,640],674],[1,currents,[527,432],408],[0,surface,[584,197],133]]){
  art+=group('data-slice="'+i+'"',shift(0,depths[i],ink())+anchor(point,y,i));
 }
 return wrap(art,"Three sections of the same sea. Sailboat at the surface, whale and currents below, and the seabed in relief.","0 0 850 840");
}
