// Export plain editable SVG files and the measured design inputs. No renderer
// or network access is needed to open the drawings or regenerate them.
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {join,resolve} from "node:path";
import {subjects,ids} from "./subjects.mjs";
import {symbol,sizes} from "./symbols.mjs";
import {flatten,resolve as token} from "../../../scripts/lib.mjs";
const read=p=>readFileSync(new URL(p,import.meta.url),"utf8");
const raw=JSON.parse(read("../../../tokens/tokens.json"));
const tokens=flatten(raw);
const val=path=>token(path,tokens).value;
const px=path=>Number.parseFloat(val(path));
const gutter=px("space.5");
const palette=Object.fromEntries(["pearl","abyss","tidal","bone","surface","biolum-ink"].map(k=>[k,val("color."+k)]));
export const library={
  version:"01",
  standard:{
    original:"DR-022",grid:"DR-023",primary:"B5 × G3",clearSpaceInSkeletonHeights:.5,
    container:{maximum:px("layout.container"),units:"CSS px",sidePadding:[px("space.4"),"4vw",px("space.8")],
      columnsMeasuredFrom:"content box",rowGap:px("space.6")},
    breakpoints:[
      {minimum:0,columns:4,gutter:px("space.4"),text:[4,4],plate:[4,4],pair:[4,4],rows:2},
      {minimum:640,columns:8,gutter,text:[5,3],plate:[3,5],pair:[4,4],rows:1},
      {minimum:960,columns:12,gutter,text:[7,5],plate:[5,7],pair:[6,6],rows:1}
    ],
    spacing:Array.from({length:10},(_,i)=>val("space."+(i+1))),
    reading:{maxWidth:val("reading.measure"),article:val("reading.gap.title"),section:[val("reading.gap.before"),val("reading.gap.after")],paragraph:val("reading.gap.paragraph")},
    palette,annotation:{minimumWidth:640,limit:5,stroke:1,compact:"number with a text key"},
    record:{padding:px("space.5"),edge:1,top:2,radius:px("radius.xs"),shadow:false},
    layers:{role:"steps, reading progress, milestones or pages with text",decoration:false}
  },
  studies:{
    artwork:{viewBox:[0,0,960,600],modes:["paper","reverse"],passes:["outline","structure","shade"],
      lineRanges:{contour:[2.5,3.6],structure:[1.5,2.4],shading:[.8,1.5]},units:"drawing coordinates",countIsIllustrative:true},
    glyphs:{role:"category",notFor:["primary logo","app icon","technical counts"],sizes,
      linecap:"butt",linejoin:"round",ground:"transparent",minimumControl:44},
    subjects:ids.map(id=>({id,field:subjects[id].field,title:subjects[id].title,markers:subjects[id].markers}))
  }
};
function svg(id,night){
  const p=night?palette.abyss:palette.pearl;
  const ink=night?palette.pearl:palette.abyss;
  const accent=night?palette.surface:palette.tidal;
  const styles={stock:`fill="${p}"`,solid:`fill="${ink}"`,ink:`fill="${accent}"`,cut:`stroke="${p}"`,
    hatch:`stroke="${accent}"`,guide:`stroke="${palette.bone}"`};
  const source=subjects[id].draw("plate-"+id);
  return source.replace('class="ww-engraving"','width="960" height="600"')
    .replace(/class="ww-engraving__(\w+)"/g,(_,name)=>{if(!styles[name])throw Error(name);return styles[name];})
    .replaceAll('stroke="currentColor"',`stroke="${ink}"`)
    .replace('</title>',`</title>\n<rect width="960" height="600" fill="${p}" stroke="none"/>\n`)
    .replaceAll('<g data-pass=', '\n<g data-pass=').replaceAll("</g>","</g>\n");
}
const folder=resolve(process.argv[2]||"materials");
const put=(p,data)=>writeFileSync(join(folder,p),data+"\n");
for(const sub of ["studies","symbols","guides"])mkdirSync(join(folder,sub),{recursive:true});
for(const id of ids){
  put("studies/"+id+"-paper.svg",svg(id,false));
  put("studies/"+id+"-reverse.svg",svg(id,true));
  for(const n of Object.keys(sizes).map(Number)){
    put(`symbols/${id}-${n}.svg`,symbol(id,n).replace('aria-hidden="true"','role="img" aria-label="'+subjects[id].title+'"'));
  }
}
for(const n of Object.keys(sizes).map(Number)){
  const inset=sizes[n].inset,size=n-2*inset;
  const grid=Array.from({length:n+1},(_,i)=>`M${i} 0V${n}M0 ${i}H${n}`).join("");
  put(`guides/board-${n}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="0 0 ${n} ${n}" fill="none" stroke="currentColor" stroke-width="${sizes[n].line}" stroke-linecap="butt" stroke-linejoin="round">
  <title>${n} px · ${sizes[n].line} px stroke · ${inset} px clear edge</title>
  <g id="guides" stroke="${palette.tidal}" stroke-width=".075">
    <path d="${grid}" stroke="${palette.bone}" stroke-width=".032"/>
    <rect x="${inset}" y="${inset}" width="${size}" height="${size}"/>
    <circle cx="${n/2}" cy="${n/2}" r="${size/2}"/>
    <path d="M0 ${n/2}H${n}M${n/2} 0V${n}"/>
  </g>
  <g id="art"></g>
</svg>`);
}
put("spec.json",JSON.stringify(library,null,2));
console.log("Exported 6 plates, 9 category studies and 3 guides.");
