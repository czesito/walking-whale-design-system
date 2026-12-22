import {runInNewContext} from "node:vm";
import {read} from "./common.mjs";
export const title="Walking Whale　插圖配色與共用元件 08";
export const engine=read("../digital-01/review/engine.js");
export const logic=[engine,"const catalog=[];",read("questions.js"),
 read("../key-visual-03/answers.js").replace("Walking Whale　品牌、主視覺與元件 03",title)].join("\n");
export const model=runInNewContext(logic+"\n({items,phases,byId,evaluate,newDraft,recalculate,updateChoice,setMemo,summary,changes,clearChoice,canReply,applied})");
