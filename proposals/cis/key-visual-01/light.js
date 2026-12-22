// Share one short-lived drawing surface across every proof. Retain a
// portable ink renderer for print and for contexts without a working GPU.
let waterEngine;
function waterShader(){
 const canvas=document.createElement("canvas");
 const gl=canvas.getContext("webgl2",{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:"low-power"});
 if(!gl)return null;
 const vertex=`#version 300 es
 void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`;
 const program=gl.createProgram();
 function attach(type,source){
  const object=gl.createShader(type);
  gl.shaderSource(object,source);gl.compileShader(object);
  if(!gl.getShaderParameter(object,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(object));
  gl.attachShader(program,object);gl.deleteShader(object);
 }
 attach(gl.VERTEX_SHADER,vertex);
 attach(gl.FRAGMENT_SHADER,fragment);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const at=key=>gl.getUniformLocation(program,key);
 const loc=Object.fromEntries("resolution aspect sun skyline level scroll time night lettered taps[0] taps[1] taps[2]".split(" ").map(k=>[k,at(k)]));
 for(const [field,key] of Object.entries({pearl:"paper",surface:"light",abyss:"ink",deep:"raised",tidal:"blue"})){
  gl.uniform3fv(at(field),tokens[key].slice(1).match(/../g).map(c=>parseInt(c,16)/255));
 }
 return ({g,w,h,t,proportion,gesture,read,dark},sky,sun,level,travel)=>{
  if(gl.isContextLost())return false;
  const quality=min(proportion,sqrt(2570000/(w*h)));
  const width=Math.round(w*quality),height=Math.round(h*quality);
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
  gl.viewport(0,0,width,height);
  gl.uniform2f(loc.resolution,width,height);
  for(const [field,v] of Object.entries({aspect:w/h,sun,skyline:sky,level,scroll:travel,time:4*t+travel*2,night:+dark,lettered:read}))gl.uniform1f(loc[field],v);
  for(let i=0;i<3;i++){
   const touch=gesture?.wakes?.[i];
   gl.uniform3f(loc["taps["+i+"]"],touch?.x||0,touch?.y||0,touch?.age??-1);
  }
  gl.drawArrays(gl.TRIANGLES,0,3);
  if(gl.isContextLost())return false;
  g.drawImage(canvas,0,0,w,h);
  return true;
 };
}
function lightPath(p){
 const {g,w,h,portrait,square,t,read,mono,dark,crop,gesture}=p;
 const amount=crop==="close"?-1:crop==="quiet"?1:0;
 const sky=mix(.261,portrait?.644:square?.606:.576,read)+amount*.128-(.06-.037*read)*sin(PI*t);
 const sun=(gesture?.sun??(mix(.57,.713,read)+.17*(t-1)))+(dark?.107*amount:0);
 const travel=gesture?.dive??sin(PI*t)**2;
 const level=dark?-.115-.129*amount:mix(1.12,mix(-.103,sky+.042,read),travel);
 if(!mono)try{
  if(waterEngine===undefined)waterEngine=waterShader();
  if(waterEngine?.(p,sky,sun,level,travel))return;
 }catch(error){
  waterEngine=null;
  console.warn("Water is being typeset in strokes.",error.message);
 }
 drypoint(p,sky,sun,level,travel);
}
function drypoint({g,w,h,t,mono,dark,bare,paper,blue,ink,light},sky,sun,level,travel){
 const surface=min(1,max(sky,level));
 if(!mono&&!dark){
  g.fillStyle=gradient(g,0,0,0,h,[[0,paper],[sky,blend(paper,light,.24)],[1,blue]]);
  g.fillRect(0,0,w,h);
 }
 if(!dark){
  let state=5236;
  const rnd=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  const rows=mono?84:132;
  for(let j=0;j<rows;j++){
   const z=j/rows;
   const y=h*(sky+(surface-sky)*pow(z,1.37));
   const step=1.37*h*(surface-sky)*pow(z,.37)/rows;
   const lines=39-24*z;
   for(let k=0;k<lines;k++){
    const x=(k+.65*rnd())/lines+.02*sin(j*.56+5*t);
    const glow=bell((x-sun)/(.102+.23*z));
    const len=(.42+1.21*rnd())*w/lines;
    const a=sin(49*x+37*z+t*5);
    const depth=rnd()-.87*glow+.20*a;
    g.fillStyle=depth<.11?paper:depth>.68||mono?ink:blue;
    g.globalAlpha=mono?1:(.35+.6*rnd())*ramp(0,.21,z);
    const top=y+step*(rnd()+.77*a),rise=step*(.74+rnd());
    g.beginPath();g.moveTo(x*w-len*.5,top);
    g.lineTo(x*w,top-rise*.74);g.lineTo(x*w+len*.69,top+step*.08);
    g.lineTo(x*w-.21*len,top+.52*rise);g.fill();
   }
  }
 }
 g.globalAlpha=1;
 if(level>1)return;
 const pos=level*h;
 const deep=mono?ink:tokens.ink;
 g.fillStyle=gradient(g,0,pos,0,h,[[0,mono?ink:tokens.blue],[1,deep]]);
 g.fillRect(0,pos,w,h-pos);
 for(let i=0;i<150;i++){
  const slope=.85*sin(i*37+t*.34);
  const x=w*sun;
  g.globalAlpha=mono?1:.02+.076*pow(.5+.5*sin(i*12+travel),4);
  g.fillStyle=mono?paper:tokens.light;
  g.beginPath();g.moveTo(x+slope*72,pos);g.lineTo(x+slope*w,h);
  g.lineTo(x+slope*w+(.003+(mono?0:.045))*w,h);g.fill();
 }
 g.globalAlpha=1;
 if(dark&&!bare){
  g.fillStyle=gradient(g,0,0,0,h,[[0,deep],[.42,deep],[.75,"transparent"]]);
  g.fillRect(0,0,w,h);
 }
}
