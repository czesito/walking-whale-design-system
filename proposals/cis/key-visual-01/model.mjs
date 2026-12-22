import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
export const read=file=>readFileSync(new URL(file,import.meta.url),"utf8").replace(/\r\n/g,"\n").trim();
export const engine=read("../digital-01/review/engine.js");
export const logic=[engine,read("questions.js"),read("answers.js")].join("\n");
export const model=runInNewContext(logic+"\n({items,byId,actions,names,stills,cuts,codes,families,familyName,inMotion,onPaper,shortlist,evaluate,newDraft,recalculate,setMemo,updateChoice,summary,canReply,changes,clearChoice})");
export const graphics=[
 "const fragment="+JSON.stringify(read("light.frag"))+";",
 ...["ground","swell","passage","resonance","light","gestures"].map(k=>read(k+".js"))
].join("\n");
