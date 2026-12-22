// Both the contact sheet and the film share the browser's projection,
// outline sampler, light field and typesetting. The survey does not play
// this film, and never reads a texture from the poster images.
const prints={
 wave:{focus:.722,progress:0,time:0},
 dive:{focus:.685,progress:.449,time:6.4},
 surface:{focus:.685,progress:1,time:9.2,route:"A"},
 below:{focus:.685,progress:1,time:9.2},
 veil:{focus:.694,progress:1,time:2.75},
 vault:{focus:.694,progress:1,time:2.75,under:"vault"},
 shoal:{focus:.694,progress:1,time:2.75,under:"shoal"},
 bend:{focus:.785,progress:1,time:3.1,route:"A",crop:"close",brief:true}
};
const waiting=["waiting","received","composing"];
function expose(c,key,dpr=1.35){
 if(prints[key])art.paint(c,{...prints[key],quality:true},1100,660,dpr);
 else art.companion(c,{phase:waiting.indexOf(key),seconds:1.4},512,368,1.85);
}
async function loadPlates(ids){
 await Promise.all(['400 64px Marcellus','400 13px "IBM Plex Mono"','400 17px "Libre Baskerville"','400 14px Inter'].map(f=>document.fonts.load(f)));
 for(const id of ids)expose(document.getElementById(id),id);
}
function inkProof(key){
 const c=document.createElement("canvas");
 if(key==="voice"){
  c.width=1100;c.height=660;
  const g=c.getContext("2d"),part=document.createElement("canvas");
  g.fillStyle=art.tokens.paper;g.fillRect(0,0,c.width,c.height);
  for(let j=0;j<3;j++){
   expose(part,waiting[j]);
   g.drawImage(part,34+j*357,168,312,224);
   g.fillStyle=art.tokens.ink;g.font='400 22px "Inter"';g.textAlign="center";
   g.fillText(["Waiting","Message received","Preparing a reply"][j],190+j*357,466);
  }
 }else expose(c,key,1);
 return c.toDataURL("image/webp",.935).split(",")[1];
}
function between(a,b,t){
 const v=Math.max(0,Math.min(1,(t-a)/(b-a)));
 return v*v*(3-2*v);
}
const reel=document.createElement("canvas");
function movie(t){
 const route=t>=18.25?"A":"AD";
 const focus=.722-.386*between(1.75,3.48,t)+.332*between(3.43,5.27,t)
  -.215*between(11.4,14.63,t)+.266*between(17.78,19.79,t);
 const p=route==="A"?between(19.68,24.3,t):between(5.04,10.34,t)-between(14.42,18.22,t);
 art.paint(reel,{route,progress:p,focus,quality:true,time:t,touch:true,used:t>4.18&&t<17.91},405,720,2);
 return reel.toDataURL("image/jpeg",.972).split(",")[1];
}
const piece=document.createElement("canvas");
function voiceFrame(t){
 const phase=between(1.55,3.24,t)+between(4.64,6.20,t)-2*between(7.8,10.2,t);
 art.companion(piece,{phase,seconds:t},800,540,1.25);
 if(reel.width!==1000||reel.height!==800){reel.width=1000;reel.height=800;}
 const g=reel.getContext("2d");
 g.setTransform(1.25,0,0,1.25,0,0);
 g.fillStyle=art.tokens.paper;g.fillRect(0,0,800,640);g.drawImage(piece,0,20,800,540);
 g.fillStyle=art.tokens.blue;g.font='400 18px "IBM Plex Mono"';g.letterSpacing="1.08px";g.textAlign="center";
 g.fillText(t<1.55||t>=7.8?"WAITING":t<4.64?"MESSAGE RECEIVED":"PREPARING A REPLY",400,605);
 return reel.toDataURL("image/jpeg",.968).split(",")[1];
}
