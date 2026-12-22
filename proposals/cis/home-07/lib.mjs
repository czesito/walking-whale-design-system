import {readFileSync} from "node:fs";
export {btn,brand,mark,each,pad,icon,kicker,link,art,rule,faviconLink,read as prior} from "../home-06/lib.mjs";
export const read=f=>readFileSync(new URL(f,import.meta.url),"utf8").replaceAll("\r","").trim();
