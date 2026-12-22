import {readFileSync} from "node:fs";
import {data,logos} from "../../../tools/graphics/offline.mjs";
import {icon,cap,each,pad,rule} from "../first-meeting-04/ui.mjs";
export {icon,cap,each,pad,rule};
export const read=f=>readFileSync(new URL(f,import.meta.url),"utf8").replaceAll("\r","").trim();
export const vis=s=>`<span class="ww-fw__visually">${s}</span>`;
export const btn=(s,attr="",cl="plain")=>`<button type="button" class="ww-hm__${cl}" ${attr}>${s}</button>`;
export const link=(s,to,attr="",cl="next")=>`<a class="ww-hm__${cl}" href="#${to}" ${attr}>${s}${icon()}</a>`;
export const kicker=(n,s)=>`<p class="ww-hm__cap"><span>${n}</span>${s}</p>`;
export const brand=(tone="abyss")=>`<img loading="eager" decoding="sync" class="ww-logo ww-logo--stacked" src="${logos[tone]}" alt="Walking Whale" width="220" height="74">`;
const skeleton=tone=>{
 const master=Buffer.from(logos[tone].split(",")[1],"base64").toString("utf8");
 const end=master.indexOf("</g>");
 if(end<1000)throw Error("Check the B5 × G3 master");
 return data("image/svg+xml",master.slice(0,end).replace(/viewBox="[^"]+" width="[^"]+" height="[^"]+"/,'viewBox="75 47 1406 376"')+"</g></g></svg>");
};
export const mark=(tone="abyss")=>`<img class="ww-hm__mark" src="${skeleton(tone)}" alt="Walking Whale" width="142" height="38" data-tone="${tone}">`;
export const art=[
 "const sea=(()=>{",
 "const master="+JSON.stringify(logos.abyss)+";",
 "const fragment="+JSON.stringify(read("../key-visual-03/light.frag"))+";",
 ...["ocean.js","profiles.js","depth.js"].map(k=>read("../key-visual-03/"+k)),
 read("calm.js"),read("guide.js"),
 "return {paint,sculpture,ready,identity,pen,get gl(){return usingLight;}};})();"
].join("\n");
export const favicon=data("image/png",readFileSync(new URL("../../../assets/icon/walking-whale-favicon-32.png",import.meta.url)));
export const faviconLink=`<link rel="icon" type="image/png" href="${favicon}">`;
