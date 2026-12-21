// Lower the tip to the true upper contour of the skull. The path in the
// approved artwork is absolute cubic Béziers in one local frame. The source
// itself stays untouched. All calculations are in that frame until placement.
const numbers=d=>d.match(/-?(?:\d*\.)?\d+/g).map(Number);
const round=x=>+x.toFixed(6);
const placed=(n,i)=>round(n*.8408824+(i===0?309.54182:59.96691));

function limits(points,axis){
  let min=points[axis],max=min;
  for(let i=axis;i+6<points.length;i+=6){
    const a=points[i],b=points[i+2],c=points[i+4],d=points[i+6];
    min=Math.min(min,d);max=Math.max(max,d);
    // Derivative / 3 is A*t^2 + B*t + C.
    const A=-a+3*b-3*c+d, B=2*(a-2*b+c), C=b-a;
    const root=B*B-4*A*C;
    const ts=Math.abs(A)<1e-12?[-C/B]:root<0?[]:
      [(-B-Math.sqrt(root))/(2*A),(-B+Math.sqrt(root))/(2*A)];
    for(const t of ts)if(t>0&&t<1){
      const s=1-t,v=a*s*s*s+3*b*s*s*t+3*c*s*t*t+d*t*t*t;
      min=Math.min(min,v);max=Math.max(max,v);
    }
  }
  return [min,max];
}
const curves=ps=>"M"+ps.slice(0,2).map(round).join(" ")+"C"+ps.slice(2).map(round).join(" ")+"Z";
function rotate(angle,x,y,cx,cy){
  const u=x-cx,v=y-cy;
  return [cx+u*Math.cos(angle)-v*Math.sin(angle),cy+u*Math.sin(angle)+v*Math.cos(angle)];
}
function joints(degrees,start,stop){
  // A train of tiny rotations along the existing spine. Use zero bend rate at
  // both ends. Farther out, the whole tip receives one net rigid rotation.
  const result=[],count=100;
  for(let i=0;i<count;i++){
    const t=(i+.5)/count, x=start+(stop-start)*t, u=x-1016;
    const y=143-.12*u-.00118*u*u;
    const r=degrees*Math.PI/180*6*t*(1-t)/count;
    result.push({x,y,r});
  }
  return result.reverse();
}
function pose(ps,knees,rigid){
  const [left,right]=limits(ps,0),mid=(left+right)/2;
  const result=[];
  for(let i=0;i<ps.length;i+=2){
    let x=ps[i],y=ps[i+1];
    const station=rigid?mid:x;
    for(const joint of knees)if(station>joint.x)[x,y]=rotate(joint.r,x,y,joint.x,joint.y);
    result.push(x,y);
  }
  return result;
}
export function lower(source,start=1020,stop=1240){
  const all=source.match(/M[^M]+?Z/g);
  if(!all||all.length!==32||all.some(d=>!/^[MCZ\d. \-]+$/.test(d)))throw Error("Inspect master contours");
  const p=all.map(numbers);
  const top=limits(p[0],1)[0];
  const originalPeak=limits(p[6],1)[0];
  if(Math.abs(placed(top,1)-49.38)>.02 || Math.abs(placed(originalPeak,1)-15.955)>.01)throw Error("Inspect skull and tail");
  let low=0,high=25;
  for(let step=0;step<39;step++){
    const angle=(low+high)/2;
    const y=limits(pose(p[6],joints(angle,start,stop),false),1)[0];
    if(y<top)low=angle;else high=angle;
  }
  const adjusted=all.slice(), hinges=joints((low+high)/2,start,stop);
  // Only the caudal contour and the seven detached chevrons move.
  for(const i of [6,25,26,27,28,29,30,31])adjusted[i]=curves(pose(p[i],hinges,i!==6));
  const tip=limits(numbers(adjusted[6]),1)[0];
  if(Math.abs(tip-top)>.000002)throw Error("Tail and head do not align");
  const left=placed(limits(p[1],0)[0],0);
  const right=placed(limits(numbers(adjusted[6]),0)[1],0);
  const foot=placed(limits(p[12],1)[1],1);
  const headY=placed(top,1),tailY=placed(tip,1);
  const stats={left,right,width:round(right-left),headY,tailY,oldY:placed(originalPeak,1),foot,
    height:round(foot-headY),turn:round((low+high)/2)};
  return {raw:adjusted.join(" "),stats};
}
