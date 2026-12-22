import {words} from "../key-visual-03/model.mjs";
import {each,kicker,icon} from "./lib.mjs";
import {sin,cos,tau,pt,loop,run,group,tx,shift,line,fill,shape,curve,ellipse,fit,wrap} from "../first-meeting-04/engrave.mjs";
import {portrait} from "../first-meeting-04/marine.mjs";
import {blueWhale} from "./column.mjs";
// Two new studies in the same marine series. The association of each person
// and animal is an editorial proposal. Only the published roles inform it.
function jelly(){
 const dome="M157 256C147 180 201 55 366 48C518 42 644 147 641 251C594 297 537 312 393 311Q223 312 157 256Z";
 let s="";
 for(let j=0;j<24;j++){
  const x=184+j*17.8,d=310+142*(.52+.4*sin(j*1.97)+.25*cos(j*.32));
  s+=line(curve(47,u=>[x+24*sin(7*u+j*.851)+u*47+13*u*cos(21*u+j),212+(d-212)*u]),j%4===0?2.8:1.7,j%3===0?"ink":"mid");
 }
 for(let k=0;k<5;k++){
  const x=280+k*46;
  s+=line(run(7,j=>curve(65,u=>[x+1.3*j+40*sin(k*1.61+8*u+j*.18)+16*cos(27*u+2*k)+45*u,274+u*(204+13*cos(k))+5*sin(12*u+j*.8)])),1.4,"ink",.9);
 }
 s+=shape(dome,"paper",3.7);
 const lip="M159 253C208 153 582 143 641 248C592 313 255 349 159 253Z";
 s+=line(run(65,j=>`M${pt([396+3*sin(j),52])}Q${pt([150+j*7.7,59+41*sin(.24*j)])} ${pt([160+7.46*j,245-16*sin(tau*j/128)+14*sin(.51*j)])}`),1.4,"mid",.83);
 s+=line(run(9,i=>`M${pt([157+i*1.5,246-8*i])}C${pt([150+i*10,162-14*i])} ${pt([562,140-13*i])} ${pt([638-i*2,241-i*6])}`),1.2,"ink",.86);
 s+=shape(lip,"ink",2.3)+line(run(11,i=>ellipse(400,246,220-i*8,56-i*3.5)),1.32,"paper",.88);
 s+=line(run(26,i=>`M${pt([179+17*i,251])}q5 46 17 7`),1.7,"paper",.82);
 for(let j=0;j<4;j++)s+=tx(`translate(404 243) scale(1 .43) rotate(${j*90+17})`,line(ellipse(0,51,34,41),4.4,"paper"));
 return wrap(s,"Moon jelly","0 0 800 520");
}
function flying(){
 const side="M53 287C102 217 198 210 265 210C415 209 552 271 626 277L725 221L674 310L792 381C716 367 662 346 626 315C537 318 426 332 295 338Q109 348 53 287Z";
 const high="M215 274C316 188 392 50 674 31Q608 99 592 163C575 205 507 226 479 246Q338 253 215 274Z";
 const low="M230 300Q428 309 701 455Q640 476 538 452C403 440 285 402 230 300Z";
 let s=shape(high,"paper",3.6);
 s+=line(run(28,j=>`M${pt([229+j*4,263-j*.8])}Q${pt([399+j*1.48,75+j*6.3])} ${pt(j<20?[654-j*3.6,43+j*6.5]:[579-(j-20)*14,171+(j-20)*10])}`),2.4);
 s+=shape(side,"ink",3)+fill("M64 292C173 305 351 264 616 303C432 315 159 374 64 292Z","paper");
 s+=line(run(11,j=>`M${pt([644+2*j,308])}L${pt([711-j*4,240+j*6])}M${pt([648,309+j])}L${pt([756-8*j,362-j*3])}`),1.43,"paper");
 s+=line(run(7,j=>`M${pt([81+j*8,273-j*4])}Q337 ${169+j*13} 602 ${287+j*1.4}`),1.64,"paper",.81);
 s+=shape(low,"paper",3.3)+line(run(26,j=>`M${pt([246+j*1.5,308+1*j])}Q${pt([417,345+j*3.2])} ${pt([685-j*7.3,451+6*sin(j*.2)])}`),2.03);
 s+=line("M56 289Q131 282 162 291M184 237Q215 259 184 310M192 234Q221 259 196 305",3,"paper")+
   fill(ellipse(134,260,17),"paper")+fill(ellipse(134,260,10))+fill(ellipse(130,256,4),"paper");
 return wrap(fit(27,16,.929,tx("rotate(-8 395 260)",s)),"Flying fish","0 0 800 520");
}
const roles=[
 ["Jeff","Customer success","Jeff designed the rear wing for a student race car, then went looking for the sponsors who would keep it on track.",()=>portrait(1)],
 ["Charlene","Design and brand","Charlene works across product design, crowdfunding, and print. She looks for the moment people understand what a product can do.",()=>portrait(2)],
 ["Evan","Full-stack engineering and interaction","Evan works across the stack, from how quickly a system responds to the details of each interaction.",flying],
 ["Leo","Research · EPFL","Leo studies causality and robustness. He asks what evidence a model is using and when its conclusions might change.",jelly],
 ["Czesio","Founder","Czesio worked in research at Academia Sinica and on e-commerce search before starting Walking Whale in Taipei.",()=>wrap(fit(0,122,.94,blueWhale()),"Blue whale","0 0 800 520")]
];
export const people=`<section class="ww-hm__page ww-hm__people" id="people" tabindex="-1">
 <div class="ww-hm__wrap">
  ${kicker("05","Our people")}
  <div class="ww-hm__why">
   <h2>Why a <em>walking</em> whale?</h2>
   <div class="ww-fw__prose"><p>${words.origin.name}</p><p>${words.origin.shore.split(" Now")[0]} ${words.origin.invitation}</p></div>
  </div>
  <div class="ww-hm__portraits">
   ${each(roles,([name,role,bio,animal],i)=>`<details data-person="${i}">
    <summary><span class="ww-hm__species">${animal()}</span>
    <span class="ww-hm__person"><strong>${name}</strong><small>${role}</small></span>${icon("add")}</summary>
    <p>${bio}</p></details>`)}
  </div>
 </div>
</section>`;
