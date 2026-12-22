// The near edge of the same sheet becomes the moving ceiling.
// Projection happens in paper coordinates. Descending changes the
// horizon, opening and slope together. There is no swap of artwork.
function drawWater(scene){
 const {g,w,h,x,narrow,dive:d,turn,dusk,ceiling,pale,read,wind,deep,inhalation,amplitude,crop,layout}=scene;
 const {paper,blue,ink,light,raised}=S;
 const safe=scene.pure?0:scene.hint==="type"?Math.min(.45,.14+77/h):Math.min(.38,68/h);
 const near=crop==="close",far=crop==="quiet";
 const level=scene.quality?0:scene.economy||0;
 const n=Math.round(limit(w/12+49,68,137)*(level===2?.71:level===1?.84:1));
 const m=Math.round(limit(w/6,112,262)*(level===2?.77:1));
 const profile=new Float32Array(m+1);
 const origin=(narrow?.51:.462)+(far?.075:near?-.063:0);
 const move=(narrow?.016:.022)*inhalation;
 const resting=origin+move;
 const high=(narrow?.332:.39)*(1+.094*inhalation)*(far?.72:near?1.21:1);
 const opening=scene.route==="A"?read:0;
 const top=resting;
 const depth=mix(1.145+.023*sin(deep)*amplitude,.237+(pale?.018:0),d)-.066*turn;
 const front=(u)=>{
  const dist=u-x;
  const lip=.048*sin(u*8.2+.7*wind+.8)+.025*cos(u*14-.95*deep-2.1)
   -.086*bell(dist/.196)+.028*bell((dist+.22)/.09)+.006*sin(u*34+wind);
  const quiet=.047*sin(u*8.2+.17)+.019*cos(u*14-1.85)-.086*bell(dist/.196)+.028*bell((dist+.22)/.09);
  return depth+d*(.014*inhalation+mix(quiet,lip,min(1,amplitude)))*(1-.22*read);
 };
 const edge=(u)=>mix(front(u),1.09,ramp(.5,.0,d)*opening);
 const ridge=x+.018*turn;
 const waveHeight=high*(1+.215*turn);
 const flex=wind*.87+.26*sin(deep);
 const cap=ceiling?.105:pale?.28:.60;
 const navy=tint(ink,raised,.52),skyLight=tint(paper,light,ramp(.0,.48,dusk));
 const stock=tint(skyLight,navy,ramp(.29,.92,dusk)),other=tint(light,blue,dusk);
 const sky=gradient(g,0,0,0,h,[[0,stock],[.43,tint(stock,other,d*.26)],[1,tint(stock,other,.55)]]);
 g.fillStyle=sky;g.fillRect(0,0,w,h);
 const flip=ramp(.412,.764,dusk);
 const rim=tint(ink,paper,flip),slate=tint(blue,light,flip);
 const nib=gradient(g,0,h*.12,w,h*.01,[[0,slate],[.26,rim],[.52,slate],[.82,rim],[1,slate]]);
 const wash=gradient(g,0,0,0,h,[[0,stock],[.53,tint(stock,other,.08)],[1,tint(stock,other,.79)]]);
 let peakY=2,peakX=x;
 const xs=new Float32Array(m+1),fronts=new Float32Array(m+1),reserve=new Float32Array(m+1);
 for(let k=0;k<=m;k++){
  const u=k/m;xs[k]=u;fronts[k]=edge(u);
  reserve[k]=layout.floor*(1-.88*ramp(layout.right-.024,layout.right+.304,u));
 }
 // Refill the field before each cut. The net density is intentionally
 // close to study 01 at the surface, opening to air between the ribs below.
 for(let row=0;row<=n;row++){
  const z=row/n,dist=pow(z,1.25),back=1-pow(z,4);
  const v=.074*sin(6.3*z-1.6)-.32*(z-.256)-.04*cos(10*z-2.25+.19*sin(deep));
  const axis=ridge+v-.036*turn+.028*sin(z*7.6+wind)*amplitude;
  const energy=waveHeight*bell((z-.26)/.254);
  const bowl=high*.31*bell((z-.682)/.209);
  const span=(.121+.145*z+(narrow?.053:0))*(1+.42*turn);
  const trough=bell((z-.409)/.089);
  const gap=bell((z-.417)/.021);
  const arc=.582-z*.418+.048*sin(deep);
  const rimLight=bell((z-.834)/.192);
  const shift=amplitude*(.68*sin(wind*.78)+.35*cos(deep));
  for(let k=0;k<=m;k++){
   const u=xs[k],r=u-axis;
   const slope=bell(r/(span+.09*ramp(-.18,.19,r)));
   const shoulder=bell((u-axis+.15-z*.059)/(.074+.084*z));
   const opposite=bell((u-arc)/(.234+.14*z));
   const small=.022*sin(9*u+11*z+2.1+shift)+.016*sin(6.55*u-12*z-2.1-shift)
    +.009*sin(17*u+14*z+2.16+.58*shift)+.0032*sin(23*u-24*z-2.3+shift)+.003*sin(32*u+18*z);
   const displacement=(.69+z*.30)*small*(narrow?.72:1)
    +high*(.188*trough*shoulder-.078*trough*slope+.07*rimLight*sin(6*u+7*z-.09)-.106*rimLight*bell((u-.81)/.46))
    -.024*gap*shoulder+.006*sin(18*z+2.3+.32*shift);
   const base=top+displacement-energy*slope-bowl*opposite;
   const pressure=(scene.pressure||0)*.036*bell((u-x)/.171)*cos(z*8-1.8);
   const incoming=base+(1.16-top)*dist-pressure;
   const surfaceY=incoming+(1-d)*(.135-incoming*.26)*Math.max(0,Math.min(1,(safe+.065-incoming)/.225));
   // A soft clearance under the last line bends the contours away
   // from the type instead of putting a rectangle over the engraving.
   const floor=reserve[k];
   const corrected=mix(surfaceY,floor+(1.145-floor)*(.042+surfaceY*.844),opening);
   const reverse=.32*(1-dist)+.125*bell((u-axis-.102)/.202)*sin(z*3.21)
     -.62*displacement+.020*inhalation*sin(4*z)+.036*cos(u*6+z*4+deep*.78)*(1-z);
   const reversed=fronts[k]-reverse*back;
   const y=mix(corrected,reversed,d)-turn*.078*sin(z*PI)*slope;
   profile[k]=h*y;
   if(y<peakY){peakX=u;peakY=y;}
  }
  g.beginPath();g.moveTo(0,profile[0]);
  for(let k=1;k<=m;k++)g.lineTo(w*xs[k],profile[k]);
  const alpha=(.24+.57*ramp(.018,.38,z)+.15*rimLight)*(.90+.09*cos(57*z+1.08+.45*sin(wind)));
  g.strokeStyle=nib;
  g.lineWidth=limit(w/1030,.66,1.84)*(.91+.72*z+.82*trough);
  g.globalAlpha=alpha*(1-.92*gap)*mix(1,cap+.39*rimLight,pale?d:dusk);
  g.stroke();
  const stride=level===2?10:level===1?5:1;
  if(row%stride!==0&&gap<.37)continue;
  g.lineTo(w,h+1);g.lineTo(0,h+1);g.closePath();
  g.fillStyle=wash;
  g.globalAlpha=row===0?.99:1-pow(1-.079-.46*gap-.334*bell((z-.66)/.055),stride);
  g.fill();
 }
 g.globalAlpha=1;
 if(d>0&&depth<1.19){
  const mask=new Path2D();
  mask.moveTo(0,h*fronts[0]);
  for(let k=1;k<=m;k++)mask.lineTo(w*xs[k],h*fronts[k]);
  g.save();
  const lower=new Path2D(mask);
  lower.lineTo(w,h+2);lower.lineTo(0,h+2);lower.closePath();
  g.clip(lower);
  abyss(scene,fronts,m,depth);
  g.restore();
  g.lineWidth=limit(w/1100,.85,1.6)*1.5;
  g.strokeStyle=pale?S.blue:paper;g.globalAlpha=.81;g.stroke(mask);g.globalAlpha=1;
 }
 return {x:peakX,y:peakY};
}
