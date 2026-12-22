import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {studies,families,captions} from "./catalog.mjs";
export const read=file=>readFileSync(new URL(file,import.meta.url),"utf8").replace(/\r\n/g,"\n").trim();
export const engine=read("../digital-01/review/engine.js");
export const logic=[
 engine,"const {studies,families,captions}="+JSON.stringify({studies,families,captions})+";",
 read("questions.js"),read("answers.js")
].join("\n");
export const model=runInNewContext(logic+"\n({items,study,codes,byId,evaluate,label,possible,groups,chosen,priority,favicon,newDraft,recalculate,setMemo,updateChoice,summary,canReply,changes})");
