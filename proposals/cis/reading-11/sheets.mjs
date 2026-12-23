import {each} from "../home-06/lib.mjs";
export const pointer=([x,y,u,v,delta])=>`<g data-ww-pointer="${[x,y,u,v,delta].join(" ")}">
 <path d="M${x} ${y}L${u} ${v}"/><path d="M${x} ${y}L${u} ${v}"/><circle cx="${x}" cy="${y}" r="6"/>
</g>`;
export const notes=(legend,lines,name)=>`<div class="ww-sheets__controls" hidden>
 <input type="range" min="0" max="100" value="100" step="1" data-ww-gap aria-label="${name} layer spacing">
 <button type="button" data-ww-stack="Bring together" data-ww-separate="Separate layers">Bring together</button>
</div>
<figcaption><span class="ww-sheets__label">${legend}</span>
 <p class="ww-sheets__note" data-ww-note role="status" aria-atomic="true"></p>
 ${each(lines,s=>`<span data-ww-caption>${s}</span>`)}
</figcaption>`;
