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
  raised:colour("abyss-raised"),white:colour("white"),bone:colour("bone"),steel:colour("steel"),
  error:colour("rust-ink"),success:colour("biolum-ink")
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
const identity={promise:"intent",voice:"know",cover:"note",cut:"near",paper:"deep",focus:.739,level:.39,progress:0,time:0,touch:false};
function surface(canvas,w,h,dpr){
 const W=Math.round(w*dpr),H=Math.round(h*dpr);
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
 const g=canvas.getContext("2d",{alpha:false});
 g.setTransform(W/w,0,0,H/h,0,0);g.lineCap="round";g.lineJoin="round";
 return g;
}
const logo=new Image();
logo.src=master;
const ready=Promise.all([logo.decode(),...['400 64px Marcellus','400 13px "IBM Plex Mono"','400 17px "Libre Baskerville"','400 14px Inter']
 .map(f=>document.fonts.load(f))]);
function world(g,w,h,o){
 const {progress:p,time,focus,level}=o;
 const narrow=w/h<.97;
 const dive=ramp(.018,.881,p);
 const read=ramp(.57,.84,p);
 const deepPage=ramp(1,2,p);
 const textTop=mix(h<425?.322:.364,.275,deepPage);
 const pale=o.paper==="pearl";
 const dusk=pale?0:ramp(.61,.976,dive);
 const wind=time*TAU/17.4,deep=time*TAU/24.1;
 const amplitude=1.4;
 const inhalation=(sin(wind-.44)+.37*sin(deep+.96))*amplitude;
 const sweep=(sin(deep+.47)-.37*cos(wind*.824))*.043*amplitude;
 const x=limit(focus+sweep,.055,.945);
 const y=clamp(level);
 const field={g,w,h,...o,narrow,amplitude,wind,deep,dive,dusk,read,pale,x,y,deepPage,inhalation,textTop,ceiling:true};
 field.layout=typeset(field);
 return field;
}
let waterLayer;
function paint(canvas,options={},width=1200,height=700,dpr=1){
 const o={...identity,...options};
 const c=surface(canvas,width,height,dpr);
 const scene=world(c,width,height,o);
 c.save();
 let contact;
 if(o.economy&&!o.quality){
  if(!waterLayer)waterLayer=document.createElement("canvas");
  const px=min(dpr,sqrt((o.economy===2?319000:566000)/(width*height)));
  const water=surface(waterLayer,width,height,px);
  water.save();
  contact=drawWater({...scene,g:water});
  water.restore();
  c.drawImage(waterLayer,0,0,width,height);
 }else contact=drawWater(scene);
 const handle=o.pure?null:imprint(scene,contact);
 c.restore();
 return {handle,dive:scene.dive,x:scene.x,y:scene.y,crest:contact.peak,cut:contact.section};
}
