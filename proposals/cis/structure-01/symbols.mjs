// Category studies, not replacements for the primary mark or app icon.
export const sizes={
  16:{line:1.25,inset:1.5,chip:4,pins:2},
  24:{line:1.5,inset:2,chip:5.75,pins:3},
  32:{line:2,inset:3,chip:8,pins:4}
};
const ink=d=>`<path d="${d}"/>`;
const circle=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
const bySize={
  book:{
    16:"M8 5Q5.5 3 2.125 4V12Q5.5 11 8 13Q10.5 11 13.875 12V4Q10.5 3 8 5ZM8 5V13",
    24:"M12 7Q8 3.25 2.75 5.25V18Q7.25 16.5 12 20Q16.75 16.5 21.25 18V5.25Q16 3.25 12 7ZM12 7V20M5.5 14Q7.75 14 9.25 15M14.75 15Q16.25 14 18.5 14",
    32:"M16 8Q11 4 4 6.5V21Q10 19 16 23.25Q22 19 28 21V6.5Q21 4 16 8ZM16 8V23.25M4 25Q10 23.25 16 27Q22 23.25 28 25M8 10Q10 10 12.25 11.25M19.75 11.25Q22 10 24 10"
  },
  bowl:{
    16:"M2.125 5H13.875C13.5 9.5 10.75 11.5 8 11.5S2.5 9.5 2.125 5ZM5 13.625H11",
    24:"M2.75 8C2.75 4 21.25 4 21.25 8S2.75 12 2.75 8ZM2.75 8C3.5 15.5 7.75 18 12 18S20.5 15.5 21.25 8M7 21H17",
    32:"M4 10C4 4.75 28 4.75 28 10S4 15.25 4 10ZM4 10C5 20 10 23.75 16 23.75S27 20 28 10M10 26.75H22M10 16.5Q10.75 18.5 13.5 19.5"
  }
};
function chip(n){
  const {chip:x,pins:p}=sizes[n],end=n-x,start=n===16?2.125:n===24?2.75:4;
  let d=`M${x} ${x}H${end}V${end}H${x}Z`;
  const step=n===16?3.5:4;
  for(let i=0;i<p;i++){
    const k=(i-(p-1)/2)*step+n/2;
    d+=`M${k} ${start}V${x}M${k} ${end}V${n-start}M${start} ${k}H${x}M${end} ${k}H${n-start}`;
  }
  return ink(d)+(n===16?'':circle(n===24?9.5:12.5,n===24?9.5:12.5,n===24?1.15:1.5));
}
export function strokes(subject,n){return subject==="circuit"?chip(n):ink(bySize[subject][n]);}
export function symbol(subject,nominal=24,render=nominal,guide=false){
  const frame=sizes[nominal],m=frame.inset,w=nominal-2*m;
  const construction=guide?`<g class="ww-plates__guides" stroke-width=".065">
      <rect x="${m}" y="${m}" width="${w}" height="${w}"/>
      <path d="M0 ${nominal/2}H${nominal}M${nominal/2} 0V${nominal}"/>
      <circle cx="${nominal/2}" cy="${nominal/2}" r="${w/2}"/>
    </g>`:"";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${render}" height="${render}" viewBox="0 0 ${nominal} ${nominal}" fill="none" stroke="currentColor" stroke-width="${frame.line}" stroke-linejoin="round" stroke-linecap="butt" aria-hidden="true" focusable="false">${construction}${strokes(subject,nominal)}</svg>`;
}
