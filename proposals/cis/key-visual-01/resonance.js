// C. A single three-dimensional armature. In plan the ribs sweep around
// an oval. From the side they describe the leading and trailing edges of
// two flukes. Only the viewing angle changes when the reader turns it.
function resonance({g,w,h,portrait,square,read,t,crop,mono,dark,ink,paper,blue,light,gesture}){
 const near=crop==="close",far=crop==="quiet";
 const ribs=mono?108:portrait?164:242;
 const angle=gesture?gesture.angle:1.93-2.54*(.10+.84*t);
 const turn=.015+angle*.38,roll=-.103-.218*angle;
 const cc=cos(angle),ss=sin(angle);
 const ca=cos(turn),sa=sin(turn),cr=cos(roll),sr=sin(roll);
 const cast=(x,y,z)=>{
  const X=x*ca+z*sa,Z=z*ca-x*sa,Y=y*cc-Z*ss,Q=Z*cc+y*ss;
  const perspective=1/(1-.17*Q);
  return [(X*cr-Y*sr)*perspective,(X*sr+Y*cr)*perspective,Q];
 };
 const sections=[];
 let left=Infinity,right=-Infinity,up=Infinity,down=-Infinity;
 for(let i=0;i<ribs;i++){
  const a=TAU*(i+.5)/ribs;
  const cx=sin(a),cz=cos(a),f=abs(cx);
  const b=.528*pow(1-f,3.65)-.486*pow(f,4.8)-.02;
  const top=.067-.41*pow(f,.32)-.157*pow(f,3.5);
  const cy=cz>0?top:b;
  const size=.006+.18*pow(1-f,.69);
  const k=a*2.5+.37*sin(a*3)+.3;
  const main=size*(.9+.28*sin(3*a+1.01)),minor=size*.65;
  const y=cy+.029*sin(3*a);
  const z=cz*(.562+.062*sin(3*a+.75))+.169*sin(a*2);
  const v1=[cx*cos(k)*main*1.8,sin(k)*main,cz*cos(k)*main*3.2];
  const v2=[-cx*sin(k)*minor*1.8,cos(k)*minor,-cz*sin(k)*minor*2.9];
  const dot=(u,v)=>cast(cx+v1[0]*u+v2[0]*v,y+v1[1]*u+v2[1]*v,z+v1[2]*u+v2[2]*v);
  const d=dot(0,0)[2];
  const path=new Path2D();
  for(let j=0;j<=40;j++){
   const q=TAU*j/40;
   const [x,y]=dot(cos(q),sin(q));
   left=min(left,x);right=max(right,x);up=min(up,y);down=max(down,y);
   j?path.lineTo(x,y):path.moveTo(x,y);
  }
  path.closePath();
  sections.push({path,d,a});
 }
 sections.sort((a,b)=>a.d-b.d);
 const roof=mix(.039,portrait?.358:square?.366:.415,read);
 const span=mix(.883,portrait?.905:square?.82:.722,read);
 const radius=min(w*span/(right-left),h*(.943-roof)/(down-up))*(near?1.54:far?.681:1);
 const ox=w*mix(.5,portrait?.51:square?.531:.621,read)-radius*(left+right)/2;
 const oy=max(h*roof-radius*up,h*((.98+roof)/2)-radius*(up+down)/2);
 g.translate(ox,oy);g.scale(radius,radius);
 for(const {path,d,a} of sections){
  const front=ramp(-.81,.89,d);
  const gleam=.56+.44*cos(a*4+.46);
  g.globalAlpha=mono?1:.092+.186*front;
  g.fillStyle=paper;g.fill(path);
  g.globalAlpha=mono?1:.31+.31*front+.36*gleam;
  g.strokeStyle=mono?ink:blend(blue,ink,front*.51+gleam*.46);
  g.lineWidth=(mono?1.28:portrait?.7+.65*front:1.26+1.03*front)/radius;
  g.stroke(path);
 }
}
