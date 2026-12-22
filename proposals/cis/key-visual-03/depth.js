let glow,usingLight=false;
function makeLight(){
 const layer=document.createElement("canvas");
 const gl=layer.getContext("webgl2",{alpha:false,stencil:false,depth:false,antialias:false,powerPreference:"low-power"});
 if(!gl)return null;
 const program=gl.createProgram();
 for(const [kind,source] of [[gl.VERTEX_SHADER,`#version 300 es
 void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`],
 [gl.FRAGMENT_SHADER,fragment]]){
  const shader=gl.createShader(kind);
  gl.shaderSource(shader,source);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);gl.deleteShader(shader);
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const fields="size sun clock depth ratio kind reading heights pearl ink blue light raised textEdge textTop".split(" ");
 const at=Object.fromEntries(fields.map(k=>[k,gl.getUniformLocation(program,k)]));
 for(const k of fields.slice(8,13)){
  const value=S[k==="pearl"?"paper":k];
  gl.uniform3fv(at[k],value.slice(1).match(/../g).map(x=>parseInt(x,16)/255));
 }
 const tex=gl.createTexture();
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
 gl.uniform1i(at.heights,0);
 return ({g,w,h,x,time,dive,pale,ceiling,read,quality,layout,textTop,economy=0},line)=>{
  if(gl.isContextLost())return false;
  const res=min(g.canvas.width/w,sqrt((quality?1720000:economy===2?44500:economy===1?152000:532000)/(w*h)));
  const width=Math.round(w*res),height=Math.round(h*res);
  if(layer.width!==width||layer.height!==height){layer.width=width;layer.height=height;}
  gl.viewport(0,0,width,height);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,line.length,1,0,gl.RED,gl.FLOAT,line);
  gl.uniform2f(at.size,width,height);
  for(const [k,f] of Object.entries({sun:x,clock:time,depth:dive,ratio:w/h,kind:pale?2:ceiling?1:0,reading:read,textEdge:layout.right,textTop})){
   gl.uniform1f(at[k],f);
  }
  gl.drawArrays(gl.TRIANGLES,0,3);
  if(gl.isContextLost())return false;
  g.drawImage(layer,0,0,w,h);return true;
 };
}
function diffuse({g,w,h,x,wind,pale,read,textTop},line,depth){
 const {ink,paper,blue,raised,light}=S;
 const top=line[Math.round(x*(line.length-1))]*h;
 g.fillStyle=gradient(g,0,(depth-.17)*h,0,h,pale?[[0,light],[.68,paper],[1,paper]]:
  [[0,blue],[.49,raised],[1,ink]]);
 g.fillRect(0,0,w,h);
 const beam=g.createRadialGradient(x*w,top,0,x*w,top,h*.94);
 beam.addColorStop(0,pale?paper:light);beam.addColorStop(1,pale?light:raised);
 g.fillStyle=beam;g.globalAlpha=.25;g.fillRect(0,0,w,h);
 for(let k=0;k<145;k++){
  const u=(k-72)/76,b=sin(2.61*k+.42*wind)+.65*sin(k*.78-.72*wind);
  const aim=u+.013*b;
  const start=x*w+aim*.26*h,finish=x*w+(aim*1.43-.196)*h;
  g.globalAlpha=(.014+.096*bell(u*3.8)*(.56+.28*b))*(1-read*.65);
  g.fillStyle=beam;
  g.beginPath();g.moveTo(start-6,top-h*.16);
  g.lineTo(finish,h*1.1);g.lineTo(finish+h*(.024+.013*b),h*1.1);
  g.lineTo(start+5,top-h*.16);g.closePath();g.fill();
 }
 g.globalAlpha=1;
 if(read){
  const cover=pale?paper:ink;
  g.globalAlpha=read*(pale?.73:.64);g.fillStyle=gradient(g,0,0,0,h,[[0,"transparent"],[textTop-.15,"transparent"],[textTop-.038,cover],[.78,cover],[1,"transparent"]]);
  g.fillRect(0,0,w,h);g.globalAlpha=1;
 }
}
function illuminate(scene,line,m,depth){
 const {g,w,h,x,wind,deep,pale,ceiling,dive,read}=scene;
 let lit=false;
 try{
  if(glow===undefined)glow=makeLight();
  if(glow)lit=glow(scene,line);
 }catch(error){glow=null;console.warn("Using the drawn refraction.",error.message);}
 usingLight=lit;
 if(!lit)diffuse(scene,line,depth);
 const count=ceiling?10:pale?26:59;
 const colour=pale?S.blue:S.paper;
 g.lineWidth=limit(w/1560,.52,1.16);
 // In the vault, the spacing of each cut widens as it travels away
 // from the underside. Keep the same point of incidence as the moving sun.
 const bank=gradient(g,0,0,w,0,[[0,colour],[.40,colour],[.70,pale?S.ink:S.light],[1,colour]]);
 for(let j=0;j<count;j++){
  const a=j/count,p=pow(a,1.36);
  const n=sin(5*a+wind*.91);
  g.strokeStyle=bank;
  g.globalAlpha=(ceiling?.155:pale?.32:.81)*pow(1-a,1.42)*(.73+.27*cos(j*.32+wind*.32));
  g.beginPath();
  for(let k=0;k<=m;k++){
   const u=k/m;
   const opening=.155+.046*sin(6.36*u+deep)+.03*cos(14.2*u-5*a+wind*.7)+.185*bell((u-x-.12*n)/.182);
   const a0=1-.80*read*ramp(.93,.57,u);
   const y=line[k]+.006+p*opening*(ceiling?.38:pale?.86:1.19)*a0;
   k?g.lineTo(w*u,h*y):g.moveTo(w*u,h*y);
  }
  g.stroke();
 }
 g.globalAlpha=1;
}
// Only the material below the chosen stroke admits light. Blend as a
// complete field for the initial crossing, never over the entire canvas.
let wet;
function abyss(scene,line,m,depth){
 const {g,w,h,transmission}=scene;
 if(transmission>=1){illuminate(scene,line,m,depth);return;}
 if(!wet)wet=document.createElement("canvas");
 const water=surface(wet,w,h,g.canvas.width/w);
 water.save();
 illuminate({...scene,g:water},line,m,depth);
 water.restore();
 g.globalAlpha=transmission;g.drawImage(wet,0,0,w,h);g.globalAlpha=1;
}
