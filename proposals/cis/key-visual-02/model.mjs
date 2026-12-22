import {runInNewContext} from "node:vm";
import {read} from "./graphics.mjs";
export const engine=read("../digital-01/review/engine.js");
export const logic=[engine,read("questions.js"),read("answers.js")].join("\n");
export const model=runInNewContext(logic+"\n({items,routes,lights,cues,speeds,byId,evaluate,newDraft,recalculate,setMemo,updateChoice,summary,canReply,changes,clearChoice,chosen})");
