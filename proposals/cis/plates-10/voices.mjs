import {line,shape,ellipse,fill,wrap,run,shift,tx,curve,sin,cos} from "../first-meeting-04/engrave.mjs";
import {each,icon,pad} from "../home-06/lib.mjs";
import {stories} from "../home-07/story.mjs";
import {signs} from "../system-08/plates.mjs";
import {pigment} from "../actions-09/pigment.mjs";
import {direction} from "./control.mjs";
const flag=s=>s.replace("<path ",'<path data-cut="flag" ');
// Three tools drawn from the same bench, using the two approved inks.
const nib=tx("translate(32 39) rotate(36)",
 shape("M-6-9L-5-38Q0-45 5-38L6-9Z","ink",1.4)+
 line("M-2-11L-2-36M1-12V-33",.65,"paper")+
 shape("M-8-12H8V-7H-8Z","mid",1.1)+line("M-8-10H8",1,"paper")+
 flag(fill("M-6-7H6L8 0Q4 4 0 19Q-4 4-8 0Z"))+
 line("M-6-7H6L8 0Q4 4 0 19Q-4 4-8 0ZM0 2V18",1.14)+
 shape(ellipse(0,.4,1.65),"paper",1.14))+
 line("M23 54C9 54 9 48 21 46C38 44 42 52 56 44C66 38 52 33 42 37",1.28)+
 line("M32 49C40 51 54 51 64 43",.68,"mid");
const roller=tx("translate(46 25) rotate(24)",
 line("M-23-4V16Q-23 19-17 19H17Q23 19 23 14V-4M0 19V32",2)+
 shape("M-18-13H17C22-13 22 4 17 4H-18Z","ink",1.7)+
 run(6,i=>line(`M-14 ${-11+i*1.11}H16`,.54,"paper"))+
 flag(fill(ellipse(-17,-4.5,4,8.4)))+line(ellipse(-17,-4.5,4,8.4),1.2)+line("M-24-4H-17M21-4H24",2.2)+
 shape("M-3 22H3L4 33Q3 37 0 37Q-4 37-4 33Z","ink",1.2)+line("M-1 25V33",1,"paper"));
const glass=tx("translate(47 25) rotate(43)",
 shape("M-2 13H2V26H-2Z","paper",1.3)+shape("M-3 21H3L3.8 40Q2 44-4 41Z","ink",1.3)+
 line("M-1 23V39",.7,"paper")+shape(ellipse(0,0,18),"paper",2.4)+line(ellipse(0,0,15.4),1.1)+
 flag(line("M-10 2L-2 10L10-9",2.5))+line("M-10-6Q-6-12 0-12",1.22,"mid"));
const cases=[
 ["Illustrator","The white edge","I drew a hairline around the fin so it would stand out against the water.",
  "The first proof shows a much wider gap at the tip. I’d like to keep the line I drew.",
  "Look at the fin","d3",1],
 ["Printer","A second pass","The copper is a little too far to the right. I think the sheet slipped on its second pass.",
  "Look at the crosses. When I move the copper plate a little to the left, all four pairs line up.",
  "Try the adjustment","d2",2],
 ["Editor","One last proof","We’re about to print twenty-four copies. Which proof did we agree on?",
  "I’ll keep the aligned version with the paper choice and the edition size, so the next shift can see what we approved.",
  "See both plates","d1",1]
].map(([title,sub,quote,take,action,tech,id],i)=>({title,sub,quote,take,action,tech,id,
 art:wrap([nib,roller,glass][i],["A drawing pen","An ink roller","A proofreader’s lens"][i],"0 0 80 62").replace('class="ww-print"','class="ww-print ww-copper" data-ground="scene"')}));
const meetings=stories.map((s,i)=>({...s,sub:["Old names","Swapped lessons","A party of eight"][i],art:pigment(signs[i],"scene")}));
export const currents=wrap(run(12,i=>line(curve(92,t=>[t*1200,72+6*i+(i*.97+8)*sin(t*18.85+4.71+i*.18)+8*cos(7*t-i*.1)]),i%4===0?1.6:1,"mid",.71-i*.025)),
 "A single current passes under three objects.","0 0 1200 158");
const passage=({quote,take,action,tech,id})=>`<blockquote>“${quote}”</blockquote>
 <p>${take}</p>${direction(action,`data-visit="${tech}" data-aim="${id}"`)}`;
function meeting(s){
 return each(s.lines,([a,b],i)=>`<div data-ww-frame="${i}">
   <p class="ww-voices__speaker">${s.who}</p><blockquote>“${a}”</blockquote>
   <p class="ww-voices__speaker">Walking Whale</p><blockquote>“${b}”</blockquote>
   ${i?`<div class="ww-voices__take"><p class="ww-voices__speaker">A question to take away</p><p>${s.question}</p>
    ${direction("Read again",'data-ww-show="0"')}</div>`:direction(s.prompt,'data-ww-show="1"')}
  </div>`);
}
export function voices(home=false){
 const source=home?meetings:cases,id=home?"first":"craft";
 return `<div class="ww-stories ww-voices" lang="en" data-ww-stories data-voices="${id}" data-style="${home?"s2":"s1"}">
  <div class="ww-voices__layout">
   <div class="ww-stories__tabs" aria-label="${home?"Choose a conversation":"Read a different point of view"}">
    <div aria-hidden="true" class="ww-voices__stream">${currents}</div>
    ${each(source,(s,i)=>`<button type="button" class="ww-stories__tab" id="${id}-tab-${i}" aria-controls="${id}-panel-${i}">
     <span class="ww-voices__num" aria-hidden="true">${pad(i)}</span>
     <span class="ww-stories__drawing" aria-hidden="true">${s.art}</span>
     <span class="ww-voices__name">${s.title}</span>
     <span class="ww-voices__line" aria-hidden="true"></span>
    </button>`)}
   </div>
   <div class="ww-voices__pages">
    ${each(source,(s,i)=>`<button type="button" class="ww-voices__fold" id="${id}-fold-${i}" aria-controls="${id}-panel-${i}" aria-expanded="${!i}">
     <span class="ww-voices__num">${pad(i)}</span>
     <span>${s.title} <small>${s.sub}</small></span>
     <span aria-hidden="true">${icon("add")}${icon("remove")}</span>
    </button>
    <article class="ww-stories__panel" id="${id}-panel-${i}">
     <h3 class="ww-stories__fallback">${s.title}</h3>
     ${home?meeting(s):passage(s)}
    </article>`)}
   </div>
  </div>
 </div>`;
}
