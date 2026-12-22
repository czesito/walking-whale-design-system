// Build a self-contained, selectable HTML reading proof from the chosen settings.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {validate,definedClasses} from "../../../scripts/validate-output.mjs";
import {tools as previous,engine} from "../typography-01/catalog.mjs";
const root="../../../";
const url=p=>new URL(p,import.meta.url);
const read=p=>readFileSync(url(p),"utf8").replace(/\r\n/g,"\n").trim();
const uri=(type,bytes)=>"data:"+type+";base64,"+Buffer.from(bytes).toString("base64");
const source=JSON.parse(read("choices.json"));
const {source:round,...cfg}=source;
const {items,sections,evaluate,makeChoices,shortSpec}=previous;
const state=evaluate(cfg);
assert.equal(round,"ww-en-typography-01");
assert.equal(items.length,25);
assert.equal(state.answered.length,25);
assert.equal(makeChoices(evaluate,cfg).temporary.length,0);
assert.equal(Object.keys(cfg).length,25);
const codes=items.map(q=>q.options.find(o=>o.id===cfg[q.id]).code);
assert.equal(codes.join(""),"BBBBBBCBBBBBBBBBBBCBBBBAB");
const labels={
  opening:"標誌與扉頁大字",heads:"標題層級與換行",prose:"正文、欄寬與段落",
  lead:"導言和章節留白",quote:"題記、引句和段首小標",notes:"圖說、圖號與日期",
  widths:"窄版、中版和寬版的銜接",other:"其他位置",unsure:"還沒想好要調哪裡"
};
const choices=sections.map((name,i)=>{
  const group=items.map((q,j)=>q.group===i?
    `<div class="ww-stack ww-stack--xs"><strong class="ww-ui">${String(j+1).padStart(2,"0")}　${q.name}</strong><span class="ww-sm">${shortSpec(q,cfg)}</span></div>`:"").filter(Boolean);
  return `<details data-group="${i}"><summary class="ww-ui">${name}　${group.length} 項</summary>
    <div class="ww-stack ww-stack--sm">${group.join('\n')}<hr class="ww-divider"></div>
  </details>`;
}).join("\n");
const notices=["Marcellus","Libre","Mono","Inter"].map(s=>read(root+"assets/fonts/reading/"+s+"-OFL.txt")).join("\n\n");
const fonts=read(root+"css/reading-fonts.css").replace(/url\("([^"]+)"\)/g,(_,name)=>
  'url("'+uri("font/"+name.split(".").at(-1),readFileSync(url(root+"css/"+name)))+'")');
assert.equal(fonts.match(/data:font\//g).length,5);
const master=JSON.parse(read(root+"assets/manifest.json")).primary;
const logos=Object.fromEntries(["abyss","pearl"].map(ink=>[ink,
  uri("image/svg+xml",readFileSync(url(root+"assets/"+master+"-"+ink+".svg"))) ]));
const css=read(root+"dist/ww.css");
const parts={
  CSS:css,ENGINE:engine,FONTS:uri("text/css",fonts),LICENSES:notices,LOGOS:JSON.stringify(logos),
  ARTICLE:read("reading.html").replace("@@LOGO@@",logos.abyss),
  CHOICES:choices,LABELS:JSON.stringify(labels),ACTIONS:read("actions.js"),
  AREAS:Object.entries(labels).map(([k,label])=>
    `<label class="ww-check"><input type="checkbox" name="areas" value="${k}" autocomplete="off"><span>${label}</span></label>`).join("\n")
};
const html=read("form.html").replace(/@@([A-Z]+)@@/g,(_,k)=>parts[k]??(()=>{throw Error(k)})()).replace(/[ \t]+$/gm,"")+"\n";
assert.ok(!/@@[A-Z]+@@/.test(html));
assert.deepEqual(validate(html,definedClasses(css),css),[]);
const target="../ww-en-typography-02.html";
if(process.argv.includes("--check"))assert.ok(html.trim()===read(target),"rebuild "+target);
else writeFileSync(url(target),html);
console.log("English reading proof",codes.join(""),Buffer.byteLength(html),"bytes");
