// A. A crest runs down a folded sheet. Draw the distant contour first.
// Intermittent white cuts separate the two banks around the shoulder.
function swell({g,w,h,portrait,square,read,t,crop,mono,dark,ink,paper,blue,light,gesture}){
 const near=crop==="close",far=crop==="quiet";
 const lift=sin(t*PI);
 const y0=mix(.421,portrait?.66:square?.61:.60,read);
 const base=y0+(far?.075:near?-.06:0);
 const height=mix(.427,portrait?.23:square?.32:.49,read)*(far?.79:near?1.18:1);
 const ctr=gesture?.focus??(mix(.674,portrait?.745:.876,read)-.32*(1-t)+.07*lift+(near?.05:0));
 const pace=t*1.88+.41;
 const count=mono?57:portrait?82:117;
 const range=1.13-base;
 const steps=202;
 const pulse=new Float32Array(steps+1);
 for(const {x,age} of gesture?.wakes||[]){
  for(let i=0;i<=steps;i++){
   const dx=abs(i/steps-x)-age*.36;
   pulse[i]+=.06*cos(dx*31)*bell(dx/.174)*exp(-age*1.71);
  }
 }
 const face=gradient(g,0,h*.16,0,h,[[0,paper],[.45,paper],[1,mono?paper:blend(paper,light,dark?.45:.61)]]);
 const stroke=gradient(g,0,0,w,h*.24,[[0,blue],[.24,ink],[.55,blue],[.78,ink],[1,blue]]);
 const wash=gradient(g,0,h*(base-height*.54),w*.14,h,[[0,paper],[.51,blend(paper,light,.22)],[1,blend(paper,light,.85)]]);
 const s=mono?1:portrait?.8:1;
 for(let j=0;j<=count;j++){
  const z=j/count,z1=pow(z,1.28);
  const arc=ctr+.075*sin(6.5*z-1.5)-.34*(z-.245)-.042*cos(10*z-pace);
  const swellHeight=height*(.19+.81*ramp(.025,.94,t)+.22*lift)*bell((z-.256)/.247);
  const farWave=height*.28*bell((z-.65)/.188);
  const inc=.115+.155*z+(portrait?.073:0);
  const cross=.35-(.43*z)+.24*t;
  const trough=bell((z-.428)/.095);
  const gap=bell((z-.413)/.021);
  const front=bell((z-.785)/.24);
  const drift=pace+z*14;
  const bands=sin(18*z+pace);
  g.beginPath();
  for(let k=0;k<=steps;k++){
   const x=k/steps;
   const d=x-arc;
   const crest=bell(d/(inc+.086*ramp(-.18,.19,d)));
   const fold=bell((x-(arc-.136+z*.047))/(.075+.07*z));
   const push=bell((x-cross)/(.24+z*.14));
   const riffle=.021*sin(9*x+11*z+pace)+.017*sin(7*x-12*z-pace)
     +.008*sin(17*x+drift)+.004*sin(23*x-24*z-pace)+.003*sin(32*x+18*z);
   const disp=range*(z1+.047*riffle)+(.72+z*.25)*riffle*(portrait?.53:1);
   // The line field yields beneath the last letters, including on an in-between frame.
   const cover=mix(1,portrait?.52+.48*ramp(.64,.90,x):square?.37+.63*ramp(.58,.92,x):.188+.812*ramp(.68,.86,x),read);
   const y=base+disp-(swellHeight*crest+(pulse[k]+(gesture?.pressure||0)*.087*crest)*cos(z*8-1.8))*cover-farWave*push
     +height*(.20*trough*fold-.078*trough*crest+.07*front*sin(6*x+7*z-.12)-.11*front*bell((x-.80)/.41))
     -.024*gap*fold+.007*bands;
   k?g.lineTo(x*w,y*h):g.moveTo(x*w,y*h);
  }
  const strength=(.22+.68*ramp(.04,.41,z)+.1*front)*(.91+.09*cos(z*57+pace*.4));
  g.save();
  g.lineWidth=s*(mono?1.48:.87+.75*z+.9*trough);
  g.strokeStyle=stroke;
  g.globalAlpha=mono?1:strength*(1-.96*gap);
  if(!mono||gap<.63)g.stroke();
  g.lineTo(w,h*2);g.lineTo(0,h*2);g.closePath();
  g.fillStyle=mono?paper:j<4?wash:face;
  g.globalAlpha=mono?1:j===0?.93:.075+.57*gap+.40*bell((z-.67)/.047);
  g.fill();
  g.restore();
 }
}
