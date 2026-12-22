import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {createHash} from "node:crypto";
export const file=name=>new URL(name,import.meta.url);
export const read=name=>readFileSync(file(name),"utf8").replace(/\r\n/g,"\n").trim();
export const root="../../../";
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
// This engine is the unmodified external-questionnaire asset already used by
// the type proofs. Standalone files never need the skill folder at runtime.
export const engine=read("../digital-01/review/engine.js");
export const logic=[engine,read("questions.js"),read("answers.js")].join("\n");
export const model=runInNewContext(logic+"\n({items,layers,byId,evaluate,label,answer,chosen,proposed,newDraft,recalculate,setMemo,updateChoice,summary,canReply,changes})");
