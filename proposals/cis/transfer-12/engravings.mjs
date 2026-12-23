// An exploded set of index leaves. The register marks stay in the plate
// when three actual records replace the specimen in the reading room.
import {tx,group,line,shape,fill,shift,mark,run,curve,ellipse,sin,cos,path,loop,wrap,dash} from "../first-meeting-04/engrave.mjs";
const plate=(s,label,view)=>wrap(s,label,view).replace('class="ww-print"','class="ww-print ww-copper" data-ground="paper"');
const cu=s=>s.replaceAll("<path ",'<path data-cut="flag" ');
const rect=(x,y,w,h)=>`M${x} ${y}h${w}v${h}h-${w}Z`;
function file(i,letter){
 const w=354,l=14+i*108;
 const edge=`M0 0H${l}v-28h93V0H${w}v225H0Z`;
 let s=shape(edge,"paper",2.2)+shape(rect(l,-28,93,28),"paper",1.4)+
    line(rect(12,13,w-24,196),1.3,"mid")+
    mark(l+47,-8,letter,17,"ink","number")+mark(26,41,["I","II","III"][i],15);
 s+=line("M46 35H327",1,"mid")+line(run(34,j=>`M${20+9.4*j} 17v${j%5?4:9}`),.88);
 if(i===0){
  s+=line(run(25,n=>curve(46,t=>[14+326*t,93+n*4+20*sin(7*t-.15*n)+8*cos(4*t+.06*n)])),1.2,"mid");
  s+=line("M202 129c-2-47-72-60-94-74 29-4 71 0 96 20 15-22 45-28 71-30-12 21-53 38-58 80",2);
  s+=fill("M146 58Q187 57 204 81Q231 53 267 50Q211 79 212 114Q197 76 146 58");
 }else if(i===1){
  s+=line(run(13,j=>`M26 ${59+j*10}h${205+(j%5)*14}`),1.25,"mid");
  s+=line(run(9,n=>ellipse(275,111,21+3*n,34+4*n)),1.28);
 }else{
  s+=line(run(19,j=>curve(48,t=>[14+t*326,100+4.48*j-40*sin(5*t+.06*j)*sin(Math.PI*t)])),1.34,"mid");
  s+=line("M27 50H144M27 56H87",2)+cu(line("M227 73L273 47H303",1.8)+shape(ellipse(227,73,6),"ink",0));
 }
 return tx("matrix(1 -.167 -.094 .933 "+(395-i*113)+" "+(89+i*91)+")",s);
}
export function cabinet(){
 const lower=loop([[28,358],[381,302],[721,159],[748,169],[735,295],[372,459],[27,512]]);
 const front="M27 352L386 293L375 457L18 515Z";
 const side="M386 293L758 141L744 299L375 457Z";
 const shell=shape(lower,"paper",2)+shape("M27 352L402 196L758 141L386 293Z","paper",2)+
  line(run(16,n=>`M${37+n*17} ${353-n*7}l349-57`),.8,"mid");
 const hatch=run(78,i=>`M${(386+4.69*i).toFixed(1)} ${(300-i*1.93).toFixed(1)}l-10 ${i%4===0?139:146}`);
 const face=shape(side,"paper",2.3)+line(hatch,1.18)+line("M385 316L756 163M377 437L746 281",2)+
   shape(front,"paper",2.3)+line("M26 363L386 305M20 502L374 444",1.6)+
   line(run(10,i=>`M22 ${464+i*3.6}l350-56`),.96,"mid");
 const handle=tx("matrix(1 -.154 -.065 1 116 372)",shape(rect(-5,0,173,64),"paper",2.2)+cu(shape(rect(2,6,159,49),"paper",2))+
   line("M28 20H86M28 27H135M28 34H112",1.4)+cu(fill(ellipse(15,30,3))+fill(ellipse(149,30,3)))+
   shape("M36 50H129L116 71H49Z","paper",2)+line(run(5,i=>`M${42+i*2} ${54+i*3}h${82-i*4}`),1));
 return plate(shell+file(0,"01")+file(1,"02")+file(2,"03")+face+handle,"Three engraved leaves in an open card file. A whale fluke rises over the water on the first leaf.","0 -5 781 536");
}
export function baton(){
 let s=run(27,i=>line(curve(96,t=>[3+774*t,162+2.65*i+55*sin(7*t-.036*i)+24*sin(t*13+.047*i)]),i%6?1.1:1.7,"mid",.7));
 s+=line("M35 126L136 60H680",1)+cu(fill(ellipse(35,126,5)));
 for(let j=0;j<3;j++){
   const k=141+249*j;
   const b=shape(ellipse(0,0,46,46),"paper",2)+line(run(48,i=>{const a=i*Math.PI/24;return path([[43*cos(a),43*sin(a)],[(i%4?40:34)*cos(a),(i%4?40:34)*sin(a)]]);}),1.24)+mark(0,7,["01","02","03"][j],21);
   s+=shift(k,60,b)+dash(`M${k} 106v${j===1?105:53}`,1.2);
 }
 return plate(s,"Three handover points on a line above the water.","0 0 780 323");
}
export function keyTag(){
 const edge=(x,y,r)=>ellipse(x,y,r);
 let chain=line("M11 259C118 23 186 321 309 117S469 105 526 111",.8,"mid");
 const cubic=(p,a,b,c,t)=>p*(1-t)**3+a*3*t*(1-t)**2+b*3*t*t*(1-t)+c*t**3;
 const coord=t=>t<.5?[cubic(11,118,186,309,t*2),cubic(259,23,321,117,t*2)]:
  [cubic(309,432,469,526,t*2-1),cubic(117,-87,105,111,t*2-1)];
 let point=[0,0];
 for(let i=0;i<520;i++){
  const [x,y]=coord(i/520);
  if(Math.hypot(point[0]-x,point[1]-y)>10.5){
   point=[x,y];chain+=shift(x,y,shape(edge(0,0,4.2),"ink",.85)+fill(ellipse(-1.4,-1.4,1.22),"paper"));
  }
 }
 const ring=shape(ellipse(0,0,55,54),"paper",3)+line(ellipse(0,0,48,47),2)+line(ellipse(0,0,46,45),2.4,"mid");
 const fob="M-53 90Q-65 103 -65 121V263Q-65 281 -46 281H46Q65 281 65 263V121Q65 103 53 90L13 44Q0 32 -13 44Z";
 const tag=shift(534,142,ring+tx("rotate(28)",
  shift(6,6,shape(fob,"ink",2))+shape(fob,"paper",2.5)+tx("translate(0 10) scale(.9 .938)",line(fob,1.6))+
  shape(edge(0,76,9),"paper",2.5)+line("M0 70V18",3)+
  cu(line(ellipse(0,169,49,51),2.5)+line("M-29 229H29",1.5))+
  mark(0,183,"24",48,"ink","initial")+mark(0,253,"POOL",11)+
  line(run(10,j=>"M"+(-40+j*9)+" 110v-6"),1.3)));
 const blank="M-23 58V100H-15V323L-1 351L14 326V295L5 286L14 273L4 261L14 248V175L7 166L14 155V100H23V58Z";
 const key=shift(558,135,tx("rotate(-56)",
  shift(4,5,fill(blank))+shape(blank,"paper",2)+line("M-7 73V320L-1 337M3 76V307M9 102V144",1.56)+
  line(run(27,j=>"M-13 "+(104+j*8)+"h5"),.93)+shape(ellipse(0,0,49,73),"paper",2.5)+
  line(ellipse(0,0,44,67),1.52)+line(run(27,j=>"M-29 "+(-40+j*3)+"h58"),.82,"mid")+
  shape(ellipse(0,-24,24,28),"paper",2)+cu(shape(edge(0,29,12),"paper",2.6)+line("M-6 29H6M0 23V35",2))));
 return plate(chain+key+tag+line("M551 97q14 11 17 32",4)+line("M549 94q13 10 16 32",1,"paper"),"A key on a beaded cord and a pool tag marked 24.","0 0 887 421");
}
