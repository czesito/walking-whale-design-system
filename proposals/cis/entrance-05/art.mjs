import {read} from "./model.mjs";
import {logos} from "../../../tools/graphics/offline.mjs";
// L1 and R1 remain one continuous projection. The input reserves the same
// quiet area as other DOM material. The guide shares the ocean's ink.
export const art=[
 "const sea=(()=>{",
 "const master="+JSON.stringify(logos.abyss)+";",
 "const fragment="+JSON.stringify(read("../key-visual-03/light.frag"))+";",
 ...["ocean.js","profiles.js","depth.js"].map(k=>read("../key-visual-03/"+k)),
 read("../first-meeting-04/shelter.js"),
 read("sculpture.js"),
 "return {paint,sculpture,ready,identity,get gl(){return usingLight;}};})();"
].join("\n");
