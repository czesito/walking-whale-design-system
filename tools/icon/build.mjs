// Generate the offline B13 × D10 specimen with the exact production files.
import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {basename} from "node:path";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {sheet,checked} from "../graphics/atlas.mjs";
import {data,logos} from "../graphics/offline.mjs";
import {collect,keys,mast} from "../graphics/display.mjs";

const file=rel=>new URL("../../"+rel,import.meta.url);
const read=rel=>readFileSync(file(rel));
const {spec,icon,files}=JSON.parse(read("assets/manifest.json"));
const mark=spec.icon;
assert.equal(mark.proof,"B13 × D10");
assert.equal(mark.decision,"DR-025");
assert.deepEqual(files[icon],{viewBox:[0,0,100,100],aspect:1});
const svg=read("assets/"+icon+".svg").toString();
const artwork=svg.slice(svg.indexOf("<g "),svg.indexOf("</svg>"));
assert.equal(artwork.match(/<path /g)?.length,23);
assert(!/<use|<image|<script|<text/.test(artwork));
const bytes=rel=>read("assets/"+rel);
const digest=buf=>createHash("sha256").update(buf).digest("hex");
assert.equal(digest(bytes(icon+"-abyss.svg")),mark.sha256);
const png=(rel,size)=>{
 const b=bytes(rel);
 assert(b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),rel);
 assert.equal(b.readUInt32BE(16),size,rel);
 assert.equal(b.readUInt32BE(20),size,rel);
 return b;
};
const favicon=n=>"icon/walking-whale-favicon-"+n+".png";
const ico=bytes(mark.ico);
assert.equal(ico.readUInt16LE(4),mark.favicon_sizes.length);
for(const [i,n] of mark.favicon_sizes.entries()){
 const b=png(favicon(n),n),j=6+i*16,start=ico.readUInt32LE(j+12);
 assert.equal(ico[j],n);
 assert.equal(ico[j+1],n);
 assert.deepEqual(ico.subarray(start,start+ico.readUInt32LE(j+8)),b);
}
for(const n of mark.png_sizes)png(icon+"-"+n+".png",n);
for(const path of [icon+"-pearl-1024.png",...Object.values(mark.avatars)])png(path,1024);
png(mark.touch,180);
const url=rel=>data(rel.endsWith(".svg")?"image/svg+xml":rel.endsWith(".ico")?"image/x-icon":"image/png",bytes(rel));
const download=(rel,label,kind="secondary")=>`<a class="ww-btn ww-btn--${kind}" href="${url(rel)}" download="${basename(rel)}">${label}</a>`;
const defs=`<div hidden aria-hidden="true"><svg width="0" height="0"><defs>
  <g id="footfall">${artwork}</g>
 </defs></svg></div>`;
const pair=(label,round=false)=>`<div class="ww-illustration__field">
 <svg class="ww-engraving" viewBox="0 0 200 100" role="img" aria-label="${label}">
  ${round?'<defs><clipPath id="circle"><circle cx="50" cy="50" r="50"/></clipPath></defs><rect width="200" height="100" fill="currentColor" opacity=".08"/>':""}
  ${collect([0,100],x=>`<g transform="translate(${x} 0)${round?" translate(5 5) scale(.9)":""}"${round?' clip-path="url(#circle)"':""}>
   <rect class="ww-engraving__${x?"solid":"stock"}" width="100" height="100"/>
   <g${x?' class="ww-on-dark"':""}><use href="#footfall"/></g>
  </g>`)}
 </svg>
</div>`;
// The light row uses the shipping raster. The reverse row reuses the same
// vector at each CSS size with Pearl inherited from the dark container.
const sample=(n,reverse)=>reverse?`<svg width="${n}" height="${n}" viewBox="0 0 100 100" aria-hidden="true"><use href="#footfall"/></svg>`:
 `<img width="${n}" height="${n}" src="${url(n===64?icon+"-64.png":favicon(n))}" alt="">`;
