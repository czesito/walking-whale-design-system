// The two plates use the same drawing as the sea column. A clear opening
// in the blue plate receives the fin on the copper plate. No raster layers.
import {blueWhale} from "../home-06/column.mjs";
import {run,line,ellipse,curve,tx,group,shift,shape,fill,mark,cross,wrap,sin,cos} from "../first-meeting-04/engrave.mjs";
const paths=blueWhale().match(/<path\b[^>]*>/g);
const wing=paths.findIndex(s=>s.includes('d="M316 175'));
if(wing<1||!paths[wing+3].includes("M323 189"))throw Error("Check the split at the near fin");
const copper=part=>part.replaceAll('<path ','<path data-cut="flag" ');
const fin=copper(paths[wing])+paths[wing+3];
const aperture=paths[wing].split('d="M').pop().split('"')[0];
const outline=paths[wing+1]+paths[wing+2];
paths.splice(wing,4);
const rect="M0 0H960V400H0Z";
const reg=(x,y)=>shift(x,y,line(ellipse(0,0,10),1.7)+line("M-19 0H19M0-19V19",1.9)+fill(ellipse(0,0,3)));
const targets=reg(35,35)+reg(925,365)+reg(35,365)+reg(925,35);
const bars=run(12,i=>shift(0,i*7,fill("M876 200h16v5h-16Z","ink",(i+1)/12)));
const stamps=mark(75,42,"B. MUSCULUS",16,"ink","number","start")+
 line("M75 55H183M870 333H892",1.3)+mark(884,369,"17 / 24",16,"ink","number","end");
const sea=run(12,i=>line(curve(64,t=>[
  58+815*t,302+i*4-21*sin(t*6.8+.42)+26*sin(t*11.3-1.57+i*.022)+8*cos(t*7.5+.31*i)
 ]),i%4===0?1.65:1.04,"ink",.82-i*.04));
// The negative space around the fluke changes with the two inks.
const noon=shift(649,124,fill(ellipse(0,0,72))+
 run(15,i=>{const y=-8+5*i,x=Math.sqrt(72*72-y*y);
  return line(`M${-x} ${y}H${x}`,1.5+i*.16,"paper");}));
const copperSea=copper(sea)+noon.replace("<path ",'<path data-cut="flag" ');
const register=shift(42,0,bars);
const dark=targets+stamps+bars+shift(49,78,group('clip-path="url(#press-wing)"',paths.join(""))+outline);
const warm=shift(-20,0,copper(register))+copper(targets)+copperSea+shift(49,78,fin);
const edge=line(rect,1.7,"mid",.74);
const paper=fill("M0 0V410H960V0Z","paper")+line("M0 398V410H960V398M0 405H960",1.6,"mid",.72)+
 shape(rect,"paper",1.7,"mid")+line("M18 62V338M942 62V338",.95,"mid",.32)+
 run(4,i=>tx(`translate(${i%2?960:0} ${i>1?400:0}) scale(${i%2?-1:1} ${i>1?-1:1})`,
 line("M8 48H48V8M20 20H25M20 25V20",2,"mid",.82)));
const film=(ink,layer)=>group('data-backing',fill(rect,"paper",.54)+fill(rect,"air",.08)+edge+
 line("M4 400V404H960V400M17 0V400",1.35,"mid",.79))+group('id="ink-'+layer+'"',ink);
export const pins=[[2,297,227,"Eye","The eye measures just a few strokes across. The white ring is bare paper."],
 [1,448,310,"Fin","The printer leaves a narrow white edge here. If it widens at one end, the copper ink has shifted."],
 [0,925,365,"Corner","All four crosses should look like one set. Check the corner before adjusting the drawing."]];
export const sheets=[paper,film(warm,1),film(dark,2)];
export const initial=86;
export function matrix(i,v,offset){
 const k=v/100,dir=i-1;
 const a=1-.18*k,b=-.153*k,c=.501*k,d=1-.57*k;
 return [a,b,c,d,600-480*a-200*c-dir*26*k+(i===1?offset:0),380-480*b-200*d-dir*k*191];
}
export const plan=(x,y)=>'matrix('+matrix(x,y,0).join(" ")+')';
export function proof(){
 const plate=sheets.map((s,i)=>group(`data-film="${i}" transform="${plan(i,initial)}"`,s)).join("");
 const stage=`<defs>
  <clipPath id="press-wing"><path clip-rule="evenodd" d="M-80-80H960V450H-80ZM${aperture}Z"/></clipPath>
  <clipPath id="press-glass"><circle r="162"/></clipPath>

 </defs>${group("data-wires",run(4,()=>'<path class="ww-edition10__wire" fill="none"/>'))}
 ${plate}
 <g data-lens visibility="hidden">
  ${fill(ellipse(3,8,167),"ink",.12)+shape(ellipse(0,0,166),"paper",3)+line(ellipse(0,0,157),1.4)}
  <g clip-path="url(#press-glass)"><g data-view>${fill(rect,"paper")+warm+dark}</g></g>
  ${line(ellipse(0,0,162),3.8)+run(48,i=>tx("rotate("+7.5*i+")",line("M0-161V"+(i%6?-154:-144),i%6?1:2,"ink",.8)))+cross(0,0,7)}
 </g>`;
 return wrap(stage,"Blue whale with a copper fin. The dark ink, the second ink and the sheet of paper move independently.","0 0 1200 760")
  .replace('class="ww-print"','class="ww-print ww-copper" data-ground="paper"');
}
export function crop(rectangle,i){
 const name="cutout-"+i;
 const defs=`<defs><clipPath id="${name}"><path clip-rule="evenodd" d="M-80-80H960V450H-80ZM${aperture}Z"/></clipPath></defs>`;
 return wrap(defs+warm+dark.replace("url(#press-wing)","url(#"+name+")"),"Print excerpt",rectangle,' aria-hidden="true"')
  .replace('class="ww-print"','class="ww-print ww-copper" data-ground="paper"');
}
