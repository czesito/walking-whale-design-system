import {writeFileSync,readFileSync} from "node:fs";
import {checked,sheet} from "../../../tools/graphics/atlas.mjs";
import {data} from "../../../tools/graphics/offline.mjs";
import {catalogue} from "./catalogue.mjs";
import {model,logic,words} from "./model.mjs";
import {drawings,read} from "./graphics.mjs";
import {names,question,signature,instrument,stepKeys,reviewKeys,shortcuts} from "./display.mjs";
const join=(items,f)=>items.map(f).join("\n");
const file=new URL("../ww-cis-key-visual-03.html",import.meta.url);
const fallback=(k,title,dim=[1100,660])=>{
 const img=new URL("still-"+k+".webp",import.meta.url);
 const image=`<img class="ww-engraving" width="${dim[0]}" height="${dim[1]}" src="${data("image/webp",readFileSync(img))}" alt="${title}">`;
 return `<h2>${title}</h2>${image}`;
};
const alternatives={
 voice:["P1　"+words.opening.know,"P2　"+words.opening.together],
 promise:Object.values(words.duration),origin:Object.values(words.origin),
 principle:["Precision begins with listening."]
};
const paperChoices={
 cover:[["f2","F2　兩行大字"]],
 cut:[["l1","L1　眼前"],["l2","L2　浪肩"]],
 paper:[["r2","R2　淺水"]],
 action:[["solid","A1　實底",[372,96]],["rule","A2　引線",[372,96]]],
 entry:[["bound","B1　單張",[372,280]],["list","B2　書目",[372,280]]],
 input:[["frame","C1　框線",[372,219]],["line","C2　底線",[372,219]]]
};
const chunks={
 MARK:signature,PREVIEW:reviewKeys,SHORTCUTS:shortcuts,SWITCH:instrument,STEPS:stepKeys,QUESTIONS:join(model.items,question),
 STATIC:[["surface","公司封面"],["dive","沿線下潛"],["approach","理念"],["services","服務"],["partners","夥伴"]].map(pair=>fallback(...pair)).join("\n")+
 join(model.items,q=>`<h2>${q.title}</h2>${join(alternatives[q.id]||[],s=>`<p lang="en">${s}</p>`)}
 ${join(paperChoices[q.id]||[],pair=>fallback(...pair))}<p>${q.rows.map(r=>r[1]).join("、")}</p>`),
 CODE:[drawings,logic,"const settings="+names+";",read("player.js"),read("samples.js"),read("review.js")].join("\n")
};
const body=read("form.html").replace(/@@([A-Z]+)@@/g,(_,name)=>{
 if(!Object.hasOwn(chunks,name))throw Error(name);
 return chunks[name];
});
const favicon=data("image/png",readFileSync(new URL("../../../assets/icon/walking-whale-favicon-32.png",import.meta.url)));
const html=checked(sheet("Walking Whale　品牌、主視覺與元件 03",body).replace("</head>",`<link rel="icon" type="image/png" sizes="32x32" href="${favicon}">\n</head>`),"ww-cis-key-visual-03.html");
const appendix=new URL("catalogue.md",import.meta.url);
if(process.argv.includes("--check")){
 if(readFileSync(appendix,"utf8").replace(/\r\n/g,"\n")!==catalogue)throw Error("Regenerate the inventory");
 if(readFileSync(file,"utf8").replace(/\r\n/g,"\n")!==html)throw Error("Regenerate the questionnaire");
}else{
 writeFileSync(appendix,catalogue);
 writeFileSync(file,html);
}
console.log("Key visual 03",model.items.length,"questions,",Buffer.byteLength(html),"bytes");