const native=(reverse=false)=>`<div class="ww-plates__family${reverse?" ww-on-dark":""}">
 <div class="ww-container ww-plates__controls" lang="en">
  <div class="ww-plates__control">${sample(64,reverse)}<span class="ww-sm">64 px</span></div>
  <div class="ww-plates__control">${sample(32,reverse)}<span class="ww-sm">32 px</span></div>
  <div class="ww-plates__control">${sample(16,reverse)}<span class="ww-sm">16 px</span></div>
 </div>
</div>`;
const bothSizes=`<div class="ww-columns ww-columns--pair">
 <div class="ww-columns__first">${native()}</div><div class="ww-columns__second">${native(true)}</div>
</div>`;
function page(){
 const body=`<a class="ww-skip-link" href="#main">跳到主要內容</a>
 ${defs}
 <main class="ww-container ww-composition" id="main">
  ${mast(logos.abyss,"Brand icon","Edition 01")}
  <div class="ww-plates__sheet">
   <section class="ww-columns ww-columns--center" aria-labelledby="title">
    <figure class="ww-columns__first ww-illustration">
     <div id="square">${pair("微俯小圖，左為珍珠白底，右為深藍底")}</div>
     <div id="round" hidden>${pair("同一款頭像的圓形裁切預覽",true)}</div>
     <figcaption class="ww-plates__controls">
      <div id="switch" hidden>${keys("預覽頭像外框","crop",[["square","方形"],["round","圓形裁切"]],"square")}</div>
      <span class="ww-plates__index" lang="en">1024 × 1024 px</span>
     </figcaption>
    </figure>
    <div class="ww-columns__second ww-stack ww-stack--sm">
     <div class="ww-reading" lang="en">
      <p class="ww-kicker"><span class="ww-kicker__no">No. 01</span>B13 × D10</p>
      <h1 id="title">Half <em class="ww-em">stride</em></h1>
     </div>
     <p>鯨魚微微低頭，前腳跨出半步。背上十節椎骨繞過六根肋骨，尾尖捲回腳邊。</p>
     <div class="ww-cluster">${download(mark.avatars.pearl,"珍珠白底頭像","primary")}${download(mark.avatars.abyss,"深藍底頭像")}</div>
     <p class="ww-plates__caption">兩張都是方形 PNG。請整張上傳，圓形由平台裁切。</p>
    </div>
   </section>
   ${bothSizes}
   <p class="ww-plates__caption">頭像與分頁共用同一個輪廓。縮到 16 px 時，部分細縫可能相連。保留原稿的骨節和畫布留白。</p>
   <section class="ww-columns ww-plates__aside" aria-labelledby="vector">
    <div class="ww-columns__first ww-stack ww-stack--xs">
      <h2 id="vector">向量原稿</h2>
      <p class="ww-plates__caption">淺底用深藍，深底用珍珠白。黑白文件可用純黑。需要繼承文字顏色時，使用行內 SVG。</p>
    </div>
    <div class="ww-columns__second ww-cluster">
     ${collect([["-abyss","深藍"],["-pearl","珍珠白"],["-black","純黑"],["","currentColor"]],([ink,t])=>download(icon+ink+".svg",t+" SVG"))}
    </div>
   </section>
   <section class="ww-columns ww-plates__aside" aria-labelledby="raster">
    <div class="ww-columns__first ww-stack ww-stack--xs"><h2 id="raster">透明底 PNG</h2>
     <p class="ww-plates__caption">檔案尺寸為正方形的邊長，單位為 px。珍珠白圖形適用於深色背景。</p></div>
    <div class="ww-columns__second ww-cluster">${collect(mark.png_sizes,n=>download(icon+"-"+n+".png","深藍 "+n))}${download(icon+"-pearl-1024.png","珍珠白 1024")}</div>
   </section>
   <section class="ww-columns ww-plates__aside" aria-labelledby="web">
    <div class="ww-columns__first ww-stack ww-stack--xs">
     <h2 id="web">瀏覽器分頁與主畫面</h2>
     <p class="ww-plates__caption">ICO 內含三個尺寸的原始 PNG。主畫面圖示為 180 px，珍珠白底。</p>
    </div>
    <div class="ww-columns__second ww-cluster">${collect(mark.favicon_sizes,n=>download(favicon(n),"PNG "+n))}${download(mark.ico,"ICO")}${download(mark.touch,"主畫面 PNG")}</div>
   </section>
   <div class="ww-plates__aside ww-plates__controls">
    <span class="ww-plates__index" lang="en">Walking Whale　/　Footfall</span>
    <p class="ww-plates__caption">品牌署名仍用完整英文主標誌。若預覽器無法下載，可直接使用素材包內的檔案。</p>
   </div>
  </div>
 </main>
 <script>
 (() => {
   const byId=id=>document.getElementById(id);
   const keys=byId("switch").querySelectorAll("button");
   for(const n of keys)n.onclick=()=>{
     for(const b of keys){
       byId(b.dataset.val).hidden=b!==n;
       b.setAttribute("aria-pressed",String(b===n));
     }
   };
   byId("switch").hidden=false;
 })();
 </script>`;
 return checked(sheet("Walking Whale　微俯小圖 B13 × D10",body).replace("</head>",
  `<link rel="icon" type="image/png" sizes="32x32" href="${url(favicon(32))}">\n</head>`),"brand-icon.html");
}

function plate(){
 const body=`${defs}<main class="ww-container ww-composition" id="plate">
  ${mast(logos.abyss,"Brand icon","Edition 01")}
  <div class="ww-plates__sheet">
   <div class="ww-columns ww-columns--center">
    <div class="ww-columns__first ww-reading"><p class="ww-kicker"><span class="ww-kicker__no">No. 01</span>B13 × D10</p>
     <h1>Half <em class="ww-em">stride</em></h1></div>
    <p class="ww-columns__second">The head dips just a little. The front foot reaches ahead, leaving a sliver of light above the curl of the tail.</p>
   </div>
   ${pair("Walking Whale in Abyss and Pearl")}
   ${bothSizes}
   <div class="ww-plates__aside ww-plates__controls"><span class="ww-plates__index">Walking Whale　/　Footfall</span>
    <span class="ww-plates__caption">Ten vertebrae. Six ribs. One drawing at every size.</span></div>
  </div></main>`;
 return checked(sheet("Walking Whale · Half stride",body,"ww-plates","en"),"plate.html");
}
if(process.argv.includes("--plate")){
 writeFileSync(process.argv[process.argv.indexOf("--plate")+1],plate());
}else{
 const path=file("specimens/brand-icon.html"),html=page();
 if(process.argv.includes("--check")){
  if(!existsSync(path)||readFileSync(path,"utf8").replace(/\r\n/g,"\n")!==html)throw Error("Regenerate specimens/brand-icon.html");
 }else writeFileSync(path,html);
 console.log("DR-025: verified B13 × D10,",html.match(/ download="/g).length,"offline downloads");
}
