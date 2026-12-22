import {writeFileSync,readFileSync,existsSync} from "node:fs";
import {checked,sheet} from "../../../tools/graphics/atlas.mjs";
import {data} from "../../../tools/graphics/offline.mjs";
import {model,logic,graphics,read} from "./model.mjs";
import {concepts,question,signature,lab} from "./display.mjs";
const join=(items,f)=>items.map(f).join("\n");
const file=new URL("../ww-cis-key-visual-01.html",import.meta.url);
const fallback=k=>{
 const img=new URL("still-"+k+".webp",import.meta.url);
 const image=existsSync(img)?`<img class="ww-engraving" width="1000" height="563" src="${data("image/webp",readFileSync(img))}" alt="${model.stills[k]}">`:"";
 return `<h2>${model.familyName(k)}</h2>${image}<p>${JSON.parse(concepts)[k][1]}</p>`;
};
const chunks={
 MARK:signature,LAB:lab,QUESTIONS:join(model.items,question),
 STATIC:join(model.families,fallback)+join(model.items,q=>`<h2>${q.title}</h2><p>${q.rows.map(r=>r[1]).join("、")}</p>`),
 CODE:[logic,"const visual=(()=>{",graphics,"return {render,pose,rests,performancePoint,positionName};})();","const {pose,rests,performancePoint,positionName}=visual;",
   "const concepts="+concepts+";",read("studio.js"),read("proof.js"),read("review.js")].join("\n")
};
const body=read("form.html").replace(/@@([A-Z]+)@@/g,(_,name)=>{
 if(!Object.hasOwn(chunks,name))throw Error(name);
 return chunks[name];
});
const favicon=data("image/png",readFileSync(new URL("../../../assets/icon/walking-whale-favicon-32.png",import.meta.url)));
const html=checked(sheet("Walking Whale　主視覺 01　玩與讀",body).replace("</head>",`<link rel="icon" type="image/png" sizes="32x32" href="${favicon}">\n</head>`),"ww-cis-key-visual-01.html");
if(process.argv.includes("--check")){
 if(readFileSync(file,"utf8").replace(/\r\n/g,"\n")!==html)throw Error("Regenerate the proof");
}else writeFileSync(file,html);
console.log("Key visual 01",model.items.length,"questions,",Buffer.byteLength(html),"bytes");
