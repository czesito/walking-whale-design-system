// Optical studies on a 372 px sheet. These controls never collect data.
// Both variants in a pair share their content, state and rendering scale.
function specimen(canvas,id,version,mode=0,ratio=2){
 const w=372,h={action:96,entry:280,input:219}[id];
 const g=surface(canvas,w,h,ratio);
 g.fillStyle=S.paper;g.fillRect(0,0,w,h);
 g.save();g.lineCap="butt";
 const rule=(x,y,x2,y2,ink=S.bone,t=1)=>{
  g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.strokeStyle=ink;g.lineWidth=t;g.stroke();
 };
 const rect=(x,y,a,b,ink,t=1,bg=null)=>{
  if(bg){g.fillStyle=bg;g.fillRect(x,y,a,b);}
  if(ink){g.strokeStyle=ink;g.lineWidth=t;g.strokeRect(x,y,a,b);}
 };
 const sign=(x,y,ink,mark=0)=>{
  g.save();g.translate(x,y);g.lineWidth=mark?1.25:1.5;g.strokeStyle=ink;
  g.stroke(new Path2D(strokes[mark]));g.restore();
 };
 const text=(s,x,y,size=14,ink=S.ink,font="Inter",space=0)=>{
  type(g,font,size,space);g.fillStyle=ink;g.fillText(s,x,y);
  return x+g.measureText(s).width;
 };
 const mono=(s,x,y,spacing=.06)=>text(s,x,y,13,S.blue,"IBM Plex Mono",spacing);
 const hover=mode===1,focus=mode===2;
 const stroke=hover?S.blue:S.ink;
 // The separated rule echoes the open joint on the plates.
 const broken=(x,y,mid,x2,ink=S.bone)=>{
  rule(x,y,mid,y,ink,1.15);rule(mid+6,y,x2,y,ink,1.15);
 };
 if(id==="action"){
  const solid=version==="solid",x=13;
  if(focus)rect(x-4,20,solid?225:222,56,S.blue,2);
  if(solid){
   rect(x,24,217,48,null,0,stroke);
   text("Start a conversation",x+18,53,15,S.paper);
   sign(x+(hover?183:179),36,S.paper);
   text("See our work",253,53,15,S.blue);
   rule(253,60,347,60,S.blue,1.1);
  }else{
   const end=text("Start a conversation",x,53,17,stroke,"Libre Baskerville");
   sign(end+(hover?15:11),36,stroke);
   broken(x,67,end,end+36,stroke);
   text("See our work",253,53,15,S.blue);
   rule(253,67,347,67,S.blue,1.1);
  }
 }else if(id==="entry"){
  const framed=version==="bound",x=framed?30:14;
  if(framed){
   rect(11,11,w-22,h-22,hover?S.blue:S.bone,1,S.white);
   broken(10.5,11,x+22,w-10.5,stroke);
  }else broken(x,11,x+21,w-x,hover?S.blue:S.bone);
  if(focus)rect(6,6,w-12,h-12,S.blue,2);
  if(framed){
   mono("01",x,44);mono("SERVICE",x+33,44,.14);
   sign(w-x-(hover?20:24),26,stroke);
   text("The face you show",x,82,26,stroke,"Marcellus");
  }else{
   mono("01",x,54);
   text("The face you show",x+37,55,25,stroke,"Marcellus");
   sign(w-x-(hover?20:24),34,stroke);
  }
  const ox=framed?x:x+37;
  type(g,"Libre Baskerville",17);
  const lines=wrap(g,"Websites, e-commerce with Taiwanese payments, online booking, and service agents on LINE and WhatsApp.",w-ox-x);
  for(const [j,s] of lines.entries())text(s,ox,(framed?114:93)+j*27.54,17,S.ink,"Libre Baskerville");
  const fy=framed?218:196;
  if(framed)rule(x,fy,w-x,fy);
  text("Web   ·   Payments   ·   Booking   ·   LINE",ox,fy+25,14,S.blue);
  if(!framed)broken(x,h-11,x+21,w-x);
 }else if(id==="input"){
  const edge=version==="frame",x=13;
  const error=mode===1,valid=mode===2,active=mode===3;
  for(const [i,label] of ["Your name","Email"].entries()){
   const y=10+i*86;
   text(label,x,y+14,14,S.ink);
   const accent=i&&error?S.error:i&&active?S.blue:S.steel;
   if(edge)rect(x,y+25,w-x*2,44,accent,i&&error?1.5:1,S.white);
   else rule(x,y+69,w-x,y+69,accent,i&&error?1.7:1.15);
   if(active&&i)rect(x-3,y+22,w-x*2+6,50,S.blue,2);
   const content=i?valid?"studio@example.com":error||active?"studio@":"":mode?"Sam Lee":"";
   const end=text(content,x+(edge?12:0),y+53,16);
   if(i&&active)rule(end+2,y+36,end+2,y+57,S.ink,1.5);
  }
  if(error)text("Enter a full address, such as name@example.com.",x,192,14,S.error);
  if(valid){sign(x,178,S.success,1);text("Email format looks right.",x+23,192,14,S.success);}
 }
 g.restore();
}
