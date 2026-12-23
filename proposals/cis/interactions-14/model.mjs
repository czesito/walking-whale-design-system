import {runInNewContext} from "node:vm";
import {read} from "./art.mjs";
export const logic=[read("../digital-01/review/engine.js"),read("questions.js"),read("../key-visual-03/answers.js").replace('"Walking Whale　品牌、主視覺與元件 03"',"surveyTitle")].join("\n");
export const model=runInNewContext(logic+"\n({phases,variants,items,byId,newDraft,recalculate,setMemo,updateChoice,clearChoice,reportText,evaluate,canReply,changes})");
