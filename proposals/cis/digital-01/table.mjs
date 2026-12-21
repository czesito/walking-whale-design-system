// A diagram drawn in system colors. Coordinates describe an illustrative
// restaurant, without any dimension or accessibility claim.
const chair = `<path class="ww-table__chair" d="M-70 -17 Q-72 -59 -39 -58 H39 Q72 -59 70 -17 L62 49 Q62 67 44 67H-44Q-62 67 -62 49Z"/>
<path class="ww-table__wood" d="M-80 -24 Q-85 -73 -35 -74H35Q85 -73 80 -24 L63 -24Q64 -55 35 -55H-35Q-64 -55 -63 -24Z"/>`;
const setting = `<circle class="ww-table__rim" r="61"/><circle class="ww-table__dish" r="44"/>
<circle class="ww-table__glass" cx="78" cy="-57" r="15"/>
<path class="ww-table__steel" d="M-82 -48v30q0 11 9 11v56 M-65 -48v30q0 11-8 11M-73 -48v41M79 49v-72q12 11 12 48H79"/>`;
const place = (x,y,angle,body,name="") => `<g transform="translate(${x} ${y}) rotate(${angle})"${name?' class="'+name+'"':''}>${body}</g>`;
export function table(mode="seats", trim=false) {
  const edge=trim ? ["M-5 813C352 643","M-4 818C422 694","M-3 831C329 669"] : ["M-40 661C426 632","M-60 708C392 609","M-48 680C359 638"];
  const xs = [349,600,851];
  return `<svg class="ww-table" viewBox="0 0 1200 810" role="img" xmlns="http://www.w3.org/2000/svg" data-state="${mode}">
  <title>${mode==="seats"?"A table set for six":"One chair removed to make space at the table"}</title>
  <path class="ww-table__arc" d="${edge[0]} 555 768 824 757S1107 527 1245 478V870H-40Z"/>
  <path class="ww-table__wave" d="${edge[1]} 477 782 792 775S1054 605 1245 532V870H-60Z"/>
  <path class="ww-table__line" d="${edge[2]} 617 802 807 783S1074 641 1245 560"/>
  <g class="ww-table__settings">
  ${xs.map(x=>place(x,137,0,chair)).join("")}
  ${xs.map(x=>place(x,640,180,chair,x===851?"ww-table__move":"")).join("")}
  <rect class="ww-table__edge" x="193" y="201" width="814" height="375" rx="166"/>
  <rect class="ww-table__grain" x="204" y="212" width="792" height="353" rx="156"/>
  ${xs.map(x=>place(x,300,180,setting)+place(x,477,0,setting)).join("")}
  </g>
  <g class="ww-table__route">
    <path d="M1204 640 C1130 607 1100 595 1026 628 S882 722 850 603" pathLength="1"/>
    <path d="M828 640L850 600L889 621"/>
  </g>
  <g class="ww-table__trace"><path d="M920 674l110 78h107"/><circle cx="920" cy="674" r="9"/></g>
</svg>`;
}
