// Footprints in letterforms, followed by letterforms and anatomy in footprints.
// As with K0B the head is taken from the signed lockup. Everything shares one ink.
import {path as p,group as g} from "../icons-02/drawing.mjs";
import {elements as el} from "./parts.mjs";
const turn=(a,body)=>g("rotate("+a+" 50 50)",body);
const put=(x,y,a,s,t,body)=>g(`translate(${x} ${y}) rotate(${a}) scale(${s} ${t})`,body);
const toe=(x,y,a,u,v)=>put(x,y,a,u,v,p("M-.89 -.32Q-.94 -1 .1 -1Q1.05 -1 .91 .23C.84 1.22 -.38 1.16 -.81 .52Q-1 .13 -.89 -.32Z"));
const reverse=a=>g("translate(100 0) scale(-1 1)",a);

// P01–03. One foot, both feet, and two consecutive impressions.
const first=p("M2 22C2 7 11.1 3 18 11C25 19 19.6 33.3 29.3 54L15.9 59C9 51 3 33 2 22Z");
const bend=p("M17.7 65.7L30.4 60.6L32.9 67.9L46.7 22H49.3L65 70.2L81.3 19Q83 14 81.5 11H94C89.1 17.1 82 41.7 74 65L67.6 84Q66 89 61.6 88.1L44.6 39.2L31.8 87.2Q23 94 17.7 65.7Z");
const wing=p("M7 28Q4 12 13 11Q24 9 25 28Q25.2 45 31.3 53.15L18.75 59Z");
const heels=p("M20 65L32.5 59.2L35 64.75L47.5 19H52.5L65 64.75L67.5 59.2L80 65C77.2 79 69.7 92 62 85L48.35 38L36 86C29 91.65 21.8 78 20 65Z");
const away=p("M3 36Q3.1 25 16 26Q32 28 31 45Q30 55 31.6 67.7L15.5 72.5Q4.25 53 3 36Z",
 "M18 78.2L34 73L35.25 77.3L47.75 29H51L67.25 62L71.1 51.8L83 56L79.2 66C75.5 75 67 76 63.5 69L47 47L36 91Q24 102 18 78.2Z",
 "M72 46.5C76 26 66 8 82 6Q99 5 96 28L85.9 51.7Z");

// P04–06. Let the slash take the second step.
const nib=p("M2.3 15.5H16.5Q16.2 19.6 18 25.4L27.8 66.6L39.1 22.5H42.5L55.4 66.8L69.2 17H77Q74.8 20.65 72.7 27.4L54.2 83H50.5L37.1 40.2L26.8 83H23L8.2 29.4Q5.8 21.7 2.3 15.5Z");
const boneLine=put(82,13,18.4,1.045,1.54,p("M.5 2Q5 0 11 1C15.2 3 16 6 14 10.8L11 18Q9.7 19 2.6 18Z","M2.8 21.5H12L11.5 35L2.4 35Z","M1.6 39L11.2 38Q14 52 7 52Q0 53 1.6 39Z"));
const link=p("M66.5 58L78 23.2C82.1 11.4 94 9 96 17.5Q98 24 90 38L79 62Z","M65.3 63.5L77 67.5L71.5 84.1C68.9 96.2 53.6 97 58 85.2Z");
const letterFoot=p("M2 12H14Q12.6 15.5 14 20L29.3 63L45 22H47L60 63L75 12H83.8L60 80H56.65L41.8 40L28.2 80H25L8 25Q5 17 2 12Z");
const toed=put(0,2,0,.772,.99,letterFoot)+p("M58.8 62C63.7 47 68 40 74 34C84 26 97 37 91.4 49Q84.5 59 71 62.4L67 68Z","M56.35 68.5L67 73C61.8 94.7 48.9 89 53 77Z")+
 toe(74,24,-10,4.7,6)+toe(85.5,22,7,5,6.6)+toe(95.5,26.4,18,3.5,4.55);

// P07–09. Cut the initial or a fluke out of the footprint.
const book=p("M20 26Q27 3 50 3.2Q76 2 82 26L73 25Q74 28 71 35L62.8 50L52 24H49L38 50L31 30Q30 27 31 25Z",
 "M18 28L34 61H38.4L48 36L59 61H63L83 29Q86 43 68 67L30 65Q18 48 18 28Z",
 "M31 71L65 73Q65 95.8 48 97C37.8 97 30 90.1 31 71Z");
