import {sin,cos,sqrt,abs,pow,min,max,PI,tau,round,dec,pt,run,sample,loop,path,ellipse,group,tx,shift,line,fill,shape,dash,mark,curve,pass,cross,tag,fit,wrap} from "./engrave.mjs";
// Animal studies for unphotographed contributors. Drawn independently
// of the identity skeleton and of the small brand mark.
function whale(){
 const back="M43 274C34 270 39 257 59 244C129 195 218 166 330 174C405 178 440 209 492 207C516 206 529 197 538 187C542 184 544 186 545 190C547 202 539 209 535 213C579 214 604 191 622 167C640 142 637 123 633 111L653 96C671 151 645 201 614 235C577 277 526 296 428 331C368 353 269 373 191 351Q97 334 62 299Z";
 const lower="M41 274C42 264 58 267 93 284C161 314 183 265 261 258C317 252 393 295 508 254C570 232 604 210 635 165C599 271 452 327 308 351C209 368 83 337 52 299C40 286 32 274 41 274Z";
 const fin="M319 286C379 288 416 323 469 347C505 364 540 376 572 405Q577 412 564 412L526 404L515 398L501 398L486 391L467 390L448 380L427 378C390 357 341 350 311 309";
 const fluke="M633 115C591 113 552 102 520 46C552 63 603 40 638 80L645 91C656 56 716 43 763 53C749 63 738 81 709 97C688 108 664 109 654 111";
 const distant="M228 318C262 360 293 372 309 414L325 424Q325 409 310 373L290 330Z";
 let s=shape(distant,"ink")+line("M263 347Q306 395 316 415",2.3,"paper");
 s+=shape(back,"ink",3.3)+fill(fluke,"ink")+line(fluke,3.2);
 s+=pass("shade",line(run(11,i=>`M${pt([530+i*3.4,56+i*6])}Q${pt([604+i*2,58+i*5.3])} ${pt([634+i*.83,93+i*2])}`),1.12,"paper",.76)+
  line(run(11,i=>`M${pt([651+i*.34,94+i*1.48])}Q${pt([688+i*2,55+i*5])} ${pt([750-i*4,55+i*4.6])}`),1.16,"paper",.79));
 s+=fill(lower,"paper")+line(lower,2.7);
 const curves=run(19,i=>{
  const a=i/19;
  return `M${pt([47+227*a,281+18*sin(a*4.6)-a*2])} C${pt([83+211*a,340-50*a])} ${pt([174+204*a,362-49*a])} ${pt([250+260*a,352-42*a-20*a*a])}`;
 });
 s+=line(curves,1.88)+
  line("M42 271C104 270 121 317 198 280C241 259 275 251 312 262",3.1,"paper")+
  line("M36 271C41 285 75 292 105 294C177 311 204 260 267 262",2.9);
 const spine=run(19,j=>{
  const t=j/19;
  return `M${pt([75+41*t,243+37*t])} C${pt([215-1*t,156+76*t])} ${pt([335,163+63*t])} ${pt([420+59*t,199+33*t])}`;
 });
 s+=pass("shade",line(spine,1.06,"paper",.6)+line(run(13,i=>`M${pt([376+i*14,291-i*5])} Q${pt([624-i*2.8,232-i*.81])} ${pt([642+i*.68,114+i*.39])}`),1.25,"paper",.76));
 s+=line("M161 274Q184 266 201 249M85 247Q105 240 116 242M249 192Q267 181 289 184",2.4,"paper");
 const knobs=run(15,i=>ellipse(65+12*i,239-29*sin(.163*i)-7*i/15,2.9-(i%3)*.5,1.8));
 s+=fill(knobs,"paper",.89)+fill(ellipse(236,252,12,5.3),"paper")+fill(ellipse(238,251,5.1,3.9));
 s+=line("M219 251Q234 236 251 249",2.5,"paper");
 s+=fill(fin,"ink")+line(fin,3.4)+line("M310 288Q339 277 375 297Q452 351 551 398",3,"paper");
 s+=pass("shade",line(run(11,i=>`M${pt([324+i*3,292+i*3.7])}C${pt([377+i*1.5,306+i*4.2])} ${pt([446,351+i*3])} ${pt([557-i*10.8,404-i*2.7])}`),1.3,"paper",.8));
 return s;
}
function ray(){
 let s="";
 const wing="M400 147C373 147 331 158 282 153C199 146 109 120 37 61C55 141 124 249 286 296C317 306 336 325 350 354Q355 361 370 338L400 378";
 const gap="M401 153Q365 143 349 94C343 85 346 83 352 81Q379 80 400 105";
 const horn="M339 146C339 117 320 85 313 56C308 39 321 37 333 41Q320 51 331 69C344 90 367 120 362 154";
 const shade=run(28,i=>{
  const t=i/28;
  return `M${pt([56+52*t,87+89*t])} C${pt([154+35*t,148+98*t])} ${pt([255+86*t,190+92*t])} ${pt([356-16*t,163+136*t])}`;
 });
 const stipple=run(47,i=>{
  const t=i/47;
  return ellipse(165+170*t,178+t*42+22*sin(i*3.64),1.7+2.6*abs(sin(i*1.13)),1.46+1.5*sin(i*i));
 });
 const side=fill(wing)+line(wing,3.5)+fill(gap)+fill(horn)+line(horn,3.6)+
   line("M340 112Q361 133 356 149M324 47Q311 51 333 91",3.1,"paper")+
   pass("shade",line(shade,1.55,"paper",.85)+fill(stipple,"paper"))+
   line("M63 88Q180 187 335 169Q359 169 370 137M126 188Q201 281 316 294Q334 291 347 324",3.6,"paper")+
   line("M347 148Q374 169 366 212T389 347",2.9,"paper")+
   fill(ellipse(338,135,7.9,5.6),"paper")+fill(ellipse(340,135,3.6,3.8));
 s+=fill("M391 357C390 488 536 391 551 287Q525 377 452 401Q405 416 408 348Z");
 s+=side+tx("translate(800 0) scale(-1 1)",side);
 s+=fill("M365 156Q400 143 435 156L409 366L391 366Z")+
  line("M357 99Q400 133 443 99M371 127Q400 140 429 127",3.3,"paper")+
  pass("shade",line(run(13,i=>`M${pt([375+i*4.1,150+7*sin(i*.6)])}Q${pt([365+i*5.6,250])} ${pt([398+i*.31,345])}`),1.5,"paper",.67));
 return tx("translate(4 -19) rotate(-8 400 235)",s);
}
function shell(){
 const spiral=(t,offset=0)=>{
  const r=17*Math.exp(.172*t),a=t-1+offset;
  return [r*cos(a),r*sin(a)];
 };
 const chamber=(t,scale=1)=>{
  const a=spiral(t),b=spiral(t-tau);
  const r=Math.hypot(...a);
  return "M"+pt(a)+"Q"+pt([b[0]*1.58-sin(t-1)*r*.266*scale,b[1]*1.58+cos(t-1)*r*.266*scale])+" "+pt(b);
 };
 const tip=14.69;
 const outline=curve(270,u=>spiral(-5+u*(tip+5)))+"L"+pt(spiral(tip-tau))+"Z";
 let s=fill(ellipse(0,0,15))+shape(outline,"paper",3)+line(curve(240,t=>spiral(t*tip)),4.6);
 for(let i=0;i<26;i++){
  const t=12.61-i*.429;
  s+=line(chamber(t),2.6)+line(chamber(t-.036),1.13,"mid");
  if(i<19)s+=line(run(4,j=>chamber(t-.1-.044*j,1-j*.073)),.93,"mid",.64);
 }
 s+=fill(curve(50,u=>spiral(12.61+u*2.08))+"L"+pt(spiral(tip-tau))+"L"+sample(40,u=>spiral(tip-tau-u*2.08)).map(pt).join("L")+"Z");
 s+=line(run(31,i=>chamber(12.63+i*.0435,.74)),1.32,"paper")+
    line(run(5,i=>curve(76,u=>spiral(7+u*7.66,.024*(i+1)))),1.75,"paper",.9);
 return fit(346,199,1.08,tx("rotate(12)",s));
}
export const marineNames=["Humpback whale","Reef manta ray","Chambered nautilus"];
export function portrait(i=0,style="plate",initial=["L","A","R"][i]){
 const withLetter=style==="letter";
 const animal=[whale,ray,shell][i]();
 const key=withLetter?mark(i===2?330:398,303,initial,354,"mid","initial"):"";
 const offset=withLetter?[[115,166,.71],[158,200,.61],[211,147,.783]][i]:[[0,30,1],[10,40,.98],[-20,-1,1.12]][i];
 return wrap(key+fit(...offset,animal),marineNames[i]+(withLetter?", initial "+initial:""),"0 0 800 520");
}
export const monogram=i=>portrait(i,"letter");
