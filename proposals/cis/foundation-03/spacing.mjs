// Work directly from the lettering drawn for B in proof 02. No re-typesetting.
// Pair displacements are measured before the common 108% enlargement.
const label="WALKINGWHALE";
const magnification=1.08;
const capHeight=102.47;
const edges=[
  [0,152.7761], [157.8244,259.9371], [296.2852,350.4499], [393.8657,481.1152],
  [523.5213,540.5996], [591.0831,679.9047], [719.2818,815.8923],
  [914.8398,1067.6158], [1105.9832,1191.9466], [1228.2946,1330.4073],
  [1366.7554,1420.9202], [1466.3552,1520.52]
];
const n=x=>+x.toFixed(6);
const center=760.26, widths=edges.map(([l,r])=>n(r-l));
const prior=edges.slice(1).map(([l],i)=>n(l-edges[i][1]));
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const wordGaps={G1:52,G2:76,G3:prior[6],G4:132};
// Distance between the boundaries of the ink, not font advance widths.
//        WA  AL  LK  KI  IN  NG  WH  HA  AL  LE
const opt=[-8,26, 22, 24, 40, 31, 25, 25, 26, 23];
// The diagonals of WA can share an x range without touching. AL is repeated.
// Give IN extra air. Draw K and E closer to compensate for the open tops of L.
const tracks={B1:.955, B2:1, B3:1.06, B4:null, B5:1.24};
function variant(id,g,skeleton){
  const calibrate=(skeleton*tracks[id]/magnification-sum(widths)-prior[6]-sum(opt))/10;
  const spaces=id==="B4"?prior.slice():opt.map(x=>x+calibrate);
  if(id==="B4")spaces[6]=wordGaps[g];else spaces.splice(6,0,wordGaps[g]);
  const width=sum(widths)+sum(spaces);
  let left=center-width/2;
  const dx=widths.map((w,i)=>{
    const shift=left-edges[i][0];
    left+=w+(spaces[i]||0);
    return n(shift);
  });
  const bounds=edges.map(([l,r],i)=>[n(l+dx[i]),n(r+dx[i])]);
  const percent=Math.round(1000*width*magnification/skeleton)/10;
  const ratio=n(spaces[6]/capHeight);
  return {id,g,width:n(width*magnification),percent,ratio,dx,bounds};
}
export function study(trial,skeleton) {
  const p=trial.match(/M[^M]+/g);
  if(p.length!==14||/[a-z]/.test(trial))throw Error("Inspect the source glyph paths.");
  const glyphs=[p[0],p[1]+p[2],...p.slice(3,10),p[10]+p[11],...p.slice(12)];
  if(glyphs.join("")!==trial||glyphs.length!==label.length)throw Error("Check counters");
  const vectors=glyphs.map((d,i)=>`<path fill-rule="evenodd" id="letter-${i}" d="${d}"/>`).join("\n");
  const sets={};
  for(const b of Object.keys(tracks))for(const g of Object.keys(wordGaps))sets[b+g]=variant(b,g,skeleton);
  if(sets.B4G3.dx.some(x=>x!==0))throw Error("B4 G3 does not match the reference");
  if(Math.abs(sets.B2G3.width-skeleton)>.001)throw Error("Check skeleton width");
  return {vectors,sets,magnification};
}