const toeRow=[[19.8,27.4,-34,5.55,6.25],[30.5,16.6,-22,5.63,7.45],[43.8,10.25,-8,6.3,8.1],[59,10.7,7,7.1,8.2],[76.2,15.8,19,8.65,11.45]].map(r=>toe(...r)).join("");
const basin="M19.3 45.2C22 31.1 42.5 18.85 60.4 24.8C72 28.7 80.9 37.1 78.5 48.9C75.2 63.8 61.75 59.3 58.3 72.5C56.3 80.5 66.6 90.4 52 95.8Q33.4 102 30.3 84Q30 68 26 62.4Q17.3 53 19.3 45.2Z";
const small="M29.4 37H39.2Q38.3 38.8 39.3 41L44.2 51L49.3 37H51.7L58.8 50L64 37H70.25L59 58H56.2L48.9 46L43.9 58.1H41Z";
const wedge=p("M18 43Q36 19 67 28Q82 33 80 52Q62 43 52 34Q45.6 42.3 18 43Z","M18 48Q40 48 47.5 43Q34.75 64 27 63L23 61Z",
 "M76 57Q63 54 56.65 44Q55 61 69 63Z",
 "M34.6 70Q47.8 62 51 49Q55 64.3 62.5 68Q59 72 61.4 83C61 101 31 102 31 84Z");

// P10–12. A curled heel, the open jaw and marks made by individual vertebrae.
const vertebra=(x,y,a,s=1,t=1)=>put(x,y,a,s,t,p("M-4 -4.4Q-1 -5 2.6 -4.1L2.35 -.6Q2 .4 4.3 .5L4 4.25Q0 4.6 -4.5 3.55L-3.4 -.6Z"));
const splitToe=[[17.6,28.2,-42,1.24,1.33],[28,16.2,-24,1.22,1.42],[42,10,-3,1.43,1.64],[58,11,10,1.59,1.81],[76,16,25,1.58,1.93]].map(a=>vertebra(...a)).join("");
const jaw03=put(-.15,26.5,-12,.943,1.003,el.head[0]);
const hill=[[61.7,27,27,.88],[71.9,34.5,43,.96],[78,45,77,1.04],[77.4,57,103,1.08],[71.2,69.3,120,1.2],[63.7,81,142,1.12]].map(a=>vertebra(...a)).join("");
const ridge3=p("M67.8 39Q73 56 38 64Q60.85 53 68.1 38Z","M69.6 51.55Q68.65 70.65 42 70Q62.2 64.45 69.6 51.55Z");
const brushHeel=p("M39 69C21 65 15.55 96 37 97Q47.9 97.1 55 90.2L48.2 82C34 93 22 72 39 69Z");
const toeBoneToFoot=jaw03+hill+brushHeel+ridge3;
const grooves=p("M22 44C25.3 32 40 21 56 24Q73 27 78.65 41C61.3 34.25 42.35 45 22 44Z",
 "M21.7 50C37 47.65 59 47.5 71 42.7Q49.2 59 21.7 50Z",
 "M27.65 58Q55 60 71 48Q53 71 27.65 58Z",
 "M40.6 67Q57 65 66 58Q59 71 40.6 67Z",
 "M76.4 45L82 46Q83 51 80 56L74.7 54Z","M73.7 58L79.7 61L75 69.3L68 66Z","M66.4 69.4L73 74L68 81L62 77Z");
const spiral=p("M38.6 70.7C30 71 19 91 37 96.2Q57 102 66 82.2L60 79L55.85 83.7L55 78.5L50 78L49.5 86C34 93 30.6 76 38.6 70.7Z");
export const prints={
 p01:first+bend, p02:wing+reverse(wing)+heels, p03:away,
 p04:nib+boneLine, p05:nib+link, p06:toed,
 p07:turn(17,book), p08:turn(7,toeRow+p(basin+small)), p09:turn(6,toeRow+wedge),
 p10:turn(4,toeRow+toeBoneToFoot), p11:turn(4,splitToe+toeBoneToFoot), p12:turn(5,splitToe+grooves+spiral)
};
