import {readFileSync,writeFileSync} from "node:fs";
import {sheet,checked} from "../../../tools/graphics/atlas.mjs";
import {data} from "../../../tools/graphics/offline.mjs";
import {faviconLink,each} from "../home-06/lib.mjs";
export {each};
export const file=path=>new URL(path,import.meta.url);
export const read=path=>readFileSync(file(path),"utf8").replaceAll("\r","").trim();
export const system=read("../../../dist/ww.js");
export const sample=(name,lang="en")=>{
 const src=read("../../../components/"+name+"/"+name+".html");
 const block=src.split("<!-- sample-"+lang+" -->")[1]?.split("<!-- end-sample -->")[0];
 if(!block)throw Error("Missing "+name+" "+lang+" example");
 return block.trim();
};
export const mark=ink=>data("image/svg+xml",readFileSync(file("../../../assets/mark/walking-whale-navigation-"+ink+".svg")));
export function assemble(title,content,classes,name,lang="en"){
 const page=checked(sheet(title,content,classes,lang).replace("</head>",faviconLink+"\n</head>"),name);
 const target=file("../"+name);
 if(process.argv.includes("--check")){
  if(readFileSync(target,"utf8").replaceAll("\r","")!==page)throw Error("Rebuild "+name);
 }else writeFileSync(target,page);
 console.log(name,Buffer.byteLength(page),"bytes");
}
