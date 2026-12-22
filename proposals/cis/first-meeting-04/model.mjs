import {runInNewContext} from "node:vm";
import {read} from "./ui.mjs";
import {records} from "./register.mjs";
export const engine=read("../digital-01/review/engine.js");
const catalog=records.map(r=>[r.key,r.label]);
export const logic=[
 engine,"const catalog="+JSON.stringify(catalog)+";",
 read("questions.js"),
 read("../key-visual-03/answers.js").replace("Walking Whale　品牌、主視覺與元件 03","Walking Whale　從第一句開始 04")
].join("\n");
export const model=runInNewContext(logic+"\n({items,byId,evaluate,newDraft,recalculate,setMemo,annotate,updateChoice,summary,canReply,changes,clearChoice,phases})");
