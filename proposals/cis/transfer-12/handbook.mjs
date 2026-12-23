import {readFileSync,writeFileSync} from "node:fs";
import {catalogue} from "./inventory.mjs";
import {pad} from "./common.mjs";
const root="../../../";
const labels={Use:"Adopted rule",Base:"Base example",Move:"Migration",Study:"Under review"};
const blocks=["# Walking Whale　Component guide",
 "",
 "[Open the interactive guide](../ww-cis-edition-12.html#manual) · [Decisions](../../../decisions/README.md) · [Round 12](README.md)","",
 "The manifest contains 33 components and 11 patterns. The previous inventory covered 41 entries. Project metadata, Story switcher and Chapter navigation came later.","",
 "An adopted rule applies to the task named in the entry. A base example is an existing starting point. Migration identifies the preferred replacement for a specific use. Under review marks an open question. Historical captures are for comparison only.","",
 "The English edition offers search by task, English or Chinese name, file name and decision number. Under Guide, select a row to compare its specimen, earlier reference and markup. Static specimens illustrate a usage pattern. The host application supplies actions, business data and recovery.","",
 "Use `css/reading-fonts.css` and `dist/ww.css` with `lang=\"en\"`. Include `dist/ww.js` after the markup. Keep IDs unique. See [the accepted reader and list rules](../../../decisions/DR-031-reading-and-registers.md) and [the edition assembly](edition.mjs) for the interactive example.",""];
for(const task of new Set(catalogue.map(d=>d.task))){
 blocks.push("## "+task,"","| Part | Use | Check before reusing | Source |","| --- | --- | --- | --- |");
 for(const [i,d] of catalogue.entries()){
  if(d.task!==task)continue;
  const link=(label,path)=>"["+label+"]("+root+path+")";
  const src=[link("HTML",d.path),link(d.dr,"decisions/"+d.doc)];
  if(d.original!==d.path)src.push(link("Prior component",d.original));
  if(d.oldPath)src.push(link("Earlier image",d.oldPath));
  const part=pad(i)+"　"+d.title+"<br>"+labels[d.status];
  blocks.push("| "+part+" | **"+d.verb+"**<br>"+d.rule+" | "+d.avoid+" "+d.change+" | "+src.join(" · ")+" |");
 }
 blocks.push("");
}
const doc=blocks.join("\n");
const path=new URL("./handbook.md",import.meta.url);
if(process.argv.includes("--check")){
 if(readFileSync(path,"utf8").replaceAll("\r","")!==doc)throw Error("Regenerate the component guide.");
}else writeFileSync(path,doc);
