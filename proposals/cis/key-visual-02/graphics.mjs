import {readFileSync} from "node:fs";
export const read=file=>readFileSync(new URL(file,import.meta.url),"utf8").replace(/\r\n/g,"\n").trim();
export const drawings=[
 "const art=(()=>{",
 "const fragment="+JSON.stringify(read("light.frag"))+";",
 ...["ocean","sounding","depth","letter","../key-visual-01/resonance"].map(name=>read(name+".js")),
 "return {paint,companion,identity,tokens,usingLight:()=>usingLight};})();"
].join("\n");
