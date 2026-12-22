// Three readings of C. The same stack of spatial ribs can curl into a
// sphere. Project each rib only after turning the whole object in space.
function sculpture(canvas,{shape="fin",t=0,reply=0,shade=false,look=0,hover=0,acting=0,small=false,large=false}){
 const size=large?440:small?176:288;
 if(canvas.width!==size||canvas.height!==size){canvas.width=canvas.height=size;}
 const c=canvas.getContext("2d");
 const lens=shape==="lens",shell=shape==="orb";
 const scale=size/120;
 c.setTransform(scale,0,0,scale,size/2,size/2);
 c.clearRect(-60,-60,120,120);
 c.save();
 const ink=shade?S.paper:S.ink,paper=shade?S.ink:S.paper,mid=shade?S.light:S.blue;
 const wash=shade?S.blue:S.light;
 const breathe=sin(t*.96+.3),roll=sin(.53*t),wave=cos(.79*t+.4);
 const ball=shell?1-ramp(.04,.96,reply):0;
 const stroke=(path,tone,width,alpha)=>{
  c.lineWidth=width;c.globalAlpha=alpha;c.strokeStyle=tone;c.stroke(path);
 };
 function arcPath(radius,start=0,span=TAU){
  const p=new Path2D();p.arc(0,0,radius,start,start+span);return p;
 }
 const drift=small?1:2.85;
 c.translate(0,drift*roll);
 const breathScale=.988+.017*breathe+.035*hover;
 c.scale(breathScale,breathScale);
 if(lens){
  // The edges of the lens catch light. The center stays translucent.
  const r=47,sphere=arcPath(r);
  const fluid=c.createRadialGradient(-10,-12,0,0,0,r);
  for(const [stop,tone] of [[0,tint(paper,wash,.18)],[.52,tint(paper,wash,.43)],[.82,tint(wash,mid,.33)],[.968,tint(wash,mid,.78)],[1,paper]])fluid.addColorStop(stop,tone);
  c.globalAlpha=.95;c.fillStyle=fluid;c.fill(sphere);
  c.save();c.clip(sphere);
  c.rotate(-.5+.15*breathe);
  const ridge=c.createLinearGradient(0,24,0,47);
  ridge.addColorStop(0,"transparent");ridge.addColorStop(.64,S.white);ridge.addColorStop(1,mid);
  c.globalAlpha=.83;c.fillStyle=ridge;c.fillRect(-48,16,96,38);
  for(let k=0;k<13;k++){
   const a=new Path2D(),d=k/12;
   a.moveTo(-56,24-2*k);
   a.bezierCurveTo(-20+roll*22,11+46*d,8,55-34*d,52,8+6*d);
   stroke(a,mid,.69,.18+.2*d);
  }
  c.restore();
  stroke(sphere,mid,1.1,.88);
 }else if(ball>.01){
  const haze=c.createRadialGradient(0,0,0,0,0,45);
  haze.addColorStop(0,paper);haze.addColorStop(.83,tint(paper,wash,.48));haze.addColorStop(1,paper);
  c.fillStyle=haze;c.globalAlpha=.79*ball;c.fill(arcPath(45));
 }
 const angle=-.38+.24*wave+.105*roll+.25*look+.25*reply+.65*acting+.18*hover;
 const turn=.015+.38*angle,tilt=-.103-.218*angle;
 const ca=cos(turn),sa=sin(turn),cc=cos(angle),ss=sin(angle),cr=cos(tilt),sr=sin(tilt);
 const spin=.42*t+.38*look;
 const list=[];
 const count=large?104:small?48:72,N=large?32:26;
 let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
 for(let i=0;i<count;i++){
  const fraction=(i+.5)/count,a=TAU*fraction;
  const X=sin(a),Z=cos(a),f=abs(X);
  const base=Z>0?.067-.41*pow(f,.32)-.157*pow(f,3.5):.528*pow(1-f,3.65)-.486*pow(f,4.8)-.02;
  const y=base+.029*sin(3*a)+.019*f*sin(t*1.05+2*a);
  const z=Z*(.562+.062*sin(3*a+.75))+.169*sin(2*a);
  const size=(.006+.18*pow(1-f,.69))*(1+.052*sin(t*1.27+2*a));
  const k=a*2.5+.37*sin(a*3)+.3+.095*sin(.7*t);
  const main=size*(.9+.28*sin(3*a+1.01)),minor=size*.65;
  const v1=[X*cos(k)*main*1.8,sin(k)*main,Z*cos(k)*main*3.2];
  const v2=[-X*sin(k)*minor*1.8,cos(k)*minor,-Z*sin(k)*minor*2.9];
  const path=new Path2D(),depth=cc*(z*ca-X*sa)+y*ss;
  const b=(fraction-.5)*PI,r=cos(b),sy=sin(b),tangent=b*1.64+spin;
  for(let j=0;j<=N;j++){
   const q=TAU*j/N,U=cos(q),V=sin(q);
   const u=X+v1[0]*U+v2[0]*V,v=y+v1[1]*U+v2[1]*V,w=z+v1[2]*U+v2[2]*V;
   const px=u*ca+w*sa,pz=w*ca-u*sa,py=v*cc-pz*ss,m=1/(1-.17*(pz*cc+v*ss));
   let rx=(px*cr-py*sr)*m,ry=(px*sr+py*cr)*m;
   if(ball>0){
    const an=q+tangent+.12*sin(q+spin);
    const sx=r*cos(an),sz=r*sin(an);
    const shear=.54*cos(spin*.65+b*2.52)+.64;
    const ny=sy*cos(shear)+sz*sin(shear);
    const ax=.53+.16*sin(spin);
    rx=mix(rx,sx*cos(ax)-ny*sin(ax),ball);
    ry=mix(ry,ny*cos(ax)+sx*sin(ax),ball);
   }
   if(j===0)path.moveTo(rx,ry);else path.lineTo(rx,ry);
   x0=min(x0,rx);x1=max(x1,rx);y0=min(y0,ry);y1=max(y1,ry);
  }
  path.closePath();
  list.push({path,depth:mix(depth,sy,ball),a});
 }
 list.sort((a,b)=>a.depth-b.depth);
 const s=min((lens?75:mix(105,89,ball))/(x1-x0),89/(y1-y0));
 c.save();c.scale(s,s);c.translate(-(x0+x1)/2,-(y0+y1)/2);
 for(const {path,a,depth} of list){
  const face=ramp(-.85,.77,depth),sheen=.5+.5*cos(a*4+.58-.24*t);
  c.globalAlpha=mix(.71,.045,ball);c.fillStyle=paper;c.fill(path);
  const w=mix(small?1.86:large?.83:1.21,small?1.56:large?.64:.97,ball)/s;
  stroke(path,blend(mid,ink,.31+.41*face+.25*sheen),w,mix(.87+.12*face,.26+.48*face,ball));
 }
 c.restore();
 if(lens){
  stroke(arcPath(44,3.34+.09*wave,1.46),S.white,2.42,.93);
  stroke(arcPath(41,3.7+.09*wave,.73),S.white,1.48,.86);
  stroke(arcPath(45,.24,1.12),mid,1.73,.78);
  c.fillStyle=S.white;c.globalAlpha=.9;
  c.beginPath();c.ellipse(-25+3*roll,-29,8,3,-.59,0,TAU);c.fill();
 }
 c.restore();
}
