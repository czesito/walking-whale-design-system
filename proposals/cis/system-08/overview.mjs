// Temporary file for the printed overview. The same SVG drawings and pigment
// selectors drive the draggable, magnifiable artwork in the interview.
import {writeFileSync} from "node:fs";
import {sheet} from "../../../tools/graphics/atlas.mjs";
import {brand,each} from "../home-06/lib.mjs";
import {ocean,operations,creatures,signs,weave,colors} from "./plates.mjs";

const scene=`<div class="ww-lens__icons">${each(signs,shape=>`<span>${shape}</span>`)}</div>${weave}`;
function print(label,kind,object,src,stock="mist"){
 return `<section class="strip ${object}">
   ${label?`<h2>${label}</h2>`:""}
   <div class="cols">${each(colors,([key])=>`<div class="ww-pigment" data-plate="${kind}" data-object="${object}" data-view="1" data-ink="${key}" data-stock="${stock}">${src}</div>`)}</div>
 </section>`;
}
const content=`<main>
 <header>
  <div>
   <p>08　 /　 Walking Whale　 ·　 Visual identity</p>
   <h1>Illustration <em>proofs</em></h1>
  </div>
  <div class="ww-logo-slot">${brand()}</div>
 </header>
 <div class="cols recipes ww-lens">
  ${each(colors,([key,,name])=>`<div data-try="${key}">
    <div><b>${key.toUpperCase()}</b><span class="ww-lens__inks"><i></i><i></i><i></i></span></div>
    <h3>${name}</h3>
  </div>`)}
 </div>
 ${print("02　 Services","sea","sea",ocean,"deep")}
 ${print("03　 First meeting","scene","scene",scene)}
 ${print("04　 Selected projects","work","floor",operations.find(r=>r.key==="floor").svg,"paper")}
 ${print("05　 Our people","fauna","whale",creatures[4])}
 ${print("","fauna","ray",creatures[0])}
 ${print("","fauna","fish",creatures[2])}
 <footer><p>Walking Whale　 /　 Palette study</p><span>Services &amp; first meeting　P2　　 Projects　P1　　 People　P3</span></footer>
</main>`;
const styles=`<style>
 body.ww-fieldwork{min-width:1600px}
 main{margin:0 68px;padding:54px 0 50px}
 header,footer,.recipes>div>div{display:flex;justify-content:space-between;align-items:center}
 header{border-bottom:1px solid var(--hair);padding-bottom:28px}
 header .ww-logo-slot{margin-right:-24px}
 main header h1{font:400 74px/1.1 var(--display);letter-spacing:-.01em;margin-top:12px}
 main header h1 em{font:inherit;color:var(--sea)}
 main header p,main footer p,main .strip h2{font:400 16px/1.5 var(--serial);color:var(--sea);letter-spacing:.115em;text-transform:uppercase}
 .cols{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:13px}
 .recipes{margin:32px 0 28px}
 .recipes>div{padding:0 6px 21px 0;border-bottom:1px solid var(--hair)}
 .recipes .ww-lens__inks{width:86px;height:9px}
 main .recipes b{font:400 20px/1.3 var(--serial);letter-spacing:.055em;color:var(--sea)}
 main .recipes h3{font:400 31px/1.18 var(--display);margin-top:8px}
 main .strip h2{margin:22px 0 9px}
 .strip+.strip{margin-top:12px}
 .strip .ww-pigment{padding:12px;display:grid;align-items:center}
 .strip .ww-print{overflow:visible}
 .strip .ww-lens__icons{border:none}
 .strip .ww-lens__icons span{padding:10px 0;display:grid;gap:0}
 .strip .ww-lens__icons svg{width:62%}
 .strip .ww-lens__icons+.ww-print{margin:12px auto 2px;width:94%}
 .strip.floor .ww-pigment{padding:23px 18px}
 .strip.ray svg,.strip.fish svg{height:149px}
 .strip.whale svg{height:146px}
 footer{margin-top:32px;padding-top:23px;border-top:1px solid var(--hair)}
 main footer span{font:400 17px/1.5 var(--ui);color:var(--sea)}
</style>`;
writeFileSync(process.argv[2],sheet("Illustration proofs",content,"ww-fieldwork","en").replace("</head>",styles+"</head>"));
