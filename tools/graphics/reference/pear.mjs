import {times,point,wave,move,line,stroke,path,oval,dot,plane,ground} from "./drawing.mjs";
const contour=[
  [[411,120],[353,112],[329,154],[313,219]],
  [[313,219],[292,299],[191,294],[186,389]],
  [[186,389],[182,474],[287,546],[393,519]],
  [[393,519],[472,555],[596,488],[594,396]],
  [[594,396],[593,311],[527,284],[511,230]],
  [[511,230],[493,171],[492,104],[411,120]]
];
const bez=(p,t)=>p[0].map((x,j)=>x*(1-t)**3+3*p[1][j]*(1-t)**2*t+3*p[2][j]*(1-t)*t*t+p[3][j]*t**3);
const at=(z)=>{
  const k=(z+6)%6;
  return bez(contour[Math.floor(k)],k%1);
};
const around=(z,s)=>{const [x,y]=at(z);return [398+(x-398)*s,347+(y-347)*s];};
const outer=seq=>"M411 120"+seq.map(p=>"C"+p.slice(1).map(point).join(" ")).join("")+"Z";
const flank=(z,t)=>{const [x,y]=at(z);return [x+(10+67*Math.sin(Math.PI*(z-3)/3))*t,y+17*t];};

function leaf(v){
  const a=v==="a",b=v==="b";
  const top=[[426,87],[554,69],[558,5],[771,66]];
  const bottom=[[426,87],[572,98],[598,221],[771,66]];
  const stem="M412 130Q404 61 473 34L482 50Q425 66 430 130Z";
  const shape="M426 87C554 69 558 5 771 66C598 221 572 98 426 87Z";
  let s=path(stem,"i")+path(shape,a?"p":"i",a?3.4:0);
  if(a){
    s+=line("M419 116Q415 66 469 43",1.45,"b");
    s+=oval(477,42,5,8,"p",2.6);
  }
  const mid=t=>{const [x,y]=bez(top,t),q=bez(bottom,t);return [(x+q[0])/2,y+.45*(q[1]-y)-6*Math.sin(Math.PI*t)];};
  if(a||b){
    for(const d of [-1,1]){
      const end=d<0?top:bottom;
      s+=times(a?43:12,(i,t)=>{
        const h=.12+t*.824,base=mid(h-.15*Math.sin(Math.PI*h)),tip=bez(end,h);
        return line("M"+point(base)+"Q"+point([base[0]+(tip[0]-base[0])*.69,base[1]+(tip[1]-base[1])*.3])+" "+point(tip),a?(i%6===0?2.4:d===1?1.65:.98):2.9,a?(i%6===0?"":"t"):"b");
      });
    }
  }
  s+=line(wave(38,mid),a?4.5:b?5:12,a?"":"b");
  if(a)s+=line(wave(36,t=>[mid(t)[0],mid(t)[1]-2]),1,"b");
  return s;
}
export function pear(v){
  const a=v==="a",b=v==="b",c=v==="c";
  let s=ground(454,537,303,v)+leaf(v);
  // The back follows the section on its right side.
  s+=path(wave(110,t=>flank(3+3*t,1))+"L396 120L368 288L393 520Z","i");
  if(a||b)s+=times(a?29:5,(i,t)=>line(
    wave(66,f=>flank(3.09+f*(2.83-.67*t),.04+.9*t)),a?.98:2,"b"));
  if(a)s+=times(53,(i,t)=>stroke(flank(3.24+t*1.93,.2+.5*t),flank(3.22+t*1.93,.96),1.2,"b"));
  s+=path(outer(contour),c?"i":"p",a?3.3:b?5.7:0);
  if(c){
    s+=line(wave(84,t=>around(3.17+t*2.61,.98)),14,"b");
  }else{
    s+=line(wave(158,t=>around(6*t,.955)),a?1.55:2.65,a?"t":"");
    if(a){
      // A fixed stipple follows the skin. No noise or bitmap overlays.
      s+=times(236,(i,t)=>dot(...around(t*6,.933-.078*(.5+Math.cos(i*135.8)*.5)),Math.sin(i*53)*.43+1.13,i%5?"m":"i"));
      s+=times(87,(i,t)=>line(wave(7,f=>around(2.64-1.66*t+f*.066,.974+.019*f)),.96,"t"));
      s+=times(64,(i,t)=>line(wave(12,f=>around(3.33+1.48*t+.046*f,.964-.1*(1-t)*f)),.87,"t"));
    }else{
      s+=times(21,(i,t)=>line(wave(6,f=>around(3.11+1.12*t+.04*f,.98-.07*(1-t)*f)),2.2));
    }
  }
  // One fine seam leads from the stem through the chambers to the calyx.
  const cut=c?"b":"";
  s+=line("M421 130Q398 138 379 128M405 139C429 238 382 285 395 368C407 453 375 467 393 513",a?2.1:b?3.6:9,cut);
  if(a)s+=line("M412 140C441 240 372 284 395 369Q400 433 383 477",1.28,"t");
  if(!c){
    s+=path("M395 326C372 286 311 323 318 396C321 425 369 458 396 419C416 454 480 428 475 376C472 340 429 300 395 326Z","p",a?1.6:0);
    s+=line("M395 316Q388 364 396 425",a?2:3);
    if(a)s+=times(19,(i,t)=>line(wave(16,k=>[323+61*k,393-26*t+33*Math.sin(k*Math.PI)*(1-t)+28*k]),.97,"t"));
    s+=line("M344 354Q355 314 382 340M408 339C437 310 463 350 459 382Q456 414 417 416",a?1.8:3.5);
  }
  for(const [x,y,angle] of [[360,382,-16],[433,375,21]]){
    const seed=path("M0 -39Q-31 3 -19 20Q0 48 18 20Q29 3 0 -39Z",c?"p":"i");
    const gloss=a?line("M-11 -6Q-23 18 -3 25",3.1,"b")+line("M-6 -10Q-15 6 -8 16",1.4,"b"):b?line("M-8 -4Q-17 15 -4 20",4,"b"):"";
    s+=move(x,y,angle,seed+gloss);
  }
  s+=path("M354 524Q371 501 382 509L371 489L394 506L415 485L407 509L436 500L419 520L400 514L390 538L380 518Z","i");
  if(a)s+=line("M392 504L375 515M400 511L421 505",1.4,"b");
  return plane(s);
}
