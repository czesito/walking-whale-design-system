import {board,pt,path,seq,pi,trace,between,line,fine,detail,frame,shadow} from "./engrave.mjs";
const iso=(u,v,z=0)=>[456+1.13*u-.83*v,312+.48*u+.595*v-z];
const turn=(x,y,z,q)=>iso(...[[x,y],[-y,x],[-x,-y],[y,-x]][q],z);
function corners(r,z,cut=0){
  return [[-r+cut,-r],[r,-r],[r,r],[-r,r],[-r,-r+cut]].map(([x,y])=>iso(x,y,z));
}
function block(r,z,h,top="stock",cut=0){
  const low=corners(r,z,cut),high=corners(r,z+h,cut),flat=(a,b)=>board([high[a],high[b],low[b],low[a]],3,"ink");
  const brushing=(a,b,n)=>fine(seq(n,(t,i)=>line(between(high[a],high[b],t),between(low[a],low[b],t),i%3===0?2:1.15,"cut")));
  return flat(1,2)+flat(2,3)+brushing(1,2,Math.floor(r*.55))+brushing(2,3,Math.floor(r*.27))+
    board(high,3.3,top);
}
function pad(x,y,r,q,cls="stock",w=2){
  return path(trace(t=>turn(x+r*Math.cos(2*pi*t),y+r*Math.sin(2*pi*t),3,q),20)+"Z",w,cls);
}
const tracePath=points=>"M"+points.map(pt).join("L");
function routes(q){
  let tracks="";
  for(let k=-6;k<=6;k++){
    const edge=k*12,len=153-Math.abs(k)*2;
    const end=k===0?198:197-(k%2===0?11:0);
    const off=edge+k*4;
    const endx=off+(Math.abs(k)===6?Math.sign(k)*12:0);
    const route=[[edge,114],[edge,len],[off,len+Math.abs(k*4)],[off,169],[endx,181],[endx,end]];
    tracks+=path(tracePath(route.map(([u,v])=>turn(u,v,3,q))),k%4===0?3.15:2.15,"hatch");
    tracks+=pad(endx,end,4.4,q,"stock")+pad(endx,end,1.4,q,"solid",.55);
  }
  return tracks;
}
function wing(q,x){
  const front=[[x,94,40],[x,112,40],[x,120,34],[x,122,11],[x,128,7],[x,138,7],[x,138,3],[x,124,3],[x,117,7],[x,114,31],[x,110,34],[x,94,34]];
  const edge=front.map(([u,v,z])=>turn(u-3.5,v,z,q)),back=front.map(([u,v,z])=>turn(u+3.5,v,z,q));
  let out=board([...edge.slice(0,6),...back.slice(0,6).reverse()],1.8,"stock");
  if(q<2)out+=board(back,1.5,"solid");else out+=board(edge,1.5,"solid");
  return out;
}
function leads(q){return seq(13,(_,k)=>wing(q,k*12-72));}
function circuitBoard(){
  return block(212,-19,19,"stock",19)+detail(board(corners(203,1,18),1.5,"stock")+
    [0,1,2,3].map(q=>routes(q)+pad(170,170,16,q,"solid",2.3)+pad(170,170,10,q,"stock",1.4)).join(""))+
    fine([0,1,2,3].map(q=>seq(11,(t,i)=>{
      const s=i*4;
      return path(tracePath([[108+s,184],[108+s,141+s*.55],[144+s*.4,108+s],[183,108+s]].map(([x,y])=>turn(x,y,2,q))),1.2,"hatch");
    })).join(""));
}
function packageTop(){
  const d=block(98,19,42,"solid",12)+board(corners(92,66,8),2.65,"stock");
  const withTop=(x,y)=>iso(x,y,67);
  const ring=(r,cls)=>path(trace(t=>withTop(-64+r*Math.cos(t*2*pi),-64+r*Math.sin(t*2*pi)),32)+"Z",1.7,cls);
  return d+detail(ring(11,"solid")+ring(6,"stock")+
    path(tracePath([[5,61],[64,61],[64,52],[5,52]].map(([x,y])=>withTop(x,y)))+"Z",1.6,"ink")+
    line(withTop(5,42),withTop(53,42),2.6))+
    fine(seq(38,(s,i)=>line(withTop(-90,-35+s*123),withTop(-71+38*s+.7*(i%4),-35+s*123),.9+i%3*.25,"hatch"))+
      seq(24,(s,i)=>line(withTop(-40+s*128,-90),withTop(-40+s*128,-78+15*s+1.3*(i%4)),1.1,"hatch")));
}
export function circuit(){
 const d=shadow(474,493,211,43,-.02)+circuitBoard()+detail(leads(2)+leads(3))+packageTop()+detail(leads(1)+leads(0));
 return frame(d,"A square chip with bent leads and paired copper traces, seen obliquely on a circuit board.");
}
