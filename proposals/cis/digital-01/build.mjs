// node proposals/cis/digital-01/build.mjs after the regular npm run build.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";
import { definedClasses, validate } from "../../../scripts/validate-output.mjs";
import { surface, playback, signature } from "../../../patterns/waterline/surface.mjs";
import { group, stories } from "./work.mjs";
import { table } from "./table.mjs";
import { shares, compose } from "./share.mjs";
import { guide } from "./guide.mjs";
const here = dirname(fileURLToPath(import.meta.url));
const file = path => resolve(here, path);
const read = path => readFileSync(file(path), "utf8").replace(/\r\n/g, "\n").trim();
const data = (path, type) => "data:" + type + ";base64," + readFileSync(file(path)).toString("base64");
const system = read("../../../dist/ww.css");
const classes = definedClasses(system);
const fonts = [
  ["Cormorant Garamond", "cormorant-500", 500],
  ["Cormorant Garamond", "cormorant-500i", 500, "italic"],
  ["Cormorant Garamond", "cormorant-600", 600],
  ["Source Serif 4", "source-400", 400],
  ["Inter", "inter-400", 400],
  ["Inter", "inter-600", 600],
  ["IBM Plex Mono", "plex-400", 400]
];
const license = ["Garamond","Source","Inter","Mono"].map(name => read("fonts/"+name+"-OFL.txt")).join("\n\n");
const faces = fonts.map(([name, font, weight, style="normal"]) => [name,data("fonts/"+font+".woff2","font/woff2"),weight,style]);
const type = `<script type="text/plain" id="font-licenses">\n${license}\n</script>
<script>
if (window.FontFace && document.fonts) {
  for (const [name, url, weight, style] of ${JSON.stringify(faces)}) {
    const font = new FontFace(name, "url("+url+")", {weight: String(weight), style});
    document.fonts.add(font);
    font.load().catch(() => document.fonts.delete(font));
  }
}
</script>`;
const logo = (ink="abyss", small=true) => `<img class="ww-logo ww-logo--stacked${small ? " ww-logo--sm":""}" src="${data("../../../assets/wordmark/walking-whale-wordmark-stacked-"+ink+".svg","image/svg+xml")}" alt="Walking Whale">`;
const symbols = {
  southeast:"M5 5l14 14M6 19h13V6", down:"M12 3v18m-7-7 7 7 7-7",
  menu:"M3 8h18M3 16h18", close:"M5 5l14 14M5 19 19 5",
  right:"M3 12h18m-7-7 7 7-7 7", left:"M21 12H3m7-7-7 7 7 7",
  northeast:"M5 19 19 5M5 5h14v14", up:"M12 21V3M5 10l7-7 7 7",
  plus:"M3 12h18M12 3v18", copy:"M9 9h12v12H9zM15 7V3H3v12h4"
};
const stamps = Object.fromEntries(Object.entries(symbols).map(([k,d]) => [k, `<svg class="ww-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`]));
const plate = name => data("plates/"+name+".webp","image/webp");
const styles = `<style data-ww-system>\n${system}\n</style>`;
const runtime = ["../../../dist/ww.js","../../../patterns/waterline/opening.js","browser.js"].map(f => `<script>\n${read(f)}\n</script>`).join("\n");
function expand(html, parts) {
  return html.replace(/<!--@([\w-]+)-->/g, (_, name) => parts[name] ?? (()=>{throw new Error("Missing include "+name)})())
    .replace(/\{\{([\w-]+)\}\}/g, (_, name) => {
      if (name==="logo") return logo();
      if (name==="pearl") return logo("pearl");
      if (name.startsWith("plan-")) return table(name.slice(5));
      if (name.startsWith("art-")) return plate(name.slice(4));
      if (Object.hasOwn(stamps,name)) return stamps[name];
      throw new Error("Unknown token "+name);
    });
}
const includes = {
  system: styles, fonts: type, runtime,
  surface: surface({src:plate("whale"),animate:true}), controls: playback(),
  index:group()+"\n"+read("index.html"), stories:stories()+"\n"+read("notes.html"), footer:read("footer.html")
};
function output(path, text) {
  const issues = validate(text,classes,system);
  if (issues.length) throw new Error(JSON.stringify(issues.slice(0,15)));
  if (process.argv.includes("--check")) {
    if (read(path) !== text.trim()) throw new Error("Stale file "+path);
  } else {
    mkdirSync(dirname(file(path)),{recursive:true});
    writeFileSync(file(path),text.trim()+"\n");
  }
  console.log(path + " · " + Math.ceil(Buffer.byteLength(text)/1024) + " KiB");
}
output("../ww-cis-digital-v1.html",expand(read("page.html"),includes));
output("motion/Walking-Whale-Signature.html",expand(read("signature.html"),{system:styles,curtain:signature()}));
output("../ww-cis-digital-guide-v1.html",guide({styles,type,logo}));
const metadata=shares.map(({name,kicker,title,description,alt})=>({
  id:name,
  title:title.replace(/<[^>]*>/g,""),
  description:description||kicker.replace("&amp;","&"),
  alt,
  landscape:name+"-1200x630.png",
  square:name+"-1080x1080.png"
}));
const json=JSON.stringify(metadata,null,2);
if (process.argv.includes("--check")) {
  if (read("sharing/metadata.json")!==json) throw new Error("Stale share metadata");
} else {
  mkdirSync(file("sharing"),{recursive:true});
  writeFileSync(file("sharing/metadata.json"),json+"\n");
}

// Scratch HTML is optional and can be rendered without a web server.
const artDir = process.argv.indexOf("--share");
if (artDir !== -1) {
  if (!process.argv[artDir+1]) throw new Error("Specify an output folder for the share proofs.");
  const target = resolve(process.argv[artDir+1]);
  for (const item of shares) {
    for (const square of [false,true]) {
      const size = square ? "1080x1080" : "1200x630";
      output(resolve(target, item.name + "-" + size + ".html"),compose(item,square,{styles,type,logo,plate}));
    }
  }
}
