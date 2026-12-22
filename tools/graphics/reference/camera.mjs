import {times,polar,point,box,oval,arc,dot,line,stroke,path,plane,ground,move} from "./drawing.mjs";

// Front elevation. The interrupted ring, aperture and finder stay aligned
// across the three drawings. A dark half-tone, an inset and a cut silhouette.
function lens(v){
  const a=v==="a",b=v==="b",c=v==="c";
  const circle=(r,f,w=0,s="")=>dot(0,0,r,f,w,s);
  const edge=(r,start,end,w,col)=>arc(0,0,r,start,end,w,col);
  const ribs=(r,len,count,start,sweep,width,ink)=>times(count,(i,t)=>{
    const d=start+t*sweep;
    return stroke(polar(0,0,r,d),polar(0,0,r+len,d),width,ink);
  });
  let g=circle(193,"p");
  if(a){
    g+=circle(183,"i",3.3)+circle(180,"p")+circle(175,"",1.5,"t");
    g+=ribs(167,12,224,0,358.39,1.38,"t")+ribs(164,16,43,6,110,2.75,"");
    g+=circle(165,"p",3)+circle(161,"",1.4)+edge(158,30,156,2.6,"t")+circle(152,"i",2.4);
    g+=ribs(141,9,86,0,355.82,1.6,"b")+circle(137,"p")+circle(130,"",2.5);
    g+=ribs(122,5,56,5,354,1.5,"t")+circle(119,"p",2.7)+circle(115,"",1.3)+circle(110,"i");
    g+=edge(105,45,200,1.7,"b")+edge(105,255,391,1.35,"b")+edge(99,36,105,2,"b");
  }else if(b){
    g+=circle(178,"i")+circle(172,"p")+circle(153,"i");
    g+=ribs(157,11,45,6,146,2.8,"")+edge(169,169,213,3,"t");
    g+=circle(136,"p")+circle(128,"",3.3)+circle(112,"i");
    g+=edge(103,38,144,3.8,"b")+edge(103,208,254,2,"b");
    g+=times(3,i=>dot(...polar(0,0,144,222+i*9),2.9,"p"));
  }else{
    g+=circle(172,"i")+circle(145,"p")+circle(132,"i");
  }
  // Seven tangent blades. The central opening stays unprinted.
  const r=c?48:b?38:33;
  g+=times(7,(i)=>{
    const angle=i*360/7+5;
    const from=polar(0,0,r,angle);
    const via=polar(0,0,55,angle+66);
    const to=polar(0,0,96,angle+79);
    if(c)return path("M"+point(from)+"L"+point(polar(0,0,116,angle+75))+"L"+point(polar(0,0,r+19,angle+22))+"Z","p");
    return line("M"+point(from)+"Q"+point(via)+" "+point(to),a?2:3.3,"b");
  });
  g+=path("M"+times(7,i=>point(polar(0,0,r+1,i*360/7+5))+" ")+"Z","p");
  if(a){
    g+=times(10,(i,t)=>edge(58+i*3.2,194+25*t,267-17*t,1.3,"b"));
    g+=oval(-44,-48,13,8,"p")+dot(-28,-63,3.8,"p");
  }else if(b)g+=dot(-54,-55,9,"p");
  if(!c){
    g+=path("M-8 -145L8 -145L0 -137Z","p");
    g+=times(4,i=>dot(...polar(0,0,a?158:162,270+i*8),a?2:2.9,"i"));
  }
  return move(511,339,0,g);
}
function knob(x,y,w,h,v){
  const a=v==="a",c=v==="c";
  let g=box(x+8,y-6,w-16,12,5,"i")+box(x,y,w,h,4,c?"i":"p",c?0:a?2.6:4.3);
  if(c)return g;
  g+=box(x+1,y+h-7,w-2,6,1,"i");
  g+=times(a?Math.floor(w/3.2):Math.floor(w/8),(i,t)=>
    stroke([x+4+(w-8)*t,y+3],[x+4+(w-8)*t,y+h-11],a?1.3:2.8,a?"t":""));
  if(a)g+=stroke([x,y+4],[x+w,y+4],1.25);
  return g;
}
function screw(x,y){
  return dot(x,y,6,"p",1.6)+stroke([x-3,y+2],[x+3,y-2],1.45);
}
function glass(x,y,w,h,v){
  const a=v==="a",c=v==="c";
  let g=box(x,y,w,h,8,c?"p":"i");
  if(c)return g;
  g+=box(x+6,y+6,w-12,h-12,4,"p")+box(x+11,y+11,w-22,h-22,3,"i");
  g+=line(`M${x+18} ${y+h-20}l${h-37} ${37-h}m-1 13l-10 10`,a?2.6:3.8,"b");
  if(a)g+=times(5,i=>line(`M${x+w-18-4*i} ${y+h-15}l${i*3+2} ${-3*i-2}`,1.1,"b"));
  return g;
}
export function camera(v){
  const a=v==="a",b=v==="b",c=v==="c",body="M128 144Q128 116 157 116H803Q832 116 832 144V467Q832 505 795 505H165Q128 505 128 467Z";
  let g=ground(478,530,370,v);
  for(const [x,w] of [[102,38],[823,38]]){
    g+=box(x,217,w,48,12,"i")+box(x+10,227,w-20,28,6,"p");
  }
  g+=box(146,97,127,23,5,"i")+knob(156,75,101,31,v);
  g+=box(430,98,100,22,4,"i")+box(417,85,126,17,3,"i");
  g+=knob(596,75,78,43,v)+box(700,90,40,27,4,"i")+box(696,82,48,14,4,"i")+knob(751,93,55,29,v);
  g+=path(body,c?"i":"p",a?3.5:b?5.4:0);
  if(!c){
    g+=box(129,217,702,255,7,b?"i":"p",a?2.8:2);
    g+=line("M131 209H829M131 479H829",a?1.45:2.35);
    if(a){
      // Two sets of fine diagonal marks follow the metal panels.
      for(const [left,right] of [[145,459],[581,815]]){
        for(let i=left-224;i<right;i+=7){
          const u=Math.max(left,i),w=Math.min(right,i+229);
          if(u+2<w)g+=stroke([u,231+u-i],[w,231+w-i],1.05,"t");
        }
        for(let i=left-221;i<right;i+=9){
          const u=Math.max(left,i),w=Math.min(right,i+229);
          if(u+2<w)g+=stroke([u,458-u+i],[w,458-w+i],.94,"t");
        }
      }
      g+=times(12,(i,t)=>line(`M${132+2.25*i} ${140-17*t}V204M${132+2.25*i} 219V${469+i*.5}M${828-i*2.35} ${145-22*t}V205M${828-2.35*i} 220V${467+t*11}`,1.25,"t"));
      g+=line("M143 132Q151 123 166 123H791Q810 123 817 132M147 489Q167 498 192 498H791",1.35,"t");
      g+=screw(327,162)+screw(655,162)+screw(175,487)+screw(782,487);
      g+=line("M224 264Q226 244 246 246L302 248L301 297",3);
      g+=box(261,259,22,38,8,"i")+dot(272,276,6,"p");
    }else{
      g+=times(22,i=>line(`M${150+i*6} 241v${i<4?181:i<10?52:20}`,1.85,"b"));
      g+=times(15,i=>line(`M${717+i*6} ${389+i*1.8}v${58-i*1.8}`,2,"b"));
      g+=line("M147 158V193M813 140V192",3.7);
    }
    g+=line("M137 489H343M677 489H813",a?1.8:4.5);
  }else{
    g+=line("M128 210H366M656 210H832M128 472H383M633 472H832",11,"b");
  }
  g+=glass(173,134,108,63,v)+glass(696,137,83,56,v);
  if(a){
    g+=box(352,135,56,55,9,"p",2.2);
    g+=times(8,i=>line(`M${360+i*5.6} 141v41`,1.55,"t"));
    g+=box(728,265,66,134,13,"p",2.6)+times(11,i=>line(`M739 ${276+i*10.7}h44`,1.6,"t"));
  }else g+=dot(369,162,b?17:20,c?"p":"i");
  if(!c){
    g+=dot(226,372,37,"p",a?3:0)+dot(226,372,28,"i")+dot(226,372,19,"p");
    g+=move(226,372,-29,box(-8,-8,16,60,7,"i")+dot(0,0,4,"p"));
  }else g+=dot(221,369,23,"p");
  g+=lens(v);
  return plane(g);
}
