import {each,pad,btn,icon,kicker} from "./lib.mjs";
import {sin,cos,pt,loop,path,ellipse,group,tx,shift,line,fill,shape,dash,mark,curve,run,wrap} from "../first-meeting-04/engrave.mjs";
// Original interface details for decision sketches. The examples and
// numbers here never describe the live records of a partner.
const rect=(x,y,w,h)=>loop([[x,y],[x+w,y],[x+w,y+h],[x,y+h]]);
const on=(i,s)=>group(`data-detail="${i}"`,s);
function pool(){
 let ink=line("M26 2V172M494 2V172",3);
 for(let j=0;j<4;j++){
  const y=j*43;
  const edge=path([[26,y],[494,y]]);
  ink+=line(edge,2.2,"mid")+dash(edge,5,"ink","10 11");
  ink+=line(`M60 ${y+22}H460 M60 ${y+13}v18 M460 ${y+13}v18`,2.5,"mid",.5);
  ink+=line(run(4,k=>curve(58,t=>[29+463*t,y+6+10*k+2.75*sin(t*55+k*.7)+1.65*sin(t*95+.73*k)])),1.01,"mid",.51);
  for(let i=0;i<6;i++){
   const x=134+51*i;
   const badge=shape(ellipse(x,y+22,10.5),"ink",1.4);
   ink+=i===4&&j===1?on(0,shape(ellipse(x,y+22,14),"paper",2.6)+line(`M${x-6} ${y+22}h12m-6-6v12`,2.3))+on(1,badge):badge;
  }
 }
 return ink;
}
function floorPlan(){
 let s=line("M11 16H101V-5M135-5V16H470V78M470 112V156H105V181M78 181V156H11Z",4.2)+
  line("M470 78L436 78M105 156L105 181",2)+dash("M470 111A34 34 0 0 1 436 78");
 s+=shape(rect(12,16,41,140),"paper")+line(run(19,j=>`M13 ${23+j*7}h39`),1.2,"mid");
 const seat=(x,y,n,highlight)=>{
  const inside=shape(rect(-26,-15,52,30),highlight?"ink":"paper",2)+
   mark(0,6,n,16,highlight?"paper":"ink");
  const chairs=line("M-19-19v-4h13v4M6-19v-4h13v4M-19 19v4h13v-4M6 19v4h13v-4",2.32);
  return shift(x,y,inside+chairs);
 };
 for(let j=0;j<2;j++)for(let i=0;i<4;i++){
  const x=109+93*i,y=51+j*69,n=i+4*j+1;
  if(n===3||n===4)s+=on(0,seat(x,y,n,n===3))+on(1,seat(x+(n===3?17:-17),y,n,true));
  else s+=seat(x,y,n,false);
 }
 return s+on(1,dash(rect(271,20,143,62),1.86,"ink","4 4"));
}
function parts(){
 let s="";
 for(let i=0;i<5;i++){
  const x=44+108*i;
  const leads=line(run(8,j=>`M-44 ${-42+12*j}h88`),4,"ink")+line(run(8,j=>`M-44 ${-42+12*j}h88`),1.3,"paper");
  const chip=shape(rect(-32,-59,64,118),"paper",2.6)+shape(rect(-26,-49,52,98),"ink",2)+fill(ellipse(-14,-37,4),"paper")+
   tx("rotate(90)",mark(1,5,"Q"+(12+i),15,"paper"))+line(run(5,j=>`M-18 ${19+j*5}h${23+j*3}`),1,"paper",.7);
  s+=shift(x,78,leads+chip);
  const pointer=`M${x-20} 153h40`;
  s+=i<3?line(pointer,3.5):on(0,line(pointer,1.5,"mid"))+on(1,dash(pointer,3,"ink","4 4"));
 }
 return s;
}
function lineage(){
 let s=line("M260 0V30M96 68H423M260 30V68",1.7,"mid");
 for(let i=0;i<3;i++){
  const x=96+i*164;
  s+=line(`M${x} 68V124M${x-49} 124h98M${x-49} 124v30M${x+49} 124v30`,1.8,"mid")+
   shape(rect(x-39,78,78,26),"paper")+line(`M${x-20} 91h40`,2,"mid");
  for(let j of [-49,49])s+=shape(ellipse(x+j,151,12),"paper");
 }
 s+=shape(rect(207,20,106,31),"paper",2.4)+mark(260,41,"G. 03",15);
 for(let i=0;i<2;i++){
  const x=i?424:96;
  s+=on(i,line(`M260 51V68H${x}V110M${x} 110V124h-49v26`,3.4)+
   shape(rect(x-39,78,78,26),"ink",1.6)+mark(x,96,i?"B":"A",15,"paper")+fill(ellipse(x-49,151,11)));
 }
 return s;
}
function record(){
 const head="M103 139Q65 136 50 82L25 18Q79 19 100 48Q131 38 155 48Q182 20 221 18L201 80Q186 134 145 139L125 154Z";
 let s=shape(head,"paper",2.5)+line("M50 82L39 30L85 55M165 55L208 31L201 80M83 84Q108 82 114 99Q86 103 83 84ZM136 99Q161 103 167 84Q142 82 136 99ZM114 115H136L125 125ZM125 125V132",2.3);
 s+=line(run(5,j=>`M102 ${117+3*j}Q52 ${105+j*3} 21 ${107+j*8}M148 ${117+3*j}Q190 ${105+3*j} 222 ${107+j*8}`),1.31,"mid");
 const log=run(4,j=>line(`M305 ${46+31*j}h${132+j*9}`,2.1,"mid")+fill(ellipse(285,46+j*31,4)));
 return s+on(0,log+line("M307 46h128",4.3))+on(1,log+line("M307 108h153",4.3)+line("M457 37l7 7 15-18",3.2));
}
function entry(){
 let s=fill(rect(53,0,414,172),"ink");
 s+=line(run(63,j=>curve(68,t=>[53+414*t,13+j*2.26+sin(t*12.4+j*.071)*32*sin(t*3.142)+15*cos(10*t+j*.081)])),1.32,"paper",.92);
 for(const [x,y,d] of [[30,12,1],[490,12,-1],[30,160,1],[490,160,-1]])s+=line(`M${x} ${y}h${d*14}M${x} ${y}v${y>30?-10:10}`,2);
 return s+on(1,line(rect(231,37,112,100),5,"paper")+dash(rect(231,37,112,100),1.95,"ink","5 5")+line("M343 37L394 12H442",2.2,"paper")+fill(ellipse(231,37,5.6),"paper"));
}
function access(){
 const door="M117 153H20V12H178V100M178 153h-61V92";
 let s=line(door,4)+dash("M178 153A61 61 0 0 0 117 92")+
  line("M239 75H506M267 58V113M452 58V113",2.3)+line("M267 75H452",6,"mid")+
  mark(267,135,"15:00",15)+mark(452,135,"19:00",15);
 for(let i=0;i<2;i++){
  const x=i?346:244;
  s+=on(i,line(`M${x} 39V94`,2.4)+shape(ellipse(x,74,8),"ink")+mark(x,28,i?"16:00":"14:30",17)+
   line(i?"M69 69V50a18 18 0 0 1 36 0":"M69 69V50a18 18 0 0 1 36 0V69",4.4)+shape(rect(59,69,56,41),i?"paper":"ink",2.3)+fill(ellipse(87,88,4.4),i?"ink":"paper"));
 }
 return s;
}
export const projects=[
 {id:"booking",label:"Taking bookings",task:"What can we offer right now?",list:[
  ["Otter Swim Club","Sports","A club connects its class schedule with membership and facility records. The front desk needs to see which class can take another swimmer.",pool,
   "Class list",["17:00","18:00"],["One place left","Class full"]],
  ["Gam Tong","Dining","Guests can ask about reservations through an AI service. Restaurant staff manage requests from the other side of that conversation.",floorPlan,
   "Table plan",["Two guests","Eight guests"],["One table","Join two tables"]]
 ]},
 {id:"records",label:"Finding a record",task:"What belongs with this record?",list:[
  ["EE Source","Electronic parts","A buyer finds a component. Stock information and product inquiries sit alongside the catalog.",parts,
   "Inventory",["12 units","24 units"],["In stock","Ask about supply"]],
  ["Wucheng Tang Digital Ancestral Hall","Heritage","Families can follow a branch across generations, trace migration, and print the chart.",lineage,
   "Family tree",["Branch A","Branch B"],["West branch","East branch"]],
  ["Shining Paws Cattery","Animal care","Member accounts bring together a cat’s pedigree, health records, and care journal.",record,
   "Member record",["Pedigree","Care notes"],["Family history","Latest checkup"]]
 ]},
 {id:"review",label:"Checking a decision",task:"What needs a closer look?",list:[
  ["TISDC 2026","Student design","Organizers screen entries for harmful material and signs of AI generation. In this sketch, a marker directs the reviewer to a detail.",entry,
   "Entry review",["Submission","Review area"],["Original view","Look here"]],
  ["SKON PLUS","Property","A villa platform in Japan connects shared ownership and revenue with daily operations, including keyless check-in.",access,
   "Access window",["Before arrival","During stay"],["Key inactive","Key active"]]
 ]}
];
function detail([title,field,body,drawing,heading,choices,results],id){
 const plate=wrap(drawing(),heading+" illustration","0 0 520 172");
 return `<article class="ww-hm__case" data-view="0">
  <div class="ww-hm__operation" role="group" aria-label="${title} · illustrative ${heading}">
   <div class="ww-hm__between"><span>${heading}</span><output aria-live="polite" id="out-${id}">${each(results,(v,i)=>`<span data-detail="${i}">${v}</span>`)}</output></div>
   ${plate}
   <div>${each(choices,(v,i)=>btn(v,`data-state="${i}" aria-controls="out-${id}" aria-pressed="${!i}"`,"choice"))}</div>
  </div>
  <div class="ww-hm__project"><p class="ww-fw__cap">${field}</p>
   <h4>${title}</h4><p>${body}</p>
  </div>
 </article>`;
}
export const work=`<section id="work" class="ww-hm__page" tabindex="-1">
 <div class="ww-hm__wrap">
  ${kicker("04","Selected work")}
  <div class="ww-hm__chapter"><h2>Across <em>industries</em></h2>
   <p class="ww-fw__prose">Choose a task to see how different teams approach it. Try changing a time, a record, or a decision in the sketches.</p>
  </div>
  <div class="ww-hm__tasks" role="group" aria-label="Compare by task">
   ${each(projects,({id,label},i)=>btn(`<span>${pad(i)}</span> ${label}`,`data-group="${id}" aria-controls="pair-${id}" aria-pressed="${!i}"`,"task"))}
  </div>
  ${each(projects,({id,task,list})=>`<div class="ww-hm__group" id="pair-${id}" data-pair="${id}">
   <div class="ww-hm__note"><h3>${task}</h3><p>Illustrative interfaces · Fictional data</p></div>
   <div class="ww-hm__parallel" data-count="${list.length}">${each(list,(v,i)=>detail(v,id+i))}</div>
  </div>`)}
  <div class="ww-hm__between" id="next-group"><p>Seven projects across three tasks</p>
   ${btn(`<span>Next task</span>${icon()}`,'id="cycle"',"next")}</div>
 </div>
</section>`;
