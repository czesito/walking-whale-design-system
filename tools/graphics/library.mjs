import {catalog,dimensions,optical,draw,groups} from "./drawing.mjs";
import {graphic} from "./reference/framing.mjs";
import {ids,names} from "./reference/drawing.mjs";
import {flatten,readJSON,resolve} from "../../scripts/lib.mjs";
import {notes} from "./notes.mjs";
export {catalog,dimensions,optical,groups};
const tokens=flatten(readJSON(new URL("../../tokens/tokens.json",import.meta.url)));
const palette=Object.fromEntries(["abyss","pearl","tidal","surface","bone"].map(k=>[k,resolve("color."+k,tokens).value]));
export const frames={whole:"a",waterline:"b",detail:"c"};
export const images=ids;
export const get=id=>catalog.find(entry=>entry.id===id);
const attrs=n=>`fill="none" stroke="currentColor" stroke-width="${optical[n].line}" stroke-linecap="butt" stroke-linejoin="round"`;
export function svg(id,n,inline=false){
  const d=draw(id,n),e=get(id);
  const role=inline?'aria-hidden="true"':`role="img" aria-label="${e.en}"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" width="${n}" height="${n}" ${attrs(n)} ${role} focusable="false">${d}</svg>`;
}
export const filename=(entry,n)=>`${entry.role==="U2"?"actions":"categories"}/${entry.id}-${n}.svg`;
export const spriteId=(id,n)=>`ww-${id}-${n}`;
export function symbol(entry,n){
  return `<symbol id="${spriteId(entry.id,n)}" viewBox="0 0 ${n} ${n}"><g ${attrs(n)}>${draw(entry.id,n)}</g></symbol>`;
}
export function plate(id,frame,ground){
  if(!ids.includes(id)||!Object.hasOwn(frames,frame)||!["pearl","abyss"].includes(ground))throw Error("Choose subject, framing and ground");
  const stock=palette[ground],ink=palette[ground==="pearl"?"abyss":"pearl"];
  const tint=palette[ground==="pearl"?"tidal":"surface"];
  const style={stock:`fill="${stock}"`,solid:`fill="${ink}"`,ink:`fill="${tint}"`,
    cut:`stroke="${stock}"`,hatch:`stroke="${tint}"`,guide:`stroke="${palette.bone}"`};
  const svg=graphic(id,"b",frames[frame],names[id],true);
  return svg.replace('class="ww-engraving"','width="960" height="600"')
    .replace(/class="ww-engraving__(\w+)"/g,(_,code)=>{
      if(!style[code])throw Error(code);
      return style[code];
    }).replaceAll('stroke="currentColor"',`stroke="${ink}"`)
    .replace('</title>',`</title>\n<rect width="960" height="600" fill="${stock}" stroke="none"/>\n`)
    .replaceAll("</g>","</g>\n");
}
export const spec={
 version:1,decision:"DR-024",
 codes:{illustration:"P2",framing:"contextual",category:"M2",action:"U2"},
 sizes:optical,linejoin:"round",linecap:"butt",minTarget:44,
 groups:groups.map(([id,en,zh])=>({id,en,zh})),
 entries:catalog.map(e=>{
   const [compare,note]=notes[e.id]||[];
   if(!note||!get(compare)||compare===e.id)throw Error("Missing drawing notes for "+e.id);
   return {...e,compare,note,files:Object.fromEntries(dimensions.map(n=>[n,filename(e,n)]))};
 }),
 illustrations:ids.flatMap(id=>Object.keys(frames).flatMap(frame=>["pearl","abyss"].map(ground=>({
   id,frame,ground,file:`illustrations/${id}-${frame}-${ground}.svg`
 }))))
};
export function bundle(){
 const out=new Map(),symbols=[];
 for(const e of catalog)for(const n of dimensions){
   out.set(filename(e,n),svg(e.id,n));
   symbols.push(symbol(e,n));
 }
 out.set("symbols.svg",`<svg xmlns="http://www.w3.org/2000/svg">\n${symbols.join("\n")}\n</svg>`);
 for(const f of spec.illustrations)out.set(f.file,plate(f.id,f.frame,f.ground));
 out.set("manifest.json",JSON.stringify(spec,null,2));
 return out;
}
