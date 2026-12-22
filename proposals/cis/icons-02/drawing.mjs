// All studies use a 100-unit em square. Nothing in this folder replaces a brand asset.
import {readFileSync} from "node:fs";
import {drawMark} from "../icons-01/insignia.mjs";
const load=name=>readFileSync(new URL("../../../assets/"+name,import.meta.url),"utf8");
const master=load("source/walking-whale-logo.svg");
const glyph=master.match(/ d="(M-4\.817[^Z]+Z)/)[1];
// K0 is a historical source for the curl, independent of the shipping icon.
const legacy=readFileSync(new URL("../icons-01/reference/walking-whale-icon.svg",import.meta.url),"utf8");
const bones=master.match(/<path fill-rule="evenodd" d="([^"]+)/)[1].match(/M[^M]+/g);
const scroll=legacy.match(/<path d="([^"]+)/)[1].match(/M[^M]+/g);
if(bones.length!==32||scroll.length!==25)throw Error("Unexpected anatomy");
export const path=(...parts)=>parts.map(d=>`<path fill="currentColor" fill-rule="evenodd" d="${d}"/>`).join("");
export const group=(t,body)=>`<g transform="${t}">${body}</g>`;
export const current=(...ids)=>path(...ids.map(i=>bones[i]));
export const vintage=(...ids)=>path(...ids.map(i=>scroll[i]));
export const previous=(key,n)=>drawMark(key,n);
export const exactW=(x,y,w,h)=>group(`translate(${x} ${y}) scale(${w/164.998188} ${h/113.060016}) translate(90.48075096 -517.641496)`,path(glyph));
export const sizes=[16,32,64];
