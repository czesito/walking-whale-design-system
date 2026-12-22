import {writeFileSync,readFileSync,existsSync} from "node:fs";
import {checked,sheet} from "../../../tools/graphics/atlas.mjs";
import {data} from "../../../tools/graphics/offline.mjs";
import {model,logic} from "./model.mjs";
import {drawings,read} from "./graphics.mjs";
import {names,question,signature,routeKeys,stepKeys} from "./display.mjs";
const join=(items,f)=>items.map(f).join("\n");
const file=new URL("../ww-cis-key-visual-02.html",import.meta.url);
const fallback=(k,title)=>{
 const img=new URL("still-"+k+".webp",import.meta.url);
 const image=existsSync(img)?`<img class="ww-engraving" width="1100" height="660" src="${data("image/webp",readFileSync(img))}" alt="${title}">`:"";
 return `<h2>${title}</h2>${image}`;
};
const chunks={
 MARK:signature,SWITCH:routeKeys,STEPS:stepKeys,QUESTIONS:join(model.items,question),
 STATIC:[["wave","A　起浪"],["surface","A　海面閱讀"],["dive","A＋D　穿過水面"],["below","A＋D　水下閱讀"],["voice","C　對話形象小樣"]].map(pair=>fallback(...pair)).join("\n")+
 join(model.items,q=>`<h2>${q.title}</h2><p>${q.rows.map(r=>r[1]).join("、")}</p>`),
 CODE:[drawings,logic,"const settings="+names+";",read("player.js"),read("samples.js"),read("review.js")].join("\n")
};
const body=read("form.html").replace(/@@([A-Z]+)@@/g,(_,name)=>{
 if(!Object.hasOwn(chunks,name))throw Error(name);
 return chunks[name];
});
const favicon=data("image/png",readFileSync(new URL("../../../assets/icon/walking-whale-favicon-32.png",import.meta.url)));
const html=checked(sheet("Walking Whale　主視覺 02　水面之下",body).replace("</head>",`<link rel="icon" type="image/png" sizes="32x32" href="${favicon}">\n</head>`),"ww-cis-key-visual-02.html");
if(process.argv.includes("--check")){
 if(readFileSync(file,"utf8").replace(/\r\n/g,"\n")!==html)throw Error("Regenerate the questionnaire");
}else writeFileSync(file,html);
console.log("Key visual 02",model.items.length,"questions,",Buffer.byteLength(html),"bytes");
