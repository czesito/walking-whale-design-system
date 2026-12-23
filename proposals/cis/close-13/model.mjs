import {runInNewContext} from "node:vm";
import {read} from "./inventory.mjs";
export const logic=[read("../digital-01/review/engine.js"),read("choices.js"),read("../key-visual-03/answers.js").replace('"Walking Whale　品牌、主視覺與元件 03"',"reviewTitle")].join("\n");
export const model=runInNewContext(logic+"\n({items,byId,phases,reviewTitle,evaluate,newDraft,recalculate,updateChoice,setMemo,clearChoice,summary,reportText,changes})");
