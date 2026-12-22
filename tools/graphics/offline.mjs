// Shared offline assets. Loading the library must not load a questionnaire.
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const file=name=>new URL(name,import.meta.url);
const read=name=>readFileSync(file(name),"utf8").replace(/\r\n/g,"\n").trim();
const root="../../";
export const data=(kind,bytes)=>"data:"+kind+";base64,"+Buffer.from(bytes).toString("base64");
export const css=read(root+"dist/ww.css");
const fonts=read(root+"css/reading-fonts.css").replace(/url\("([^"]+)"\)/g,(_,p)=>
  'url("'+data("font/"+p.split(".").at(-1),readFileSync(file(root+"css/"+p)))+'")');
export const faces=data("text/css",fonts);
export const license=["LICENSE","TRADEMARKS.md",...["Inter","Marcellus","Libre","Mono"].map(s=>"assets/fonts/reading/"+s+"-OFL.txt")].map(k=>read(root+k)).join("\n\n");
const manifest=JSON.parse(read(root+"assets/manifest.json"));
const spec=manifest.spec.stacked;
if(spec.spacing!=="B5 × G3"||spec.version!==2||
  createHash("sha256").update(readFileSync(file(root+"assets/"+spec.source))).digest("hex")!==spec.sha256)throw Error("Unexpected master logo");
export const logos=Object.fromEntries(["abyss","pearl"].map(t=>[t,data("image/svg+xml",readFileSync(file(root+"assets/"+manifest.primary+"-"+t+".svg")))]));
