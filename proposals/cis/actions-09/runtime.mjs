import {read as home} from "../home-06/lib.mjs";
import {read} from "../system-08/common.mjs";
import {initial,alternative,excerpts} from "./index.mjs";
const local=k=>read("../actions-09/"+k);
export const script=(hasContact=false)=>`
const tapeSettings=${JSON.stringify({initial,alternative,excerpts:excerpts.map(e=>e[0])})};
${local("reader.js")}
${hasContact?`const engrave=(()=>{
 ${home("../key-visual-03/ocean.js").split("function gradient")[0]}
 const S=tokens,tint=blend;
 ${home("guide.js")}
 return sculpture;
})();
${local("contact.js")}`:""}
`;
