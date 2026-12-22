// A gesture is a position on the plate, not an answer. There is no
// recording, timing log, storage or randomness in the user's interaction.
const rests={A:.68,B:.318,C:.192,D:.07};
function pose(family,x,wakes=[],pressure=0){
 x=clamp(x);
 if(family==="A")return {time:.68+.32*x,gesture:{focus:.08+.83*x,wakes,pressure}};
 if(family==="B")return {time:.48+.52*x,gesture:{reveal:ramp(0,.947,x)}};
 if(family==="C")return {time:x,gesture:{angle:1.93-2.54*x}};
 return {time:.28+.72*x,gesture:{sun:.22+.58*x,dive:ramp(.14,.96,x),wakes}};
}
function performancePoint(family,p){
 if(family==="A")return .66-.47*ramp(0,.38,p)+.68*ramp(.34,.88,p)-.14*ramp(.79,1,p);
 if(family==="B")return .16+.84*ramp(.01,.91,p);
 if(family==="C")return .088+.898*ramp(.02,.84,p)-.046*ramp(.76,1,p);
 return .04+.925*ramp(0,.56,p)-.78*ramp(.64,1,p);
}
function positionName(k,x){
 const step=x<.35?0:x<.71?1:2;
 return ({A:["浪在左側","浪在中央","浪在右側"],B:["墨線覆蓋大半張紙","逐漸露出鯨身","鯨尾露出水紋"],
  C:["斜看線圈","側看線圈","轉到尾鰭附近"],D:["水面","水面與水下","水下的光"]})[k][step];
}
