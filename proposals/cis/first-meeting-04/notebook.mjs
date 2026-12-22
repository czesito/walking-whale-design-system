import {sin,cos,sqrt,abs,pow,min,max,PI,tau,round,dec,pt,run,sample,loop,path,ellipse,group,tx,shift,line,fill,shape,dash,mark,curve,pass,cross,tag,fit,wrap} from "./engrave.mjs";
import {objects} from "./objects.mjs";
const pen=()=>{
 const casing="M-8-131H8Q14-114 10-15L7 114H-7L-10-15Q-14-114-8-131Z";
 return shape(casing,"ink",2)+line("M-5-122V-14L-4 108 M4-122V-88 M-9-62H9 M-9-57H9",1.6,"paper")+
  shape("M-8 113Q-8 126-13 131L0 172L13 131Q8 123 8 113Z","paper",2.5)+
  line("M0 171V141",1.7)+fill(ellipse(0,136,3.65))+
  line("M-7 120H7M-6 124H6M-9 131L-4 149",1.7);
};
const left="M389 117Q346 92 104 84V408Q337 402 389 436Z";
const right="M391 117Q456 87 689 83V407Q453 408 391 436Z";
function pencilLine(x,y,len,tone,seed){
 const d=curve(51,t=>[x+t*len,y+1.9*sin(t*27+seed)*cos(t*27.4+seed*.6)+.92*sin(t*93+seed*2)]);
 return line(d,1.82,tone);
}
export function book(stage=0){
 const notes=[
  ["A last place","Friday, 6 pm","One place left."],
  ["The hold","One exception","Ask the desk first."],
  ["A small test","One session","Show the hold."]
 ];
 const [title,chapter,note]=notes[stage];
 const back="M77 82Q228 87 384 104Q520 75 713 77V427Q451 425 396 455H379Q220 412 77 426Z";
 let s=shape(back,"ink",2.8);
 for(let j=4;j>=0;j--)s+=shift(0,3.5*j,shape(left+right,"paper",1.36));
 s+=line("M117 99Q343 104 374 128V414Q307 391 118 399ZM403 128Q505 92 676 96V393Q486 395 403 415Z",1.06,"mid");
 s+=line(run(14,j=>`M${pt([365+j*3.6,128-7*sin(j*.1999)])}l0 ${283+12*sin(j*.232)}`),1.12,"mid",.64);
 s+=fill("M621 88L648 86V173L634 161L621 175Z","mid");
 s+=run(5,i=>`${line(`M365 ${151+i*58}q23 -19 52 -1`,5.2)}${line(`M366 ${150+i*58}q23 -19 48 -1`,1.9,"paper")}`);
 s+=mark(151,149,"0"+(stage+1)+"   /   FIELD NOTES",13,"mid","number","start");
 s+=mark(151,201,title,29,"ink","initial","start");
 s+=line("M150 221H174 M183 221H329",1.52,"mid");
 s+=mark(151,262,chapter,18,"ink","initial","start");
 s+=mark(151,304,note,19,"ink","initial","start");
 s+=group("data-pass=\"shade\"",pencilLine(150,332,133,"mid",stage)+pencilLine(150,346,167,"ink",stage+2)+pencilLine(151,360,74,"mid",stage+1));
 const subject=stage===0?fit(541,247,.34,objects[0]()):stage===1?fit(539,246,.318,objects[1]()):schedule();
 s+=subject+cross(441,158)+cross(638,340);
 s+=tx("translate(711 280) rotate(18)",pen());
 return wrap(tx("rotate(-5 400 256)",s),"A working notebook open to "+title+". "+note,"0 0 800 520");
}
function schedule(){
 let s=shape("M451 170H631V310H451Z","paper",2.4);
 s+=line("M451 201H631 M451 235H631 M451 269H631",1.8);
 s+=line(run(4,i=>`M${468+i*45} 160v22`),6.8);
 s+=mark(466,226,"18:00",16,"ink","number","start")+mark(466,257,"18:30",16,"ink","number","start")+mark(466,294,"19:00",16,"ink","number","start");
 s+=fill("M540 209H617V229H540Z","mid")+mark(578,224,"Held",16,"paper")+
    line("M538 246H576M538 286H585",1.7,"mid");
 s+=line("M530 219C536 193 641 194 638 221Q636 248 534 236Q514 233 530 211",2.2);
 return s;
}
// Two paths are kept separate until both roles have a reason to meet.
export function meeting(){
 let s="";
 const fy=(t,i,k)=>{
  const u=i/16-1;
  const center=.37+.22*cos(t*tau*1.44);
  const span=18+55*(.5+.5*sin(8*t+1.34));
  const bend=sin(6.41*t+.54)*118+.024*i*i;
  return 219+u*span+k*(bend+center*16)+19*sin(t*9+u*1.6);
 };
 for(const k of [-1,1]){
  const lines=run(33,i=>curve(90,t=>[55+t*687,fy(t,i,k)]));
  s+=line(lines,1.39,k===1?"mid":"ink",.94);
 }
 for(const i of [0,1,2]){
  const t=[.103,.43,.84][i],x=55+t*687,y=fy(t,16,i===0?1:-1);
  s+=tag(i===0?241:i===1?443:717,i===1?51:449,i+1,[x,y],[x+(i===0?63:0),i===1?51:449]);
 }
 return wrap(s,"Two sets of lines follow the partner and Walking Whale through a first conversation.","0 0 800 510");
}
