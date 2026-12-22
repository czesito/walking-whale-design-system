// Compress all rows gently beneath the real DOM wordmark, descriptor
// and invitation. A pointer may cross the text without moving the type.
function typeset({w,h,keepX=w*.51,keepY=h*.32}){
 const high=limit((keepY+52)/h,.13,.89);
 const clear=limit(88/h,.064,.56);
 const edge=keepX/w;
 const shelter=u=>w<740||edge>.668?high:
  mix(high,Math.max(clear,(high*.23)+.085*ramp(.76,.98,u)),ramp(edge-.016,edge+.217,u));
 return {right:.98,shelter};
}
function imprint(s,water){return null;}
