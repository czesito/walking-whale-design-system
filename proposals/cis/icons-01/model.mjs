import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {engine} from "../language-01/catalog.mjs";
import {catalog} from "../../../tools/graphics/library.mjs";
export const read=file=>readFileSync(new URL(file,import.meta.url),"utf8").replace(/\r\n/g,"\n").trim();
export const comparisons=[["sort","list"],["expand","download"],["back","undo"],["open","share"],["copy","link"],["pen","edit"]];
export const words=Object.fromEntries(catalog.map(e=>[e.id,e.zh]));
export const logic=[
 engine,"const comparisons="+JSON.stringify(comparisons)+",words="+JSON.stringify(words)+";",read("questions.js"),read("answers.js")
].join("\n");
export const model=runInNewContext(logic+"\n({items,shapes,codes,byId,evaluate,label,priority,newDraft,recalculate,setMemo,updateChoice,summary,canReply,changes})");
