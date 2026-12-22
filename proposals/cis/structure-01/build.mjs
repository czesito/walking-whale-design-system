// Assemble the field guide with the approved fonts, actual system CSS and inline art.
import {readFileSync,writeFileSync} from "node:fs";
import {validate,definedClasses} from "../../../scripts/validate-output.mjs";
import {lintText} from "../../../scripts/copy-lint.mjs";
import {subjects as things,ids,marked} from "./subjects.mjs";
import {symbol,sizes} from "./symbols.mjs";
const file=p=>new URL(p,import.meta.url);
const raw=p=>readFileSync(file(p));
const text=p=>raw(p).toString().replace(/\r\n/g,"\n").trim();
const root="../../../";
const uri=(type,data)=>"data:"+type+";base64,"+Buffer.from(data).toString("base64");
const fonts=text(root+"css/reading-fonts.css").replace(/url\("([^"]+)"\)/g,(_,name)=>
  'url("'+uri("font/"+name.split(".").at(-1),raw(root+"css/"+name))+'")');
const logo=JSON.parse(text(root+"assets/manifest.json"));
const notice=["LICENSE","TRADEMARKS.md",...["Marcellus","Libre","Inter","Mono"].map(n=>"assets/fonts/reading/"+n+"-OFL.txt")].map(s=>text(root+s)).join("\n\n");
const css=text(root+"dist/ww.css");
const chapters=[
  ["opening","起點"],
  ["columns","版面","GRID","一張圖，要給它多少位置？","先選讀者應該先看哪裡。主文、主圖和兩項比較各有一種比例。按上方「格線」可看到欄位，換一個外框寬度，觀察同一組圖文怎麼重排。"],
  ["spacing","留白","SPACE","空白也分層級","章名上方的距離是下方的三倍，讀者自然會把它和下一段讀在一起。這個關係也可以用在標籤、圖說和一整組資料上。"],
  ["plates","圖版","DRAWING","換一個領域，保留同一種畫法","書冊、瓷碗和電路板都有一處接合，決定它們如何運作。先找出那個位置，再畫輪廓、結構和明暗。切換圖層，看看哪一層最值得留。"],
  ["symbols","小圖形","SCALE","縮到一行字裡，還剩下什麼？","畫布變小，筆畫之間的空白也跟著消失。三種尺寸各畫一次，讓相鄰線條分得開。這裡試的是分類圖形，還沒有開始製作完整的操作圖示庫。"],
  ["component","元件","COMPONENT","把規則放進一張紀錄卡","一筆紀錄需要讓人看懂類別、內容與狀態。下方用相同結構換三筆內容。操作後，留意動詞、狀態和圖形如何一起變化。"],
  ["rules","使用規範","PRACTICE","下一位設計師從哪裡開始？","先選這個東西要傳遞什麼，再決定用幾欄、畫幾條線。下面把可以直接沿用的規則，和正式擴充前還要驗證的部分分開。"]
];
const pad=n=>String(n).padStart(2,"0");
const nav=chapters.map(([id,title],i)=>`<a href="#${id}">${pad(i+1)}　${title}</a>`).join("\n");
const heads=Object.fromEntries(chapters.slice(1).map(([id,zh,key,title,desc],i)=>
  ["HEAD_"+key,`<div class="ww-columns ww-columns--plate ww-plates__head">
    <div class="ww-columns__first ww-stack ww-stack--xs"><p class="ww-plates__index" lang="en">${pad(i+2)}　/　${key}</p>
    <h2 id="title-${id}">${title}</h2></div><p class="ww-columns__second">${desc}</p>
  </div>`]));
function keys(key,name,pairs,defaultValue=pairs[0][0]){
  return `<div class="ww-plates__keys" role="group" aria-label="${name}">${pairs.map(([v,title])=>
    `<button type="button" class="ww-plates__key" data-set="${key}" data-value="${v}" aria-pressed="${v===defaultValue}">${title}</button>`).join("")}</div>`;
}
const chooser=label=>keys("subject",label,ids.map(id=>[id,things[id].name]));
const each=fn=>ids.map(id=>fn(id,things[id])).join("\n");
const block=(id,body,cls="ww-stack",lang="en")=>`<div class="${cls}" lang="${lang}" data-art="${id}">${body}</div>`;
function plate(id,o){
  return `<figure class="ww-illustration" lang="en" data-art="${id}">
    <div class="ww-illustration__field">${marked(id)}</div>
    <div class="ww-illustration__legend" data-leaders>
      <ol class="ww-annot__legend">${o.markers.map(([, ,t,d])=>`<li><strong>${t}</strong><span>${d}</span></li>`).join("")}</ol>
    </div>
    <figcaption class="ww-illustration__caption"><span>Fig. ${o.no} / ${o.field}</span>${o.caption}</figcaption>
  </figure>`;
}
function record(id,o){
  return `<article data-art="${id}" class="ww-card ww-plates__record" lang="en">
    <div class="ww-plates__controls">
      <span class="ww-plates__control ww-plates__index">${symbol(id)} ${o.field}</span>
      <span class="ww-plates__status" role="status"><span data-flag aria-hidden="true">○</span><span data-verdict>To review</span></span>
    </div>
    <div class="ww-reading">
      <h3>${o.record}</h3>
      <div class="ww-prose"><p data-task>${o.prompt}</p></div>
    </div>
    <div class="ww-plates__controls ww-plates__aside">
      <span class="ww-plates__index">${o.meta}</span>
      <button class="ww-btn ww-btn--secondary ww-btn--sm" type="button" data-review="${id}" data-live hidden>Mark as reviewed</button>
    </div>
  </article>`;
}
const numeric=Object.keys(sizes).map(Number);
const family=`<div class="ww-columns ww-plates__family" lang="en">${each((id,o)=>
  `<figure class="ww-plates__relation">
    ${o.draw('family-'+id)}
    <figcaption class="ww-illustration__caption"><span>${o.no} / ${o.field}</span>${o.title}</figcaption>
    <div class="ww-plates__native">${numeric.map(n=>`<div class="ww-plates__specimen"><span>${symbol(id,n)}</span><span class="ww-plates__index">${n} px</span></div>`).join("")}</div>
  </figure>`)}</div>`;
