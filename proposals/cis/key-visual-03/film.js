// All previews use the interactive code and embedded fonts directly.
const prints={
 surface:{progress:0,time:1.65},
 dive:{progress:.455,time:5.73,focus:.642,level:.27},
 approach:{progress:1,time:8.76,focus:.642,level:.27},
 services:{progress:2,time:15,focus:.642,level:.27},
 partners:{progress:3,time:21.5,focus:.642,level:.27},
 f1:{progress:0,cover:"note",time:0},
 f2:{progress:0,cover:"display",time:0},
 l1:{progress:.354,time:3.2,trace:true,cut:"near"},
 l2:{progress:.354,time:3.2,trace:true,cut:"roll"},
 r1:{progress:2,time:2.35,paper:"deep"},
 r2:{progress:2,time:2.35,paper:"pearl"}
};
function expose(c,key,dpr=1.35){
 if(prints[key])art.paint(c,{...prints[key],quality:true},1100,660,dpr);
 else{
  const id=["solid","rule"].includes(key)?"action":["bound","list"].includes(key)?"entry":"input";
  art.specimen(c,id,key,id==="input"?1:0,3);
 }
}
async function loadPlates(ids){
 await art.ready;
 for(const id of ids)expose(document.getElementById(id),id);
}
function inkProof(key){
 const c=document.createElement("canvas");expose(c,key,1);
 return c.toDataURL("image/webp",.92).split(",")[1];
}
function between(a,b,t){
 const v=Math.max(0,Math.min(1,(t-a)/(b-a)));
 return v*v*(3-2*v);
}
const reel=document.createElement("canvas");
function movie(t){
 const focus=.739-.395*between(1.25,2.95,t)+.298*between(2.95,4.85,t);
 const level=.39+.393*between(1.06,2.8,t)-.513*between(2.85,4.81,t);
 const progress=between(5.1,8,t)+between(12.45,14.32,t)+between(18.86,20.78,t)-3*between(25.08,29.35,t);
 art.paint(reel,{progress,focus,level,quality:true,time:t,touch:true,
  used:t>1.26&&t<27,held:t>1.26&&t<4.85},405,720,2);
 return reel.toDataURL("image/jpeg",.967).split(",")[1];
}
