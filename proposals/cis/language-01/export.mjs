// Export only to a caller-supplied study directory, never to the icon library.
import {mkdirSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {ids,styles} from "../../../tools/graphics/reference/drawing.mjs";
import {actions,glyph,sizes} from "../../../tools/graphics/reference/marks.mjs";
const out=process.argv[2];
if(!out)throw Error("Specify a scratch folder for the study files.");
mkdirSync(join(out,"symbols"),{recursive:true});
for(const id of ids.concat(actions))for(const v of styles)for(const n of [16,24,32]){
  writeFileSync(join(out,"symbols",[id,v,n].join("-")+".svg"),glyph(id,n,v)+"\n");
}
const spec={status:"study",studies:{glyphs:{sizes,linecap:"butt",linejoin:"round"}}};
writeFileSync(join(out,"spec.json"),JSON.stringify(spec,null,2)+"\n");
