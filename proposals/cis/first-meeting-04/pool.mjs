import {sin,cos,abs,PI,tau,round,max,dec,pt,run,sample,loop,path,ellipse,group,tx,shift,line,fill,shape,dash,mark,curve,pass,cross,tag,fit,wrap} from "./engrave.mjs";

// Orthographic cut. X follows the lanes, Y the starting blocks.
// The same registration holes carry through all three sheets.
const p=(x,y,z=0)=>[286+x*1.035-y*.708,77+x*.356+y*.422+z];
const poly=(...pts)=>loop(pts.map(v=>p(...v)));
const wire=(...pts)=>path(pts.map(v=>p(...v)));
const rect=(x,y,w,h,z=0)=>poly([x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]);
const flat=(inside)=>tx("matrix(1.035 .356 -.708 .422 286 77)",inside);
function plank(x,y,w,h,z,depth,top="paper",rim=2){
 const u=x+w,v=y+h,b=z+depth;
 const front=poly([x,v,z],[u,v,z],[u,v,b],[x,v,b]);
 const side=poly([u,y,z],[u,v,z],[u,v,b],[u,y,b]);
 return shape(side,"mid",rim)+shape(front,"paper",rim)+shape(rect(x,y,w,h,z),top,rim);
}
function pool(){
 let s=plank(0,0,430,266,0,23);
 const water=rect(41,17,366,232);
 s+=pass("shade",line(run(44,j=>wire([j*9.85,266,2],[j*9.85,266,20])),1.1,"mid")+
  line(run(7,j=>wire([0,266,2+j*3],[430,266,2+j*3])),.88,"mid",.85)+
  line(run(45,j=>wire([430,5.96*j,1],[430,5.96*j,22])),.97,"paper",.7));
 s+=shape(water,"ink",1.8)+line(rect(37,13,374,240),1)+line(rect(33,9,382,248),1.25,"mid");
 let ripples="",hollows="";
 for(let j=0;j<72;j++){
  const y=20+j*3.15;
  for(let i=0;i<7;i++){
   const start=i*51+44+3.7*sin(j*.786+i*1.83);
   const len=39+10*sin(j*.645+i*.83);
   const d=curve(10,t=>{
    const x=start+len*t;
    return p(x,y+1.8*sin(x*.051+j*.536)+1.2*sin(x*.24-y*.131)+.78*sin(x*.095+j*.81));
   });
   if(sin(i*1.6+j*.56)+cos(i*1.87-j*.24)>.85)hollows+=d;
   else ripples+=d;
  }
 }
 s+=pass("shade",line(ripples,.95,"paper",.49)+line(hollows,1.35,"paper",.91));
 for(let i=0;i<4;i++){
  const y=46+58*i;
  const L=wire([64,y],[389,y]);
  s+=line(L,4.4,"ink",.8)+line(L,1.1,"paper",.52)+line(wire([64,y-9],[64,y+9]),5,"ink");
 }
 for(let i=0;i<3;i++){
  const y=75+i*58;
  const lane=wire([41,y],[407,y]);
  s+=line(lane,6.6,"ink")+line(lane,4.5,"paper")+
   line(run(50,j=>wire([45.6+j*7.22,y-2],[44.3+j*7.22,y+3])),1.65)+
   line(run(5,j=>wire([43+j*80,y],[54+j*80,y])),3.6,"mid");
 }
 for(let i=0;i<4;i++){
  const y=46+i*58;
  s+=line(wire([409,y],[424,y]),1.55);
  const t=rect(395,y-9,8,18);
  s+=fill(t,"paper",.8);
  s+=line(wire([397,y],[401,y]),1.4);
 }
 // Enamel blocks and their open frames sit on the near deck.
 for(let i=0;i<4;i++){
  const y=46+i*58;
  s+=plank(10,y-13,22,26,-4,4);
  for(let j of [-8,8]){
   const rail=wire([15,y+j,-2],[28,y+j,-29],[36,y+j,-3]);
   s+=line(rail,6)+line(rail,2.5,"paper");
  }
  s+=plank(3,y-16,35,32,-32,5,"paper",1.9);
  const [x0,y0]=p(20,y+1,-32);
  s+=tx(`matrix(.99 .34 -.46 .67 ${dec(x0)} ${dec(y0)})`,mark(0,6,String(i+1),21));
 }
 // Stainless steel tube work with a cut through the reflection.
 for(const x of [317,350]){
  const a=p(x,237,17),b=p(x,239,-33),c=p(x,257,-34),d=p(x,257,0);
  const arc=`M${pt(a)}L${pt(b)}C${pt(p(x,239,-57))} ${pt(p(x,257,-51))} ${pt(c)}L${pt(d)}`;
  s+=shape(ellipse(...d,5,2.7),"paper",1.6)+line(arc,7.8)+line(arc,3.9,"paper")+line(arc,1,"mid");
 }
 for(const z of [-18,-6,6]){
  const step=wire([317,239,z],[350,239,z]);
  s+=line(step,5.4)+line(step,2.5,"paper");
 }
 return s;
}
function ledger(){
 let s=plank(0,0,430,266,0,11);
 s+=line(rect(11,10,408,243),1.25)+line(wire([15,182],[415,182]),1.8);
 for(let j=0;j<4;j++){
  const x=31+j*93;
  s+=shape(rect(x,190,80,51),"paper",1.4);
  s+=fill(rect(x+5,195,9,41),j===1?"ink":"mid");
  s+=line(run(4,t=>wire([x+21,198+t*7],[x+53+13*sin(j+t),198+t*7])),1.5,"mid");
  if(j===1)s+=line(wire([x+56,224],[x+61,231],[x+73,214]),3.8);
  else s+=line(rect(x+60,222,10,9),1.5);
 }
 s+=line(run(6,j=>wire([22,32+j*25],[408,32+j*25])),1.2,"mid");
 s+=line(run(12,j=>wire([22+j*34,32],[22+j*34,157])),.9,"mid");
 s+=fill(run(8,j=>rect(26+((j*9)%11)*34,35+(j*3%5)*25,25,15)),"mid",.8);
 // Finger slots and the notched edge of the index.
 s+=pass("shade",line(run(4,j=>wire([2,266,1+j*2.8],[419,266,1+j*2.8])),.9,"mid")+
  line(run(22,j=>wire([430,11.8*j,1],[430,11.8*j,10])),1.4,"paper"));
 return s;
}
function record(){
 let s=plank(0,0,430,266,0,8);
 s+=shape(rect(9,9,411,247),"ink",1.3);
 const d=run(107,j=>{
  const x=25+j*3.55;
  const v=2+(.5+.5*cos(j*.29))*abs(sin(j*1.23)+.45*cos(j*.65))*25;
  return wire([x,209-v],[x,209+v]);
 });
 s+=line(d,1.75,"paper")+
  line(run(10,j=>wire([24,30+j*13],[350+27*cos(j*.45),30+j*13])),2,"paper")+
  line(wire([24,168],[394,168]),.8,"paper")+
  line(wire([24,245],[394,245]),1.2,"paper");
 return s;
}
export function anatomy(){
 let lines="";
 for(const [x,y] of [[430,0],[430,266],[0,266],[0,0]])lines+=wire([x,y,-7],[x,y,278]);
 const register=[...[[430,0],[0,266],[430,266],[0,0]]].map(([x,y])=>cross(...p(x,y,280))).join("");
 let s=dash(lines,1.4,"mid","3 7")+register;
 const list=[
  [3,record,256,[360,235],[627,558],[726,558]],
  [2,ledger,131,[90,217],[129,436],[55,436]],
  [1,pool,0,[374,69],[666,120],[746,120]]
 ];
 for(const [n,object,z,anchor,turn,end] of list)s+=group(`data-layer="${n}"`,shift(0,z,object())+tag(...end,n,p(...anchor,z),turn));
 return wrap(s,"A swimming pool, a class register and a recorded note, separated into three working layers.","0 0 800 640");
}
export function swimmers(){
 return wrap(fit(-39,64,1.105,pool()),"A pool with four marked lanes and a steel ladder.","0 0 800 520");
}
export {p,rect,wire,plank,flat};
