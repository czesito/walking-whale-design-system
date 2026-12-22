// B. The open paper between the water marks is a left-facing rorqual.
// The mouth, flipper and ventral pleats use separate, tapered ink cuts.
// The signed skeleton and the square mark are never sampled here.
function passage({g,w,h,portrait,square,read,t,crop,mono,dark,ink,paper,blue,light,gesture}){
 const near=crop==="close",far=crop==="quiet";
 const scale=(w/1000)*(portrait?.91:square?.844:.749)*(near?1.90:far?.65:1);
 const water=h*(mix(.247,portrait?.56:square?.532:.495,read)+(far?.126:near?-.025:0));
 const swell=sin(PI*t);
 const lift=(mix(.309,portrait?.211:square?.193:.232,read)-(far?.072:near?.221:0))*h;
 const headX=w*((near?.054:portrait?.037:square?.077:.143)+(far?.178:0)+.231*(1-t));
 const headY=water+lift+(.04*(1-t)-.036*swell)*h;
 const turn=(near?.085:.116)-(near?.093:.168)*t;
 const snap=sin(PI*(t+.16));
 const tip=-53-31*snap;
 const sea=gradient(g,0,water,0,h,[[0,blue],[.32,ink],[1,ink]]);
 const pen=gradient(g,0,water,0,h,[[0,ink],[.65,blue],[1,ink]]);
 const horizon=x=>water+(3*sin(17*x-4*t)+4*cos(9*x+1.9*t)+2*sin(27*x+2*t))
   -h*.077*bell((x-.77-.052*sin(3*t))/.158)-h*.028*bell((x-.22)/.158);
 // Each ripple is split into nibs. The spaces change in width and length
 // with distance. Seeded phase keeps stills and motion frames in register.
 const layers=mono?72:113;
 const end=h-water+h*.17;
 for(let j=0;j<layers;j++){
  const z=j/layers;
  const step=end*(.60+.8*z)/layers;
  const yy=end*z*(.6+.4*z);
  const thick=step*(.42+.86*ramp(.04,.55,z)+.18*sin(j*.72));
  g.fillStyle=sea;
  g.globalAlpha=mono?1:(.30+.70*ramp(.0,.29,z));
  g.beginPath();
  const level=(x)=>horizon(x)+yy+z*(9*sin(6*x+8*z-3*t)+4*cos(24*x-18*z+5*t))
    +(.44+z)*(1.82*sin(43*x+9*z+5*t)+1.25*sin(32*x-31*z-5*t));
  for(let i=0;i<=148;i++){
   const x=i/148,y=level(x);
   i?g.lineTo(w*x,y):g.moveTo(w*x,y);
  }
  for(let i=148;i>=0;i--){
   const x=i/148;
   g.lineTo(w*x,level(x)+thick*(.98+.20*sin(30*x+j+3*t)+.12*cos(56*x-j)));
  }
  g.closePath();g.fill();
 }
 g.globalAlpha=1;
 let seed=841;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 g.fillStyle=paper;
 for(let i=0;i<(mono?360:1030);i++){
  const z=random(),r=random();
  const x=r*1.2-.11+(t-.6)*(.12+z*.12)*sin(i*17);
  const y=horizon(x)+z*end*(.62+.38*z);
  const len=w*.003+w*(.07+.158*z)*pow(random(),3);
  const height=(.32+z*.88)*(.5+random()*1.9);
  const pitch=.024*cos(17*r+6*z-5*t)*len;
  g.globalAlpha=mono?1:.13+.65*random();
  g.beginPath();
  g.moveTo(x*w,y);
  g.quadraticCurveTo(x*w+len*.42,y+height+pitch*.35,x*w+len,y+pitch);
  g.quadraticCurveTo(x*w+len*.63,y-height+pitch*.52,x*w,y);
  g.fill();
 }
 g.globalAlpha=1;
 // A raking edge uncovers one line at a time. The same opening is
 // available to a touch, a mouse and the left and right arrow keys.
 if(gesture&&gesture.reveal<1){
  const mask=new Path2D();
  const step=max(2.1,h/183);
  for(let j=0;j<188;j++){
   const tip=(gesture.reveal*1.27-.085+.071*sin(j*2.49)+.025*cos(j*1.14))*w;
   mask.moveTo(-1,j*step);
   mask.lineTo(tip,j*step);
   mask.lineTo(tip+w*.092,(j+.32)*step);
   mask.lineTo(tip-w*.12,(j+1.13)*step);
   mask.lineTo(-1,(j+1.13)*step);mask.closePath();
  }
  g.clip(mask);
 }
 g.translate(headX,headY);g.scale(scale,scale);
 g.rotate(turn);
 // A moving caudal joint changes the silhouette all the way to the flukes.
 const caudal=`C714 ${2+10*snap} 799 ${tip+53} 864 ${tip}
   C884 ${tip-18} 854 ${tip-73} 814 ${tip-114}
   C871 ${tip-101} 902 ${tip-55} 908 ${tip-27}
   L908 ${tip-17} Q909 ${tip-9} 916 ${tip-17}
   C936 ${tip-32} 995 ${tip-12} 1020 ${tip+61}
   C976 ${tip+34} 929 ${tip+11} 895 ${tip+17}
   C856 ${tip+24} 819 ${tip+93} 696 58`;
 const body=new Path2D(`M10 -13 C45 -39 155 -49 202 -52
  Q220 -57 235 -55 Q248 -64 284 -65
  C413 -74 546 -29 614 -18 Q641 -13 658 -24
  Q673 -35 693 -29 Q678 -17 696 -12
  ${caudal} C603 85 499 105 377 99 C251 94 109 71 35 37
  Q-4 18 1 5 L10 3 Q7 -4 10 -13 Z`);
 g.fillStyle=paper;g.fill(body);
 g.fill(new Path2D("M272 50 Q345 37 385 94 Q457 177 535 199 Q470 205 407 166 C355 138 297 110 272 50 Z"));
 g.fillStyle=pen;
 g.fill(new Path2D("M0 2 C96 -1 166 -6 228 -4 Q248 -3 251 4 C218 -5 72 11 0 6 Z"));
 g.fill(new Path2D("M251 -7 Q263 -11 269 -7 Q261 -2 251 -7 Z"));
 g.fill(new Path2D("M286 54 Q330 30 363 66 Q405 112 425 133 Q389 106 359 72 Q328 39 286 54 Z"));
 for(let i=0;i<7;i++){
  const y=i*5.6;
  g.beginPath();g.moveTo(25+y*1.04,11+y*.82);
  g.bezierCurveTo(126,15+y*1.65,185,12+y*1.5,287+i*9,39+y*1.64);
  g.bezierCurveTo(184,15+y*1.5,111,18+y*1.65,25+y*1.04,11+y*.82);
  g.fill();
 }
 g.save();g.clip(body);g.fillStyle=sea;
 for(let j=0;j<11;j++){
  const depth=74+3.7*j;
  g.globalAlpha=mono?1:.33+.055*j;
  g.beginPath();g.moveTo(395+j*6,depth);
  g.bezierCurveTo(597,depth-12,700,depth-50,860,tip+j*4+28);
  g.bezierCurveTo(719,depth-45,610,depth-9,395+j*6,depth);g.fill();
 }
 g.restore();
}
