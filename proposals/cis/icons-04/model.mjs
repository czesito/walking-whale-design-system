import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {catalog} from "./catalog.mjs";
export const read=file=>readFileSync(new URL(file,import.meta.url),"utf8").replace(/\r\n/g,"\n").trim();
export const engine=read("../digital-01/review/engine.js");
export const logic=[
 engine,"const catalog="+JSON.stringify(catalog)+";",read("questions.js"),read("answers.js")
].join("\n");
export const model=runInNewContext(logic+"\n({items,byId,poses,details,print,proofOf,recipe,evaluate,newDraft,recalculate,setMemo,updateChoice,summary,canReply,changes,clearChoice})");
