import {surface} from "../../../patterns/waterline/surface.mjs";
import {work} from "./work.mjs";
import {table} from "./table.mjs";

const descriptions = [
  "A parts catalog, stock records and customer inquiries.",
  "Screening student design submissions for review.",
  "A digital ancestral hall for a family across generations."
];
export const shares = [
  {
    name:"walking-whale", type:"home", kicker:"Custom software &amp; AI",
    title:'We work with <em class="ww-em">people</em> before we work on systems',
    alt:"Walking Whale. A blue whale surfaces from navy curves in a conceptual AI illustration."
  },
  {
    name:"waterline", type:"night", kicker:"Taipei, Taiwan",
    title:"Custom software and AI",
    description:"Built with the people who use it.",
    alt:"Walking Whale. Custom software and AI, built with the people who use it. A pearl opening in dark blue waterlines."
  },
  ...work.map((entry,index)=>({
    name:entry.slug,type:"project",art:entry.art,
    kicker:`Selected work · 0${index+1}`, title:entry.name,description:descriptions[index],
    alt:entry.name+". "+descriptions[index]+" AI illustration. "+entry.alt
  })),
  {
    name:"a-table-for-six",type:"note",kicker:"Field notes · 01",title:"A table for six",
    description:"When does a booking assistant need a host?",
    alt:"A table for six. An illustrated fictional example about handing a booking from AI to a person."
  }
];
export function compose(item, square, {styles,type,logo,plate}) {
  const night = ["night","note"].includes(item.type);
  const theme = night ? " ww-waterline--night" : "";
  let art=surface({src:plate("whale")});
  if (item.type==="night") art=surface({opening:square?"square":true});
  if (item.type==="note") art=table("room",true);
  if (item.type==="project") art=`<img class="ww-waterline__object" src="${plate(item.art)}" alt="">${surface()}`;
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>${item.name} · Walking Whale</title>
${styles}
${type}
</head>
<body>
<main class="ww-waterline ww-waterline--${square?"square":"share"}${theme}" data-cover="${item.type}">
  <div class="ww-waterline__imprint">
    ${logo(night?"pearl":"abyss",false)}
    <p class="ww-kicker">${item.kicker}</p>
    <h1>${item.title}</h1>
    ${item.description?`<p class="ww-lede">${item.description}</p>`:""}
  </div>
  <div class="ww-waterline__art">${art}</div>
</main>
</body>
</html>`;
}
