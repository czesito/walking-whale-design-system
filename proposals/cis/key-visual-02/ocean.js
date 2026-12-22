// Logical type sizes stay independent of device resolution.
const {sin,cos,exp,PI,pow,sqrt,abs,max,min,floor}=Math;
const TAU=2*PI;
const mix=(a,b,x)=>a+(b-a)*x;
const clamp=x=>max(0,min(1,x));
function ramp(a,b,t){
 const u=clamp((t-a)/(b-a));
 return u*u*(3-2*u);
}
const bell=x=>exp(-x*x);
function palette(){
 const source=getComputedStyle(document.documentElement);
 const colour=k=>source.getPropertyValue("--ww-color-"+k).trim();
 return {
  paper:colour("pearl"),ink:colour("abyss"),blue:colour("tidal"),light:colour("surface"),
  raised:colour("abyss-raised"),white:colour("white"),bone:colour("bone")
 };
}
const tokens=palette();
function blend(x,y,t){
 const pair=[1,3,5].map(i=>Math.round(mix(parseInt(x.slice(i,i+2),16),parseInt(y.slice(i,i+2),16),clamp(t))));
 return "rgb("+pair.join(",")+")";
}
function gradient(g,x,y,xx,yy,stops){
 const colour=g.createLinearGradient(x,y,xx,yy);
 for(const [level,value] of stops)colour.addColorStop(level,value);
 return colour;
}
const S=tokens;
const tint=(a,b,t)=>"#"+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),clamp(t))).toString(16).padStart(2,"0")).join("");
const limit=(n,lo,hi)=>min(hi,max(lo,n));
const identity={route:"AD",under:"veil",hint:"hand",life:"tide",focus:.722,progress:0,time:0,crop:"field",touch:false};
function surface(canvas,w,h,dpr){
 const W=Math.round(w*dpr),H=Math.round(h*dpr);
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
 const g=canvas.getContext("2d",{alpha:false});
 g.setTransform(W/w,0,0,H/h,0,0);g.lineCap="round";g.lineJoin="round";
 return g;
}
function world(g,w,h,o){
 const {progress:p,route,life,time,focus,under,crop}=o;
 const narrow=w/h<.92;
 const dive=route==="AD"?ramp(.042,.741,p):0;
 const read=ramp(route==="AD"?.65:.198,.966,p);
 const unveil=ramp(route==="AD"?.705:.562,.934,p);
 const turn=sin(PI*dive);
 // A long displacement travels through the sections. The swell itself
 // remains near the point chosen by the visitor, even after the dive.
 const amplitude=life==="drift"?.20:life==="surge"?1.4:mix(1.13,.61,read);
 const tempo=time;
 const wind=tempo*TAU/17.4,deep=tempo*TAU/24.1;
 const inhalation=(sin(wind-.44)+.37*sin(deep+.96))*amplitude;
 const sweep=(sin(deep+.47)-.37*cos(wind*.824))*.044*amplitude;
 const x=limit(focus+sweep,.04,.96);
 const ceiling=under==="veil",pale=under==="shoal";
 const dusk=pale?0:ramp(.605,.914,dive);
 const end=route==="AD"&&!pale;
 const field={g,w,h,...o,narrow,amplitude,wind,deep,turn,dive,dusk,ceiling,pale,x,inhalation,read,unveil,end};
 field.layout=letterform(field);
 return field;
}
let waterLayer;
function paint(canvas,options={},width=1200,height=700,dpr=1){
 const o={...identity,...options};
 const c=surface(canvas,width,height,dpr);
 const scene=world(c,width,height,o);
 c.save();
 // On a software renderer, only the water gets a smaller backing
 // surface. The letters, interaction cues and sample exports stay sharp.
 let contact;
 if(o.economy&&!o.quality){
  if(!waterLayer)waterLayer=document.createElement("canvas");
  const px=min(dpr,sqrt((o.economy===2?326000:568000)/(width*height)));
  const water=surface(waterLayer,width,height,px);
  water.save();
  contact=drawWater({...scene,g:water});
  water.restore();
  c.drawImage(waterLayer,0,0,width,height);
 }else contact=drawWater(scene);
 if(!o.pure)print(scene,contact);
 c.restore();
 return {crest:contact,depth:scene.dive,reading:scene.unveil};
}
function companion(canvas,options={},width=600,height=350,dpr=1){
 const {phase=0,seconds=0,shade=false}=options;
 const g=surface(canvas,width,height,dpr);
 const paper=shade?S.ink:S.paper,ink=shade?S.paper:S.ink,blue=shade?S.light:S.blue;
 const rise=.028*sin(.53*seconds);
 const tilt=mix(-.4576,1.48,ramp(0,1,phase))-.80*ramp(1,2,phase);
 const angle=tilt+rise+.058*sin(1.72*seconds)*ramp(1,1.89,phase);
 g.save();
 g.fillStyle=paper;g.fillRect(0,0,width,height);
 // Use the existing sculpture, not the logo. Its pose is attached to
 // the current state, with a low-amplitude breath inside that pose.
 const small=width<128;
 const unit=small?158:760,ratio=height/width;
 g.scale(width/unit,width/unit);
 resonance({g,w:unit,h:unit*ratio,portrait:false,square:false,read:0,t:0,crop:"field",mono:small,dark:shade,
  ink,paper,blue,light:S.light,gesture:{angle}});
 g.restore();
}
