import {runInNewContext} from "node:vm";
import {readFileSync} from "node:fs";
export const read=f=>readFileSync(new URL(f,import.meta.url),"utf8").replaceAll("\r","").trim();
export const title="Walking Whale　客服怎麼出場 05";
export const logic=[
 read("../digital-01/review/engine.js"),
 'const catalog=[];',
 read("questions.js"),
 read("../key-visual-03/answers.js").replace("Walking Whale　品牌、主視覺與元件 03",title)
].join("\n");
export const model=runInNewContext(logic+"\n({items,byId,evaluate,newDraft,recalculate,setMemo,updateChoice,summary,canReply,changes,clearChoice,phases,sets,editions,combination})");
