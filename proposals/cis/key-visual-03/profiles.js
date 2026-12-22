// Always sample the same 96 material sections. The intersection is an
// ordinary visible stroke of A. It is also the exact clip and light input.
// Fewer rows may be painted on slow devices, but we never change the datum.
const last=96;
function project(s){
 const {w,h,x,y,narrow,dive:d,wind,deep,inhalation,amplitude,deepPage,cut,layout,pressure=0}=s;
 const fast=s.quality?0:s.economy||0;
 const m=Math.round(limit(w/5.3,114,282)*(fast===2?.68:1));
 const index=cut==="near"?78:48;
 const count=fast===2?2:1;
 const height=(narrow?.351:.402)*(1.27-.6*y)*(1+.089*inhalation);
 const base=(narrow?.596:.487)+.043*(y-.42)+.022*inhalation;
 const turn=sin(d*PI);
 const peak={x,y:2};
 const rows=[];
 const scale=limit(.7+h/1560,.85,1.28);
 const margin=layout.shelter;
 const ease=.074+.12*turn;
 const ceiling=.214-.079*deepPage+(y-.45)*.095;
 const air=new Float32Array(m+1);
 const reach=new Float32Array(m+1);
 for(let k=0;k<=m;k++){
  const u=k/m;
  air[k]=margin(u);
  reach[k]=bell((u-x)/.161);
 }
 const shift=amplitude*(.68*sin(wind*.78)+.35*cos(deep));
 for(let i=0;i<=last;i+=count){
  const z=i/last,dist=pow(z,1.25);
  const off=.074*sin(6.3*z-1.6)-.32*(z-.256)-.04*cos(10*z-2.25+.19*sin(deep));
  const axis=x+off+.027*sin(z*7.6+wind)*amplitude;
  const energy=height*bell((z-.26)/.254);
  const bowl=height*.32*bell((z-.682)/.209);
  const span=(.121+.145*z+(narrow?.064:0))*(1+.21*turn);
  const trough=bell((z-.409)/.089);
  const gap=bell((z-.417)/.021);
  const arc=.582-z*.418+.048*sin(deep);
  const rim=bell((z-.834)/.192);
  const values=new Float32Array(m+1);
  const path=new Path2D();
  for(let k=0;k<=m;k++){
   const u=k/m,r=u-axis;
   const slope=bell(r/(span+.09*ramp(-.18,.19,r)));
   const shoulder=bell((r+.15-z*.059)/(.074+.084*z));
   const opposite=bell((u-arc)/(.234+.14*z));
   const small=.022*sin(9*u+11*z+2.1+shift)+.016*sin(6.55*u-12*z-2.1-shift)
    +.009*sin(17*u+14*z+2.16+.58*shift)+.0032*sin(23*u-24*z-2.3+shift)+.003*sin(32*u+18*z);
   const grain=(.69+z*.30)*small*(narrow?.72:1)
    +height*(.188*trough*shoulder-.078*trough*slope+.07*rim*sin(6*u+7*z-.09)-.106*rim*bell((u-.81)/.46))
    -.024*gap*shoulder+.006*sin(18*z+2.3+.32*shift);
   const force=.038*pressure*reach[k]*cos(z*8-1.8);
   const swell=grain-energy*slope-bowl*opposite-force;
   const lift=reach[k]*(-.064+.046*(y-.32))*ramp(.22,.73,z);
   const unconstrained=base+(1.146-base)*dist+swell+lift;
   // Compress the whole wave, rather than trimming its tip at the type.
   const reserve=air[k];
   const above=reserve+(.979-reserve)*(.054+unconstrained*.971)+.29*ramp(.813,1,z);
   // Lowering the eye through the surface changes the projection, not
   // the sampled row. The resulting edge has no second wave function.
   const rel=(i-index)/last;
   const below=ceiling+rel*(.63+.23*dist)+.015*inhalation+grain*(.87+.45*rim)
    -.52*energy*slope-.36*bowl*opposite+lift-.65*force;
   const low=s.textTop-limit(16/h,.04,.074);
   const capped=below<=low-.045?below:low-.045*exp(-(below-low+.045)/.045);
   const projected=mix(above,capped,d)+turn*(.036*sin(z*6+1)-.029*slope);
   values[k]=projected;
   const X=u*w,Y=values[k]*h;
   k?path.lineTo(X,Y):path.moveTo(X,Y);
   if(values[k]<peak.y){peak.x=u;peak.y=values[k];}
  }
  rows.push({i,z,values,path,weight:scale*(.95+.76*z+.72*trough),gap,rim});
 }
 return {rows,section:rows.find(row=>row.i===index),peak,m};
}
function drawWater(s){
 const {g,w,h,dive:d,dusk,pale,wind,deepPage}=s;
 const {paper,blue,ink,light,raised}=S;
 const {rows,section,peak,m}=project(s);
 const sub=ramp(.036,.59,d);
 const navy=tint(ink,raised,.52),skyLight=tint(paper,light,ramp(.04,.49,dusk));
 const stock=tint(skyLight,navy,ramp(.32,.94,dusk)),other=tint(light,blue,dusk);
 const sky=gradient(g,0,0,0,h,[[0,stock],[.46,tint(stock,other,d*.31)],[1,tint(stock,other,.45)]]);
 g.fillStyle=sky;g.fillRect(0,0,w,h);
 const flip=ramp(.412,.754,dusk);
 const rim=tint(ink,paper,flip),slate=tint(blue,light,flip);
 const pen=gradient(g,0,h*.12,w,h*.01,[[0,slate],[.26,rim],[.52,slate],[.82,rim],[1,slate]]);
 const wash=gradient(g,0,0,0,h,[[0,stock],[.52,tint(stock,other,.086)],[1,tint(stock,other,.78)]]);
 const stride=s.quality?1:s.economy===2?12:s.economy===1?5:1;
 for(const row of rows){
  const {z,i,gap,path}=row;
  if(i>section.i&&sub>=1)break;
  const alpha=(.24+.58*ramp(.02,.38,z)+.14*row.rim)*(.90+.09*cos(57*z+1.08+.45*sin(wind)));
  g.strokeStyle=pen;g.lineWidth=row.weight*(s.economy===2&&!s.quality?1.19:1);
  g.globalAlpha=(i>section.i?1-sub:1)*alpha*(1-.92*gap)*mix(1,.234+.285*row.rim,pale?d:dusk);
  g.stroke(path);
  if(i%stride!==0&&gap<.37)continue;
  const shade=new Path2D(path);
  shade.lineTo(w,h*2);shade.lineTo(0,h*2);shade.closePath();
  g.fillStyle=wash;g.globalAlpha=i===0?.99:(i>section.i?1-sub:1)*(1-pow(1-.084-.42*gap-.27*bell((z-.66)/.055),stride));
  g.fill(shade);
 }
 g.globalAlpha=1;
 if(sub>0){
  const mask=new Path2D(section.path);
  mask.lineTo(w,h*2);mask.lineTo(0,h*2);mask.closePath();
  const level=section.values.reduce((a,b)=>a+b,0)/section.values.length;
  g.save();g.clip(mask);
  abyss({...s,transmission:sub},section.values,m,level);
  g.restore();
  g.lineWidth=section.weight;
  g.strokeStyle=pale?S.blue:paper;g.globalAlpha=.72*sub;g.stroke(section.path);g.globalAlpha=1;
 }
 if(s.trace){
  g.save();
  const outline=dusk>.58?S.ink:S.paper,ink=dusk>.58?S.paper:S.ink;
  for(const [width,col] of [[5.8,outline],[2,ink]]){
   g.lineWidth=width;g.strokeStyle=col;g.stroke(section.path);
  }
  const j=Math.round((.18+.59*s.x)*m);
  g.beginPath();g.arc(j*w/m,section.values[j]*h,5.25,0,TAU);
  g.fillStyle=ink;g.fill();g.strokeStyle=outline;g.lineWidth=1.7;g.stroke();
  g.restore();
 }
 return {peak,section};
}
