import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {title,question,short,sections} from "./chapters.mjs";
export const file=p=>new URL(p,import.meta.url);
export const raw=p=>readFileSync(file(p));
export const read=p=>raw(p).toString("utf8").replaceAll("\r","").trimEnd();
const catalog=sections.map((c,i)=>[c.id,String(i+1).padStart(2,"0")+"　"+c.name,c.note]);
const constant=(k,v)=>"const "+k+"="+JSON.stringify(v).replaceAll("<","\\u003c")+";";
export const engine=read("../digital-01/review/engine.js");
export const logic=[
  engine, constant("surveyTitle",title),constant("promptTitle",question),constant("editionCode",short),constant("catalog",catalog),
  read("choices.js"),
  read("answers.js")
].join("\n");
export const model=runInNewContext(logic+"\n({phases,items,byId,catalog,newDraft,recalculate,setMemo,updateChoice,clearChoice,reportText,evaluate,canReply,changes})");
