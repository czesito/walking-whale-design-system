import {read} from "../system-08/common.mjs";
import {mast,leaf} from "./reading.mjs";
import {copy} from "./story.mjs";
import {desk} from "./desk.mjs";
import {classes} from "./sessions.mjs";
export const local=id=>read("../reading-11/"+id);
const passages=Object.fromEntries(Object.entries(copy).map(([k,d])=>[k,{title:d.title,excerpt:d.excerpt,quote:d.quote,label:d.label}]));
export const book=`<div class="ww-book" id="fieldbook" lang="en" data-cover="c1" data-summary="k1" data-join="j1" data-toc="t1" data-meter="h1" data-quote="v1" data-notes="e1" data-share="f1">
 ${mast()}
 ${leaf(copy.case)}
 ${leaf(copy.essay)}
 ${desk}
 <footer class="ww-book__foot"><span>Walking Whale　/　Interface studies</span>
 <button type="button" class="ww-quiet" id="read-top">Back to top</button></footer>
</div>`;
export const behavior=(review=false)=>`const journal=(()=>{
 "use strict";
 const review=${review},root=document.getElementById("fieldbook");
 const q=(sel,node=root)=>node.querySelector(sel),all=(sel,node=root)=>Array.from(node.querySelectorAll(sel));
 const chosen=(n,on)=>n.setAttribute("aria-pressed",String(on));
 const classes=${JSON.stringify(classes)},passages=${JSON.stringify(passages)};
 ${local("desk.js")}
 ${local("reader.js")}
 return openBook();
})();`;
