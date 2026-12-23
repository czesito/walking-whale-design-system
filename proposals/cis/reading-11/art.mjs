// An original engraving for the public project description. The seating
// dots, lane count, clocks and shifts belong to the example only.
import {wrap,tx,group,line,shape,fill,shift,mark,run,curve,ellipse,cos,sin,path,loop,dash,PI} from "../first-meeting-04/engrave.mjs";
import {notes,pointer} from "./sheets.mjs";
import {each,pad} from "../home-06/lib.mjs";
const ink=s=>s.replaceAll("<path ",'<path data-cut="flag" ');
const plate=(body,title,view,extra="")=>wrap(body,title,view,extra).replace('class="ww-print"','class="ww-print ww-copper" data-ground="paper"');
const rect=(x,y,w,h)=>`M${x} ${y}h${w}v${h}h-${w}Z`;
const p=(x,y,z=0)=>[81+.988*x+.61*y,247-.216*x+.583*y+z];
const plane=(s,z=0)=>tx("matrix(.988 -.216 .61 .583 81 "+(247+z)+")",s);
const w=762,h=363;
function base(){
 const side=loop([p(-26,h+26),p(w+27,h+26),p(w+27,h+26,73),p(-26,h+26,73)]);
 const right=loop([p(w+27,-26),p(w+27,h+26),p(w+27,h+26,73),p(w+27,-26,73)]);
 let art=shape(side,"paper",2)+shape(right,"ink",2)+
   line(run(126,i=>path([p(-22+i*6.41,h+26,8),p(-22+i*6.41,h+26,i%7===0?60:29+11*sin(i*.3))])),1.1,"mid",.71)+
   line(run(12,i=>path([p(w+27,-23,6+5.5*i),p(w+27,h+24,6+5.5*i)])),1,"paper",.67)+
   line(run(5,i=>path([p(-26,h+26,7+14*i),p(w+27,h+26,7+14*i)])),1.14,"mid",.9);
 art+=plane(shape(rect(-26,-26,w+53,h+52),"paper",2.4)+
   line(run(41,i=>`M${-24+i*20} -24v22M${-24+i*20} ${h+3}v21`),.9,"mid",.94)+
   line(run(20,i=>`M-25 ${-14+i*20}h24M${w+2} ${-14+i*20}h24`),.9,"mid",.88)+
   shape(rect(0,0,w,h),"paper",3)+fill(rect(0,0,w,h),"air",.28)+
   line("M8 1V354H760M0 8H752V360",1,"mid"));
 return art;
}
function water(){
 let art="";
 for(let j=0;j<4;j++){
  const y=j*h/4;
  art+=line(`M55 ${y+46}H707M56 ${y+24}v44M706 ${y+24}v44`,4.2,"mid",.43);
  art+=line(run(18,i=>curve(132,t=>[
   6+t*(w-12),y+8+4.36*i+2.5*sin(t*39+j*2.2+i*.33)+2.21*sin(t*81+sin(i*.4)*3)+.82*cos(t*145+i*.923)
  ])),1.1,"mid",.63);
  art+=line(run(8,i=>curve(62,t=>[
   78+516*t+28*i,y+15+9*i+1.45*cos(t*40)+1.23*sin(t*121+i*.85)
  ])),1.5,"paper",.9);
  art+=line(run(32,i=>`M${32+(i*211+j*22)%678} ${y+9+(i*33+j*7)%72}q11 -4 22 0`),1.27,"ink",.52);
 }
 for(let i=0;i<=4;i++){
  const y=i*h/4;
  art+=line(`M0 ${y}h${w}`,6,"paper")+line(`M0 ${y}h${w}`,2.2);
  for(let j=0;j<44;j++)art+=shape(rect(j*17+7,y-3.55,12,7.1),j%5===0?"paper":"ink",1);
 }
 return plane(art);
}
function blocks(){
 let art="";
 for(let i=0;i<4;i++){
  const y=(i+.5)*h/4;
  const u=x=>p(x,y-17,-7);
  art+=shape(loop([u(-18),p(-17,y+17,-7),p(-17,y+17,-31),p(-18,y-17,-31)]),"ink",2);
  art+=shape(loop([p(-17,y+17,-7),p(-3,y+17,-7),p(-3,y+17,-31),p(-17,y+17,-31)]),"paper",1.5);
  art+=plane(shape(rect(-34,y-23,48,46),"paper",2.4)+
   line(run(8,j=>`M${-32+j*5.6} ${y-21}v42`),1,"mid",.68),-31);
  const [x0,y0]=p(-22,y,-31);
  art+=shift(x0,y0,fill(ellipse(10,1,10.7,9.9),"paper")+mark(10,7,String(i+1),18,"ink"));
 }
 for(const x of [686,728]){
  const [x0,y0]=p(x,h-4);
  const d=`M${x0} ${y0+23}v-43c0 -30 23 -23 23 0v38`;
  art+=line(d,9,"paper")+line(d,4.5)+line(d,1,"paper");
 }
 return art;
}
function flags(){
 const x=90,hooks=[p(x,-15),p(x,h+12)];
 let art="";
 for(const [a,b] of hooks)art+=shape(ellipse(a,b,8.2,4.9),"paper",1.5)+line(`M${a} ${b}v-110`,6,"paper")+line(`M${a} ${b}v-110`,3)+fill(ellipse(a,b-110,3.6));
 const f=t=>p(x,-15+(h+27)*t,-101+23*sin(PI*t));
 art+=line(curve(42,f),1.9);
 art+=run(12,i=>{
  const a=f((i+.2)/12),b=f((i+.9)/12),d=loop([a,b,[a[0]+4,a[1]+28]]);
  return i===6?ink(fill(d)):shape(d,i%2===0?"ink":"paper",1.5);
 });
 return art;
}
const slot=i=>p(202+73*(i%6),h*(Math.floor(i/6)+.5)/4);
export const order=[0,1,2,3,4,5,6,7,8,9,11,12,13,14,15,16,17,18,19,20,21,22,23,10];
function dot(i,state){
 const [x,y]=slot(i);
 return tx(`translate(${x} ${y}) rotate(-12.3)`,state===0?
  shape(ellipse(0,0,21,13.5),"paper",1.65)+line(ellipse(0,1,15,9),1.1,"mid",.75):
  state===1?line(ellipse(0,0,21,14),5,"paper")+fill(ellipse(0,0,19.5,13))+
    line("M-14-4Q-3-14 10-6",1.35,"paper",.82):state===2?
    ink(fill(ellipse(0,0,23,15)))+line("M-12-7L0 5M-5-9L7 3M4-7L14 3",2.2,"paper"):
    fill(ellipse(0,0,30,20),"paper")+ink(line(ellipse(0,0,29,18),4)+line("M-10 0H10M0-9V9",4)));
}
export const poolArt=()=>plate(base()+water()+order.map((n,i)=>dot(n,i===23?3:1)).join("")+blocks()+flags(),
 "Four illustrated lanes with six places apiece. A copper plus marks one opening in lane two.","12 28 1134 560");
