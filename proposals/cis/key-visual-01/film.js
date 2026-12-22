// The preview and the still fallbacks use the exact browser drawing
// functions in the review. They are never played back as input to it.
function inkProof(family){
 const canvas=document.createElement("canvas");
 render(canvas,{family,copy:"type",crop:family==="B"?"close":"field"},1000);
 return canvas.toDataURL("image/webp",.95).split(",")[1];
}
const film=document.createElement("canvas"),painting=document.createElement("canvas");
film.width=1080;film.height=1080;
const frame=film.getContext("2d",{alpha:false});
const movieLabels=["Swell","Impression","Turn","Immersion"];
function movie(seconds){
 const idx=min(3,floor(seconds/5));
 const family="ABCD"[idx];
 const local=clamp(seconds/5-idx);
 const phase=clamp((local-.026)/.878);
 const x=performancePoint(family,phase);
 const gesture=pose(family,x);
 const front=idx===0?1:ramp(.0,.055,local);
 const back=1-ramp(.933,1,local);
 frame.fillStyle=tokens.paper;frame.fillRect(0,0,1080,1080);
 if(seconds<20){
   render(painting,{family,copy:"bare",ratio:"square",...gesture},1440);
   frame.save();
   frame.globalAlpha=front*back;
   frame.imageSmoothingQuality="high";
   frame.drawImage(painting,81,108,918,918);
   frame.fillStyle=tokens.blue;
   frame.letterSpacing="2px";frame.font='400 24px "IBM Plex Mono"';
   frame.fillText(family+"   /   "+movieLabels[idx].toUpperCase(),81,73);
   // The dot follows the same horizontal position that a fingertip would use.
   frame.lineWidth=1.5;frame.strokeStyle=tokens.bone;
   frame.beginPath();frame.moveTo(714,64);frame.lineTo(998,64);frame.stroke();
   frame.fillStyle=tokens.ink;frame.beginPath();frame.arc(714+284*x,64,7.2,0,TAU);frame.fill();
   frame.restore();
 }else{
   const read=ramp(20.15,21.75,seconds);
   render(painting,{family:"C",copy:"type",ratio:"square",...pose("C",.94),reframe:read},1440);
   frame.save();
   frame.globalAlpha=ramp(20,20.25,seconds);
   frame.imageSmoothingQuality="high";
   frame.drawImage(painting,0,0,1080,1080);
   frame.restore();
   // The finished signature has a quiet field of its own.
   if(seconds>=21.65){
    const logo=document.querySelector(".ww-logo--stacked");
    frame.drawImage(logo,746,52,265,265*74/220);
   }
 }
 return film.toDataURL("image/jpeg",.977).split(",")[1];
}
