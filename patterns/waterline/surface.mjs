// A single tide in three poses. The six coordinates describe the two
// control points and the end of one cubic. All layers meet at the foot.
//         ink         closed                            open                            still
const beds = [
  ["surface", [510,820, 158,-375,1240,-330], [702,873,745,454,1240,436], [608,871,656,428,1240,358]],
  ["tidal",   [545,825, 242,-290,1240,-222], [724,890,789,495,1240,487], [666,873,702,486,1240,406]],
  ["deep",    [625,803, 389,-217,1240,-179], [685,953,910,507,1240,501], [700,927,767,491,1240,427]],
  ["surface", [579,883, 590,-115,1240,-73],  [760,953,840,520,1240,512], [700,902,803,511,1240,446]],
  ["paper",   [710,880, 580,-40,1240,-20],   [706,938,908,557,1240,524], [712,903,804,548,1240,463]],
  ["tidal",   [750,942, 649,30,1240,23],     [734,929,915,581,1240,558], [759,919,859,564,1240,503]],
  ["abyss",   [735,928, 721,64,1240,88],     [734,952,965,579,1240,578], [755,955,891,553,1240,539]],
  ["signal",  [742,945, 757,140,1240,175],   [743,954,946,590,1240,603], [787,938,889,594,1240,554]],
  ["deep",    [775,965, 775,175,1240,215],   [768,960,968,616,1240,632], [749,943,953,537,1240,605]],
  ["abyss",   [784,962, 839,200,1240,290],   [788,991,990,694,1240,652], [843,965,927,644,1240,658]]
];
const hairs = [
  ["tidal",   [490,806,117,-411,1240,-403], [627,846,731,383,1240,386], [592,856,608,374,1240,318]],
  ["signal",  [634,794,350,-254,1240,-122], [670,918,889,447,1240,505], [670,898,710,438,1240,436]],
  ["surface", [808,953,779,115,1240,151],   [799,957,878,600,1240,562], [724,968,897,551,1240,599]]
];

export function surface({ src = "", animate = false, opening = false } = {}) {
  function path([ink, a, b, c], hair) {
    // Square cuts have room for a full turn. Finish at the side trim.
    const pose = opening === "square"
      ? [a[0] - 40, a[1] + 35, 360 + a[2]*.45, 420 + a[3]*.46, 1240, 328 + a[5]*.77]
      : opening ? a : c;
    const key = animate ? ` data-tide="${[...a,...b,...c].join(' ')}"` : "";
    return `<path class="ww-waterline__${ink}${hair ? ' ww-waterline__hair':''}"${key} d="M-40 947C${pose.join(' ')}${hair ? '' : 'V980H-40Z'}"/>`;
  }
  const plate = src ? `<img class="ww-waterline__plate" alt="" width="1536" height="1024" src="${src}">` : "";
  // The upper bank pulls clear of the print as the lower one falls.
  const crest = [
    ["surface","602 892 345 -201 1240 -248 -80 -55 55 -220 1240 -250"],
    ["deep",   "570 872 315 -249 1240 -260 -88 -145 85 -235 1240 -259"],
    ["tidal",  "550 866 287 -262 1240 -275 -94 -215 76 -270 1240 -288"],
    ["paper",  "488 833 227 -322 1240 -315 -100 -260 58 -301 1240 -320"]
  ];
  const wipe = animate ? crest.map(([ink, points]) =>
    `<path class="ww-waterline__${ink}" data-wipe data-tide="${points} -124 -330 -125 -410 1240 -445" d="M-40 947C-124 -330 -125 -410 1240 -445V-470H-40Z"/>`).join("\n  ") : "";
  return `${plate}<svg class="ww-waterline__current" viewBox="0 0 1200 940" preserveAspectRatio="none" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
  ${animate ? '<g data-crest>'+wipe+'</g>\n  ' : ''}${beds.map(row => path(row, false)).join('\n  ')}
  ${hairs.map(row => path(row, true)).join('\n  ')}
</svg>`;
}

export function playback() {
  return `<button type="button" class="ww-waterline__play" data-play-tide hidden>
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55">
    <path data-replay-symbol d="M4 4v6h6 M4.3 10a8.4 8.4 0 1 1 .5 5"/>
    <path data-pause-symbol d="M9 5v14M15 5v14"/>
    <path data-play-symbol d="M6 4l13 8-13 8Z"/>
  </svg><span>Replay opening</span>
</button>`;
}

// A 16:9 end frame. The fixed wordmark is revealed by the paths above it.
export function signature() {
  return `<svg viewBox="0 0 1200 940" preserveAspectRatio="none" class="ww-waterline__curtain" aria-hidden="true">
  ${beds.map(([ink,a], i)=>{
    const [x,y,c,d,e,f] = a;
    const shape = [690+x*.51,y,750+.41*c,d,1410,f];
    return `<path class="ww-waterline__${ink}" d="M${515+i*10} 958C${shape.join(' ')} Q1670 ${f-90} 1750 -520H3400V990Z"/>`;
  }).join("\n  ")}
</svg>`;
}
