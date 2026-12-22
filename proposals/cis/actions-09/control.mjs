import {icon} from "../home-06/lib.mjs";
export const pen=`<span class="ww-action__lead" aria-hidden="true"><span></span><svg class="ww-action__join" width="42" height="24" viewBox="0 0 42 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M1 5C14 5 19 12 41 12M1 19C14 19 19 12 41 12" stroke-width="1.35"/></svg>${icon()}</span>`;
export const direction=(verb,attrs="",tag="button")=>`<${tag} ${tag==="button"?'type="button" ':''}class="ww-action" ${attrs}><span>${verb}</span>${pen}</${tag}>`;
export const confirm=(verb,attrs="")=>`<button type="button" class="ww-confirm" ${attrs}><span>${verb}</span><span class="ww-confirm__end" aria-hidden="true">${icon("confirm")}</span></button>`;
export const sendArrow=`<span aria-hidden="true" class="ww-dispatch__name">Send</span>${pen}`;
export const dispatch=(attr)=>`<button type="button" aria-label="Send message" class="ww-dispatch" ${attr} disabled>${sendArrow}</button>`;
export function dress(body){
 const advance=/<(button|a)([^>]*?)class="ww-hm__next"([^>]*)>([^<]+)<svg[^>]+>[\s\S]*?<\/svg><\/\1>/g;
 let count=0;
 const updated=body.replace(advance,(_,tag,props,more,verb)=>{
  count++;
  return `<${tag}${props}class="ww-hm__next ww-action"${more}><span>${verb.trim()}</span>${pen}</${tag}>`;
 });
 if(count!==13)throw Error("Check homepage actions: "+count);
 return updated
  .replace(/class="ww-hm__fly" ([^>]*)>[^]*?<\/button>/g,(_,attr)=>`class="ww-hm__fly ww-dispatch" ${attr}>${sendArrow}</button>`)
  .replaceAll('class="ww-hm__compose"','class="ww-hm__compose ww-writing"')
  .replaceAll('<a href="mailto:','<a class="ww-reference" href="mailto:');
}
