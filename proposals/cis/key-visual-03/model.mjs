import {runInNewContext} from "node:vm";
import {read} from "./graphics.mjs";
import {catalog,groups} from "./index.mjs";
export const engine=read("../digital-01/review/engine.js");
export const language=read("language.js");
export const logic=[engine,"const catalog="+JSON.stringify(catalog)+",groups="+JSON.stringify(groups)+";",read("questions.js"),read("answers.js"),read("direction.js")].join("\n");
export const model=runInNewContext(logic+"\n({items,byId,evaluate,newDraft,recalculate,setMemo,annotate,updateChoice,summary,canReply,changes,clearChoice,chosen,direction,phases})");
export const words=runInNewContext(language+"\n({descriptor,opening,duration,origin,claim})");
