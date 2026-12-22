import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
export {data,logos,faces,license,css} from "../../../tools/graphics/offline.mjs";
export const file=name=>new URL(name,import.meta.url);
export const read=name=>readFileSync(file(name),"utf8").replace(/\r\n/g,"\n").trim();
export const root="../../../";
// This engine is the unmodified external-questionnaire asset already used by
// the type proofs. Standalone files never need the skill folder at runtime.
export const engine=read("../digital-01/review/engine.js");
export const logic=[engine,read("questions.js"),read("answers.js")].join("\n");
export const model=runInNewContext(logic+"\n({items,layers,byId,evaluate,label,answer,chosen,proposed,newDraft,recalculate,setMemo,updateChoice,summary,canReply,changes})");
