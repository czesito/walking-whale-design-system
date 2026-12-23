import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {chapters,title,question} from "./chapters.mjs";
export const file=p=>new URL(p,import.meta.url);
export const raw=p=>readFileSync(file(p));
export const read=p=>raw(p).toString("utf8").replaceAll("\r","").trimEnd();
const catalog=chapters.map((c,i)=>[c.id,String(i+1).padStart(2,"0")+"　"+c.name,c.note]);
catalog.push(["scenes","情境中的判斷","遇到還沒有具體需求、最後一位和重複輸入時，我的做法。"]);
catalog.push(["edge","對內與對外","哪些話放在對外主張、品牌簽名、工作原則與內部用語。"]);
const constant=(k,v)=>"const "+k+"="+JSON.stringify(v).replaceAll("<","\\u003c")+";";
export const engine=read("../digital-01/review/engine.js");
export const logic=[
  engine, constant("surveyTitle",title),constant("promptTitle",question),constant("catalog",catalog),
  read("choices.js"),
  read("../key-visual-03/answers.js").replace('"Walking Whale　品牌、主視覺與元件 03"',"surveyTitle")
].join("\n");
export const model=runInNewContext(logic+"\n({phases,items,byId,catalog,newDraft,recalculate,setMemo,annotate,updateChoice,clearChoice,reportText,evaluate,canReply,changes})");