export function guidance(){
 const layer=plane(fill(rect(0,0,w,h),"air",.14)+line(rect(0,0,w,h),1.5,"mid",.72)+
   line(run(3,i=>`M0 ${(i+1)*h/4}h${w}`),1.25,"mid",.6,' stroke-dasharray="4 8"'));
 const levels=[base()+water()+blocks(),layer+run(21,i=>dot(order[i],1)),layer+run(2,i=>dot(order[21+i],2))+dot(order.at(-1),3)];
 const inside=levels.map((s,i)=>group(`data-ww-plane="${(i-1)*214}"`,group(`data-ww-layer="${i}" transform="translate(0 ${(1-i)*214})"`,s))).join("");
 const cables=run(4,i=>dash(path([p(i%2?w:0,i>1?h:0,-214),p(i%2?w:0,i>1?h:0,213)]),1.4,"mid","6 9"));
 const pins=[[992,514,1133,529,-214],[781,257,927,242,0],[835,96,958,49,214]];
 const shapes=tx("translate(0 115)",cables+inside+pins.map(pointer).join("")+each(pins,([,,x,y],i)=>group(`data-ww-layer="${i}"`,fill(ellipse(x,y,78),"paper",0)+shape(ellipse(x,y,32),"paper",2)+mark(x,y+11,pad(i),34))));
 const words=["24 spaces","21 booked","2 held"];
 return `<figure class="ww-sheets ww-lanes" data-ww-plates>
  <div class="ww-sheets__art">
   ${plate(shapes,"A teaching example. Lift the holds off the bookings and the bookings off the pool plan.","0 0 1240 936")}
  </div>
  ${notes("Fig. 02　/　Example, 17:00",[
   "The pool sets the limit. Four lanes of six give this example 24 places.",
   "Twenty-one places already have a booking. Removing those leaves three.",
   "Two temporary holds protect promises made at the desk. That leaves one place available."
  ],"Place count")}
  <div class="ww-lanes__keys" role="group" aria-label="Select a layer">
   ${each(words,(word,i)=>`<button type="button" data-ww-pick aria-pressed="${i===0}"><b>${pad(i)}</b>${word}</button>`)}
  </div>
 </figure>`;
}
// The minute dial is an editorial drawing, independent of the class data.
export function timepiece(){
 const rotated=(deg,s)=>tx("rotate("+deg+")",s);
 let cord=run(16,i=>line(curve(145,t=>[31+t*876,182+64*sin(t*7.5+.2)+.14*i+18*sin(t*11.4+i*.06)+24*sin(t*8+i*.079)]),1.2,"mid",.8));
 let watch=line("M-10-168V-208H10V-168",8)+shape(ellipse(0,-212,26,21),"paper",3)+line(ellipse(0,-212,19,14),2.2)+
 shape(rect(-20,-201,40,23),"paper",3)+line(run(10,i=>`M${-18+i*4} -200v20`),1.5)+
 shape(ellipse(0,0,173),"paper",3)+line(ellipse(0,0,165),7)+line(ellipse(0,0,155),1.85)+
 run(120,i=>rotated(i*3,line(`M0-149V${i%10===0?-126:i%2?-143:-136}`,i%10===0?3:1.25)))+
 run(12,i=>mark(107*sin(i*PI/6),-107*cos(i*PI/6)+9,String(i?i*5:60),22,"ink"))+
 line(ellipse(0,-38,32),1.7)+shift(0,-38,run(30,i=>rotated(i*12,line("M0-31v5",1.2)))+line("M0 9V-16",3))+
 line("M-15 14L53-43",7)+ink(rotated(146,fill("M0-147L3 37H-3Z")))+shape(ellipse(0,0,8),"ink",2,"paper")+
 mark(0,64,"MINUTES",15,"mid");
 const outline=curve(130,t=>[0+450*t,267+82*sin(t*4.71)-92*t]);
 return plate(cord+tx("translate(455 243) rotate(-12) scale(.88)",watch)+line(outline,1.5,"mid",.55),
 "A stopwatch suspended above a fine line of moving water.","0 0 936 420");
}
