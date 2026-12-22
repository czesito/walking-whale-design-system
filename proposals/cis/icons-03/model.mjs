import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {studies,families,captions,menu} from "./catalog.mjs";
export const read=file=>readFileSync(new URL(file,import.meta.url),"utf8").replace(/\r\n/g,"\n").trim();
export const engine=read("../digital-01/review/engine.js");
export const logic=[
 engine,"const {studies,families,captions,menu}="+JSON.stringify({studies,families,captions,menu})+";",
 read("questions.js"),read("answers.js")
].join("\n");
export const model=runInNewContext(logic+"\n({items,menu,study,codes,byId,evaluate,label,possible,groups,chosen,priority,mixKeys,print,match,recipe,has,instance,newDraft,recalculate,setMemo,updateChoice,summary,canReply,changes})");
