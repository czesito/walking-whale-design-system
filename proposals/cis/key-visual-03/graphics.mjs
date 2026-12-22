import {readFileSync} from "node:fs";
import {logos} from "../../../tools/graphics/offline.mjs";
export const read=file=>readFileSync(new URL(file,import.meta.url),"utf8").replace(/\r\n/g,"\n").trim();
const glyph=(file)=>read("../../../assets/graphics/actions/"+file+".svg").match(/<path d="([^"]+)"/)[1];
export const drawings=[
 "const art=(()=>{",
 "const strokes="+JSON.stringify([glyph("forward-24"),glyph("confirm-16")])+";",
 "const master="+JSON.stringify(logos.abyss)+";",
 "const fragment="+JSON.stringify(read("light.frag"))+";",
 ...["language","ocean","profiles","depth","type","specimens"].map(name=>read(name+".js")),
 "return {specimen,paint,ready,project,identity,descriptor,claim,opening,duration,passage,origin,tokens,reading,usingLight:()=>usingLight};})();"
].join("\n");
