import {proof,pins,initial} from "./print.mjs";
import {direction} from "./control.mjs";
import {each,pad,icon} from "../home-06/lib.mjs";
const indices=each(pins,([,,,label],i)=>`<g data-pin="${i}">
 <path class="ww-edition10__glow" fill="none"/><path class="ww-edition10__line" fill="none"/>
 <circle class="ww-annot__dot" r="4.35"/>
 <g data-index><rect fill="transparent" x="-22" y="-22" width="44" height="44"/>
  <circle r="12"/><text x="0" y="4.2" text-anchor="middle">${i+1}</text>
 </g>
 <g data-tagline>
  <rect x="-3" y="-27" width="100" height="44" fill="transparent"/>
  <text y="-8"><tspan>${pad(i)}</tspan> ${label}</text>
 </g>
</g>`);
const actions=[["d1","Layers"],["d2","Register"],["d3","Loupe"]];
export const diagram=`<figure id="proof" lang="en" class="ww-edition10" data-technique="d1" data-leaders="l1" data-caption="g1">
 <div class="ww-edition10__rail" hidden>
  <div role="group" aria-label="View this print">
   ${each(actions,([id,name],i)=>`<button type="button" data-tech="${id}" aria-pressed="${!i}"><span>${pad(i)}</span>${name}</button>`)}
  </div>
 </div>
 <div class="ww-edition10__stage">
  ${proof()}
  <svg aria-hidden="true" width="100%" height="100%" class="ww-edition10__pins">${indices}</svg>
 </div>
 <div class="ww-edition10__tools" hidden>
  <div class="ww-edition10__range">
   <label for="expose">Spread</label>
   <input id="expose" type="range" min="0" max="100" step="1" value="${initial}">
   <output for="expose">${initial}%</output>
  </div>
  ${direction("Join layers",'id="join"')}
 </div>
 <figcaption>
  <div class="ww-edition10__serial"><span>Fig. 01</span><span>Dec 2026</span></div>
  <p id="reading">Two inks on a single sheet. The fin sits in a gap in the blue plate.</p>
  <div class="ww-edition10__legend" role="group" aria-label="Choose a detail">
   ${each(pins,([,,,label,caption],i)=>`<button type="button" data-detail="${i}" aria-pressed="${i===1}" disabled>
    <span><b>${pad(i)}</b>${label}</span><span data-note>${caption}</span>${icon()}</button>`)}
  </div>
  <p class="ww-edition10__readout" aria-live="polite" aria-atomic="true" hidden></p>
 </figcaption>
</figure>`;
