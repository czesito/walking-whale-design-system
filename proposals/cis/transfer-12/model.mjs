import {runInNewContext} from "node:vm";
import {read} from "../system-08/common.mjs";
export const title="Walking Whale　側欄、轉介與共用系統 12";
export const engine=read("../digital-01/review/engine.js");
export const logic=[engine,"const catalog=[];",read("../transfer-12/questions.js"),read("../transfer-12/more.js"),
 read("../key-visual-03/answers.js").replace("Walking Whale　品牌、主視覺與元件 03",title)].join("\n");
export const model=runInNewContext(logic+"\n({items,phases,byId,evaluate,newDraft,recalculate,updateChoice,setMemo,summary,changes,clearChoice,canReply,combination,picks,variants,groups,families,topics,reportText})");
