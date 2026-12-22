// Hold a quiet span under the real type, let the edges rise, and allow
// the water to lift when type clears. The 78th projected row stays intact.
function typeset({w,h,keepX=w*.75,keepLeft=w*.25,keepY=h*.41}){
 const high=limit((keepY+9)/h,.08,.81);
 const span=limit(250/w,.142,.29);
 const shelter=u=>{
  if(w<690)return high;
  const margin=max(u-keepX/w,keepLeft/w-u);
  return mix(high,max(.07,high*.15),ramp(-.058,span-.044,margin));
 };
 return {right:.98,shelter};
}
function imprint(){return null;}
