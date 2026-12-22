import {read,cap,logo,icon,key,figureC} from "./ui.mjs";
import {logos} from "../../../tools/graphics/offline.mjs";
import {words} from "../key-visual-03/model.mjs";

// The approved L1 projection, material, light and C sculpture are imported
// from the previous studies. The text, entry and controls are now DOM.
const cSource=read("../key-visual-02/ocean.js");
export const graphics=[
 "const sea=(()=>{",
 "const master="+JSON.stringify(logos.abyss)+";",
 "const fragment="+JSON.stringify(read("../key-visual-03/light.frag"))+";",
 ...["ocean.js","profiles.js","depth.js"].map(k=>read("../key-visual-03/"+k)),
 read("../key-visual-01/resonance.js"),
 cSource.slice(cSource.indexOf("function companion(")),
 read("shelter.js"),
 "return {paint,companion,ready,identity,get gl(){return usingLight;}};})();"
].join("\n");
export const surface=`<section id="water" class="ww-fw__voyage" lang="en" aria-label="Cover and approach">
  <div class="ww-fw__theatre" id="theatre">
   <canvas id="ocean" class="ww-fw__ocean" aria-hidden="true" width="960" height="640"></canvas>
   <div class="ww-fw__cover" id="cover">
    <div class="ww-fw__lock" id="lock">
     ${logo()}
     <h1 class="ww-fw__display">Bespoke AI systems<span class="ww-fw__br"></span> and software</h1>
     <div class="ww-fw__invitation" id="invitation">
      <div data-panel="entry" data-value="invite">
       ${key(figureC(68)+'<span>Not sure where to begin?</span>'+icon(),'data-talk aria-label="Not sure where to begin? Talk to the assistant"',"entry")}
      </div>
      <form class="ww-fw__write" id="starter" autocomplete="off" data-panel="entry" data-value="write" hidden>
       ${figureC(60)}
       <label for="opening" class="ww-fw__visually">Tell the assistant about your work</label>
       <input id="opening" autocomplete="off" maxlength="500" name="first" placeholder="What’s on your mind?">
       <button class="ww-fw__icon" type="submit" aria-label="Continue with the assistant">${icon()}</button>
      </form>
     </div>
    </div>
    ${key('<span id="dive-caption">Scroll to dive</span>'+icon(),'data-seek="1" id="dive" aria-label="Go to our approach"',"knob")}
   </div>
   <div id="approach" class="ww-fw__approach ww-fw__dark" hidden>
    ${cap("No. 01","Our approach")}
    <h2 class="ww-fw__display">We work with <em>people</em><span class="ww-fw__br"></span> before we work on systems</h2>
    <p class="ww-fw__prose">${words.opening.know} ${words.duration.intent}</p>
    <div>${key("What we build "+icon(),'data-jump="service"',"link")}</div>
   </div>
   <svg id="leader" class="ww-fw__handle" role="slider" aria-label="Wave position" aria-valuemin="0" aria-valuemax="100" aria-valuenow="74" aria-describedby="gesture-help" viewBox="0 0 960 640" tabindex="0">
    <g id="grip">
     <path data-line fill="none" stroke="currentColor" stroke-width="1.15"/>
     <text font-size="12" text-anchor="middle" data-word fill="currentColor" class="ww-print__number">MOVE</text>
     <circle data-dot fill="currentColor" r="5"/>
     <path data-hit stroke="transparent" stroke-linecap="round" stroke-width="48" fill="none"/>
     <circle data-ring fill="transparent" r="26"/>
    </g>
   </svg>
  </div>
 </section>`;
export const launcher=`<div class="ww-fw__dock" id="dock" hidden lang="en">
  ${key(icon("back")+" Surface",'data-seek="0" id="dock-home"',"link")}
  ${key(figureC(54)+'<span id="dock-word">Ask</span>','data-talk aria-label="Open the assistant"',"launcher")}
 </div>`;