const matrix=Object.fromEntries(ids.map(id=>[id,{note:things[id].why,action:things[id].action,prompt:things[id].prompt}]));
const parts={
  CSS:css,FONTS:uri("text/css",fonts),LOGO:uri("image/svg+xml",raw(root+"assets/"+logo.primary+"-abyss.svg")),LICENSES:notice,
  NAV:nav,BANDS:chapters.map((c,i)=>i?"<i></i>":'<i class="is-current"></i>').join(""),
  COVER:things.book.draw(),GRID_BOWL:things.bowl.draw("measure"),FAMILY:family,...heads,
  LAYOUT_KEYS:keys("arrange","圖文比例",[["text","主文優先"],["plate","主圖優先"],["pair","等量比較"]]),
  INK_KEYS:keys("ink","圖版顏色",[["two","紙色"],["dark","反白"],["single","單墨"]],"dark"),
  PASS_KEYS:keys("pass","線稿層次",[["outline","輪廓"],["structure","加結構"],["all","加明暗"]],"all"),
  SIZE_KEYS:keys("nominal","原寸",numeric.map(n=>[String(n),n+" px"]),"24"),
  PLATES:each(plate),SUBJECT_1:chooser("圖版題材"),SUBJECT_2:chooser("小圖題材"),SUBJECT_3:chooser("紀錄題材"),
  BIG_SYMBOLS:each((id,o)=>block(id,numeric.map(n=>`<div data-study="${n}"${n===24?'':' hidden'}>${symbol(id,n,256,true)}</div>`).join("")+
    `<span class="ww-plates__index">${o.title}</span>`,"ww-plates__board")),
  NATIVE_SYMBOLS:each((id,o)=>block(id,numeric.map(n=>`<div class="ww-plates__specimen" data-cell="${n}">
      <span>${symbol(id,n)}</span><span class="ww-plates__index">${n} px</span></div>`).join(""),"ww-plates__native")),
  COMPARE:each((id,o)=>block(id,`<div class="ww-plates__test"><span>${symbol(id,32,16)}</span><span>32 px 等比縮至 16 px</span></div>
      <div class="ww-plates__test"><span>${symbol(id,16)}</span><span>16 px 重新繪製</span></div>`,"ww-stack ww-stack--xs","zh-Hant")),
  RECORDS:each(record),BOOK_NOTE:things.book.why,
  SCRIPT:`const subjects=${JSON.stringify(matrix)}, sizes=${JSON.stringify(sizes)}, chapters=${JSON.stringify(chapters.map(v=>v.slice(0,2)))}, handout=${JSON.stringify(text("rules.txt"))};\n`+text("actions.js")
};
const assemble=template=>template.replace(/@@([A-Z_0-9]+)@@/g,(_,key)=>{
 if(!Object.hasOwn(parts,key))throw Error("missing "+key);
 return parts[key];
}).replace(/[ \t]+$/gm,"")+"\n";
const template=text("guide.html");
const html=assemble(template.replace("@@REST@@",()=>text("plates.html")));
const name="../ww-cis-structure-01.html";
const errors=[...validate(html,definedClasses(css),css),...lintText(name,html)];
if(errors.length)throw Error(JSON.stringify(errors.slice(0,20)));
if(process.argv.includes("--check")){
  if(text(name)!==html.trim())throw Error("Rebuild "+name);
}else writeFileSync(file(name),html);
console.log("Visual foundations",chapters.length,"chapters",Buffer.byteLength(html),"bytes");
if(process.argv.includes("--sheet")){
  const out=process.argv[process.argv.indexOf("--sheet")+1];
  if(!out)throw Error("Expected --sheet filename.html");
  const sheet=assemble(template.slice(0,template.indexOf("<body"))
    .replace('lang="zh-Hant"','lang="en"')
    .replace(/<title>.*<\/title>/,"<title>Walking Whale · From objects to symbols</title>")+text("sheet.html"));
  const issues=[...validate(sheet,definedClasses(css),css),...lintText(out,sheet)];
  if(issues.length)throw Error(JSON.stringify(issues));
  writeFileSync(out,sheet);
}
