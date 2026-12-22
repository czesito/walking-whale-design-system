// Each plate works in its own typesetting coordinates. The backing store
// can be larger for print and smaller while a reader moves the time control.
const {sin,cos,exp,PI,pow,sqrt,abs,max,min,floor}=Math;
const TAU=2*PI;
const mix=(a,b,x)=>a+(b-a)*x;
const clamp=x=>max(0,min(1,x));
function ramp(a,b,t){
 const u=clamp((t-a)/(b-a));
 return u*u*(3-2*u);
}
const bell=x=>exp(-x*x);
const box={wide:[1200,675],square:[848,848],tall:[600,750]};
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
function heading({g,w,h,paper,ink,blue,mono,portrait,square,copy}){
 if(copy==="bare")return;
 const caseStudy=copy==="case";
 const left=portrait?40:square?50:66;
 const cap=portrait?58:square?69:74;
 const size=portrait?42:square?53:64;
 const ink2=mono?ink:blue;
 const short=caseStudy?"Making room for ":"We work with ";
 const focus=caseStudy?"six":"people";
 const second=portrait||square?["before we work","on systems"]:["before we work on systems"];
 g.save();
 g.fillStyle=ink2;
 g.font='400 13px "IBM Plex Mono",monospace';
 g.letterSpacing=".78px";
 g.fillText(caseStudy?"No. 02":"No. 01",left,cap);
 g.letterSpacing="1.82px";
 g.fillText(caseStudy?"RESERVATIONS":"CUSTOM SOFTWARE",left+75,cap);
 g.font=`400 ${size}px "Marcellus",serif`;
 g.letterSpacing=(-size*.01)+"px";
 const baseline=cap+size*1.34;
 g.fillStyle=ink;g.fillText(short,left,baseline);
 g.fillStyle=ink2;g.fillText(focus,left+g.measureText(short).width,baseline);
 g.fillStyle=ink;
 if(caseStudy){
  g.font='400 19px "Libre Baskerville",serif';
  g.letterSpacing="0px";
  const lines=portrait?["A booking takes one line.","The team has to move two tables."]:
    ["A booking takes one line. The team has to move two tables."];
  lines.forEach((s,i)=>g.fillText(s,left,baseline+48+i*27.74));
 }else second.forEach((s,i)=>g.fillText(s,left,baseline+size*1.1*(i+1)));
 g.restore();
}
function render(canvas,options={},pixels){
 const {gesture,family="A",ratio="wide",stock="pearl",crop="field",copy="type",time=1}=options;
 const [w,h]=box[ratio];
 const pw=Math.round(pixels||w),ph=Math.round(pw*h/w);
 if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
 const g=canvas.getContext("2d",{alpha:false});
 const {paper,ink,blue,light,white,raised}=tokens;
 const mono=stock==="mono",dark=stock==="dark";
 const swatch=mono?{paper:white,ink:"black",blue:"black",light:white,deep:"black"}:
   dark?{paper:ink,ink:paper,blue:light,light:blue,deep:raised}:
        {paper,ink,blue,light,deep:raised};
 const read=clamp(options.reframe??(copy==="bare"?0:1));
 const params={g,w,h,gesture,read,...swatch,mono,dark,crop,copy,portrait:ratio==="tall",square:ratio==="square",
  bare:copy==="bare",time:clamp(time),t:ramp(0,1,time),proportion:pw/w};
 g.save();
 g.setTransform(pw/w,0,0,ph/h,0,0);
 g.fillStyle=swatch.paper;g.fillRect(0,0,w,h);
 g.lineCap="round";g.lineJoin="round";
 g.save();
 ({A:swell,B:passage,C:resonance,D:lightPath})[family](params);
 g.restore();
 g.globalAlpha=ramp(.78,1,read);
 if(read>.78)heading(params);
 g.restore();
 return canvas;
}
