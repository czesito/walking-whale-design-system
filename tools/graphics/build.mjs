import {existsSync,mkdirSync,writeFileSync,readFileSync,readdirSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {dirname,join,relative,sep} from "node:path";
import assert from "node:assert/strict";
import {bundle,catalog,dimensions} from "./library.mjs";
import {atlas} from "./atlas.mjs";

const root=fileURLToPath(new URL("../../assets/graphics/",import.meta.url));
const files=bundle();
assert.equal(new Set(catalog.map(e=>e.id)).size,catalog.length);
assert.equal(files.size,catalog.length*dimensions.length+18+2);
const check=process.argv.includes("--check");
for(const [name,content] of files){
  const path=join(root,name),data=content.trimEnd()+"\n";
  assert(!/undefined|NaN|Infinity|<script|<image|\shref=/.test(data),name);
  if(check){
    if(!existsSync(path)||readFileSync(path,"utf8").replace(/\r\n/g,"\n")!==data)
      throw Error("Run node tools/graphics/build.mjs to refresh "+name);
  }else{
    mkdirSync(dirname(path),{recursive:true});
    writeFileSync(path,data);
  }
}
for(const dir of ["actions","categories","illustrations"]){
  for(const filename of readdirSync(join(root,dir))){
    const name=relative(root,join(root,dir,filename)).split(sep).join("/");
    if(filename.endsWith(".svg")&&!files.has(name))throw Error("Unlisted artwork "+name);
  }
}
const sample=fileURLToPath(new URL("../../specimens/graphics.html",import.meta.url));
const html=atlas();
if(check){
  if(!existsSync(sample)||readFileSync(sample,"utf8").replace(/\r\n/g,"\n")!==html)throw Error("Run node tools/graphics/build.mjs to refresh graphics.html");
}else writeFileSync(sample,html);
console.log("graphics:",check?"verified":"built",catalog.length,"symbols ×",dimensions.length,"sizes, 18 framed plates, sprite, manifest and atlas");
