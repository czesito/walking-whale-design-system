import {times,fmt,move,stroke,line,box,path,oval,dot,plane,wave} from "./drawing.mjs";

// The two tines share the same silhouette and breather hole. Keep the slit
// open all the way from the tip. Engraved arcs follow the flare of the nib.
export function pen(v){
  const a=v==="a",b=v==="b",c=v==="c",w=a?3.2:4.7;
  const nib="M-454 0C-396 -18 -312 -53 -262 -95C-224 -67 -197 -59 -148 -54L-148 54C-197 59 -224 67 -262 95C-312 53 -396 18 -454 0Z";
  let d=path(nib,c?"i":"p",c?0:w);
  if(a||b){
    d+=path("M-441 1C-349 20 -285 31 -258 65Q-220 47 -157 40L-155 55Q-220 61 -262 95C-305 57 -398 17 -441 1Z","i");
    d+=line("M-422 5Q-316 40 -261 81Q-212 52 -169 51",a?1.8:3.35,"b");
    d+=line("M-400 -13Q-322 -37 -261 -80Q-231 -60 -163 -50",a?2.3:3.35);
    d+=path("M-281 -43Q-250 -33 -230 -30Q-206 -27 -182 -34L-179 -45Q-217 -37 -252 -56Z","i");
    if(a){
      d+=times(17,(i,t)=>line(`M-${fmt(371-6*t)} ${fmt(-14-4*t)} Q-286 ${fmt(-35+12*t)} -${fmt(263-6*t)} ${fmt(-72+27*t)}`,1.1,"t"));
      for(const dir of [-1,1]){
        d+=line(`M-295 ${dir*15}C-245 ${dir*8} -226 ${dir*42} -182 ${dir*22}M-288 ${dir*19}C-251 ${dir*16} -224 ${dir*48} -180 ${dir*26}`,1.6,"t");
        d+=times(8,(i,t)=>dot(-260+9*i,dir*(13+6*t),1.6,"i"));
      }
      d+=line("M-271 2Q-238 -12 -201 -5L-182 2Q-230 14 -271 2Z",2);
      d+=oval(-202,1,14,6,"i");
      d+=line("M-264 49Q-229 42 -193 37M-261 57Q-220 45 -187 40",1.5,"t");
      d+=times(12,(i,t)=>line(`M-${fmt(266+8*t)} ${fmt(46+10*t)}L-${fmt(287+12*t)} ${fmt(22+11*t)}`,1.1,"t"));
    }
  }
  d+=line(c?"M-428 0H-312":"M-455 0H-312",a?3.1:b?4.8:10,c?"b":"");
  d+=dot(-309,0,a?10:b?12:17,c?"p":"i");
  if(a)d+=oval(-309,0,16,16,"",1.9);
  d+=dot(-452,0,5,"i");

  // Grip, barrel and the posted cap. Subtle changes of curvature are visible
  // in the highlight. The notch at the collar is present even in silhouette.
  const grip="M-164 -60C-121 -46 -51 -55 -3 -63L-3 63C-51 55 -121 46 -164 60Z";
  const body="M-1 -68Q127 -70 273 -57V57Q129 70 -1 68Z";
  const cap="M126 -78Q307 -83 400 -65Q443 -56 442 0Q443 56 400 65Q307 83 126 78Z";
  d+=path(grip,"i")+path(body,c?"i":"p",c?0:w);
  if(!c){
    d+=path("M-153 -38Q-84 -30 -10 -44V-25Q-90 -13 -153 -20Z","p");
    d+=line("M-154 40Q-108 32 -13 43",a?2:5,"b");
    d+=path("M0 1L155 -1V68H0Z","i");
    d+=line("M7 -52H137M5 51H137",2.1,"t");
    if(a){
      d+=times(16,(i,t)=>line(`M-150 ${fmt(1+t*31)}Q-92 ${fmt(-3+30*t)} -17 ${fmt(1+t*31)}`,1,"b"));
      d+=times(18,(i,t)=>line(`M7 ${fmt(-18+18*t)}L134 ${fmt(-25+25*t)}`,.95,"t"));
      d+=times(12,(i,t)=>line(`M6 ${fmt(37+t*23)}H137`,1.04,"b"));
    }
  }
  for(const [x,h] of [[-165,60],[-2,68],[128,78]]){
    if(!a)d+=line(`M${x-8} ${-h-5}v${2*h+10}`,b?8:13,"b");
    d+=box(x,-h-2,14,2*h+4,4,"i");
    if(a)d+=line(`M${x+5} ${-h+1}v${2*h-5}`,2.2,"b");
  }
  d+=path(cap,c?"i":"p",c?0:w);
  if(c){
    d+=line("M149 -82V83",10,"b");
    d+=path("M217 -46L384 -44L401 -27L217 -29Q186 -38 217 -46Z","p");
  }else{
    d+=path("M128 -5Q359 -10 411 -35Q430 -43 434 -32Q460 61 392 66Q295 82 128 78Z","i");
    d+=line("M142 50Q292 52 397 40",a?2.3:5,"b");
    d+=line("M398 -65Q418 -6 397 64M386 -66Q404 4 385 65",a?2.3:3.9);
    if(a){
      d+=times(18,(i,t)=>line(wave(12,k=>[143+k*256,-69+10*k*k+39*t*(.95-.3*k)]),1.02,"t"));
      d+=times(20,(i,t)=>line(wave(12,k=>[141+k*244,30+43*t-(5+6*t)*k*k]),.93,"b"));
      d+=times(14,(i,t)=>line(`M${fmt(390+39*t)} ${fmt(-62+27*t)}Q${fmt(420+28*t)} -3 ${fmt(390+39*t)} ${fmt(61-24*t)}`,1,"t"));
    }
    d+=box(125,-79,15,158,2,"i")+box(151,-79,22,158,2,"i");
    d+=line("M145 -75V75M156 -77V77M165 -76V76",a?2.25:3.5,"b");
    d+=line("M180 2V73",3,"b");
    if(a)d+=times(23,i=>line(`M157 ${-70+i*6}l9 3`,1.5,"b"));
    d+=path("M204 -33Q205 -50 233 -51L370 -49Q393 -45 391 -24L230 -23Q210 -21 204 -33Z","p",a?3.3:5.3);
    d+=line("M223 -32H377L371 -39",a?2:3.35);
    d+=dot(225,-35,6,"i");
  }
  const written=c?"":path("M72 493C33 511 35 538 136 536C256 531 359 513 479 524C332 522 226 546 108 543C56 542 13 521 72 493Z","i");
  return plane(written+move(480,298,-25.6,d));
}
