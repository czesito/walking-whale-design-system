import {read} from "../system-08/common.mjs";
import {pins,initial,matrix} from "./print.mjs";
export const local=k=>read("../plates-10/"+k);
export const script=(review=false)=>`
const edition=(()=>{
 const pinData=${JSON.stringify(pins)},initial=${initial};
 ${matrix.toString()}
 ${local("figure.js")}
 return openPrint(document.getElementById("proof"));
})();
${local("desk.js")}
const studio=proofDesk(document.getElementById("desk"));
${local("voices.js")}
const authors=listenToVoices(document.querySelector("[data-voices=craft]"),(mode,aim)=>{
 ${review?'visitPlate(mode,aim);':`recallReader();edition.view(mode,true,true);edition.detail(aim);
 const dest=document.querySelector('[data-tech="'+mode+'"]');
 dest.focus({preventScroll:true});
 document.getElementById("proof").scrollIntoView({block:"start",behavior:document.body.hasAttribute("data-paused")?"instant":"smooth"});`}
});
${review?'const partners=listenToVoices(document.querySelector("[data-voices=first]"));':""}
`;
