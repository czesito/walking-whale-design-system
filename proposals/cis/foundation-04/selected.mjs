// Freeze the precise paths that were shown in proof 03. There is no new
// shaping, re-kerning, automatic tracing or resampling in this proof.
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const source=readFileSync(new URL("../ww-cis-foundations-03.html",import.meta.url),"utf8").replace(/\r\n/g,"\n").trim();
if(createHash("sha256").update(source).digest("hex")!=="688e154e5cb18149feaab48507b96f8135ec310c1f40aec70322bbb7abba5f60")
  throw Error("Compare the original proof against commit 8dd23a9 before rebuilding.");
const line=id=>source.split("\n").find(s=>s.includes('id="'+id+'"'));
const letters=Array.from({length:12},(_,i)=>line("letter-"+i));
const row=line("row-B5G3");
if(!row.includes("scale(1.08)")||(row.match(/#letter-/g)||[]).length!==12)throw Error("Missing selected lettering");
export const groups=[line("whale"),...letters,row,line("mark-B5G3")].join("\n");
export const width=1736.358849, height=515.3263+1.08*(622.1552-515.3263)-49.38277;
export const origin=[777.698673-width/2,49.38277];
export const geometry={width,height,origin};
export const title="Walking Whale · B5 × G3";
export function plate(w,box,mode,rail=false,staticMode=false){
  const h=Math.ceil(w*.47);
  const ratio=box/width, x=(w-box)/2, y=(h-height*ratio)/2;
  const [ink,paper]=mode==="night"?["paper","abyss"]:["abyss","paper"];
  const color=key=>mode==="black"?(key==="abyss"?'fill="black" color="black"':'fill="white"'):
    'class="ww-waterline__'+key+'" fill="currentColor"';
  const guide=rail?`<path d="M${w*.04} ${y}H${w*.96}" stroke="currentColor" opacity=".47" stroke-width=".75"/>`:"";
  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Walking Whale, B5 G3" lang="en" viewBox="0 0 ${w} ${h}" width="100%" ${staticMode?'class="ww-folio__media"':'height="'+h+'"'}><title>${title}</title>
<rect width="100%" height="100%" ${color(paper)}/>
<g ${color(ink)}>${guide}<g transform="translate(${x} ${y}) scale(${ratio}) translate(${-origin[0]} ${-origin[1]})"><use href="#whale"/><use href="#row-B5G3"/></g></g></svg>`;
}
