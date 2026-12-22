import {actions,strokes,descriptions} from "../../../tools/graphics/reference/marks.mjs";
import {ref,definitions,framed} from "../../../tools/graphics/reference/framing.mjs";
import {names,zh,ids,styles} from "../../../tools/graphics/reference/drawing.mjs";
import {subjects as earlier,ids as oldIds,marked} from "../structure-01/subjects.mjs";
import {symbol} from "../structure-01/symbols.mjs";
const row=v=>styles.indexOf(v)+1;
export const pad=i=>String(i).padStart(2,"0");
export const join=(arr,fn)=>arr.map(fn).join("\n");
export const stories={
 camera:["The second look","look","The grower turned the pear. The photographer moved the light. A small bruise came into view.","Seven blades form the opening at the center of the lens."],
 pen:["A note in ink","ink","The photographer numbered the prints. Next to one frame, the grower wrote the name of the tree.","The ink runs along a slit in the nib."],
 pear:["Inside the pear","pear","The grower cut the fruit in half. We kept both photographs on the table, one of the skin and one of the seeds.","A lengthwise cut through the core."]
};
export const classes={camera:"Camera",pen:"Pen",pear:"Pear"};
export const deck={
 plate:["細刻","留隙","墨面"],frame:["全貌","水線","局部"],category:["輪廓","接面","剪影"],tool:["連線","分筆","實心"]
};
export const letter={plate:"P",frame:"F",category:"M",tool:"U"};
export const code=(role,v)=>letter[role]+row(v);
export function shelf(){
 const turns=join(ids,id=>join(styles,v=>join(styles,f=>
   `<g id="view-${id}-${v}-${f}">${framed(id,v,f)}</g>`)));
 const minis=join([...ids,...actions],id=>join(styles,v=>join([16,24,32],n=>
   `<g id="mark-${id}-${n}-${v}">${strokes(id,n,v)}</g>`)));
 const archive=join(oldIds,id=>`<g id="old-${id}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${earlier[id].draw("prior-"+id).replace(/^<svg[^>]*><title>[^<]*<\/title>/,"").replace("</svg>","")}</g>`);
 return definitions()+turns+minis+archive;
}
export function keyset(k,title,choices,on){
  return `<div role="group" class="ww-plates__keys" aria-label="${title}">${choices.map(([key,label])=>
  `<button type="button" class="ww-plates__key" data-key="${k}" data-value="${key}" aria-pressed="${String(on)===String(key)}">${label}</button>`).join("")}</div>`;
}
const topics=()=>keyset("topic","試畫題材",ids.map(id=>[id,zh[id]]),"camera");
const toggle=(key,text,checked=false)=>`<label class="ww-check"><input type="checkbox" autocomplete="off" data-toggle="${key}"${checked?' checked':''}><span class="ww-field__label">${text}</span></label>`;
const switches=()=>`<div class="ww-plates__controls">${topics()}${toggle("dark","反白")}</div>`;
const sizeMenu=()=>keyset("size","圖形原寸",[[16,"16 px"],[24,"24 px"],[32,"32 px"]],24);
export function art(id,v="b",f="b",key=""){
 return `<svg class="ww-engraving" viewBox="0 0 960 600" role="img" aria-label="${names[id]}" focusable="false"${key?' data-view="'+key+'"':''}><title>${names[id]}</title>${ref("view-"+id+"-"+v+"-"+f)}</svg>`;
}
export function icon(id,v="a",n=24,tag="",w=n){
 const extra=tag?' data-icon="'+id+'" data-variant="'+tag+'"':"";
 return `<svg width="${w}" height="${w}" viewBox="0 0 ${n} ${n}" fill="none" stroke="currentColor" stroke-width="${{16:1.25,24:1.5,32:2}[n]}" stroke-linecap="butt" stroke-linejoin="round" focusable="false" aria-hidden="true"${extra}>${ref("mark-"+id+"-"+n+"-"+v)}</svg>`;
}
const caption=(label,body)=>`<figcaption class="ww-illustration__caption"><span>${label}</span>${body}</figcaption>`;
const kicker=(no,text)=>`<p class="ww-kicker"><span class="ww-kicker__no">No. ${no}</span>${text}</p>`;
function headline(data,title){
  const [story,word]=stories.camera;
  return `<div class="ww-reading" lang="en">${kicker("01",title)}<h2 data-title="${data}">${story.slice(0,-word.length)}<em class="ww-em">${word}</em></h2></div>`;
}
const headlineFigure=(key,title="Field notes")=>`<div class="ww-stack ww-stack--sm" lang="en">
  ${headline(key,title)}
  <figure class="ww-illustration">
    <div class="ww-illustration__field" data-night>${art("camera","b","b",key)}</div>
    <figcaption class="ww-illustration__caption"><span data-caption="${key}">Fig. 01 / Rangefinder camera</span><span data-text="${key}">${stories.camera[3]}</span></figcaption>
  </figure>
</div>`;
function arrowLine(tag,arr,fields,n=24){
 return `<span class="ww-plates__control" lang="en">${join(arr,id=>icon(id,fields,n,tag))}</span>`;
}
export function opening(){
  return `<div class="ww-stack ww-stack--sm">
    ${switches()}
    <figure class="ww-illustration" lang="en">
      <div class="ww-illustration__field" data-night>${art("camera","b","b","cover")}</div>
      ${caption("P2　/　F2",'<span data-caption="cover">Fig. 01 / Rangefinder camera</span>')}
    </figure>
    <div class="ww-plates__controls ww-plates__aside">
      <div class="ww-stack ww-stack--xs"><span class="ww-plates__index">M2　分類</span>${arrowLine("",ids,"b",24)}</div>
      <div class="ww-stack ww-stack--xs"><span class="ww-plates__index">U1　操作</span>${arrowLine("",actions,"a",24)}</div>
    </div>
    <button type="button" class="ww-btn ww-btn--secondary" data-report="design">看完整搭配與設計理由</button>
  </div>`;
}
function options(role){
 return `<div class="ww-folio__swatches" role="group" aria-label="放大比較">${styles.map((v,i)=>
   `<button type="button" class="ww-folio__preview" data-key="${role}" data-value="${v}" aria-label="試看 ${code(role,v)} ${deck[role][i]}" aria-pressed="${v==='b'}"><span class="ww-stack" data-night>${art("camera",role==="plate"?v:"b",role==="frame"?v:"a",role+"-"+v)}</span><span class="ww-stack${v==='b'?' ww-on-dark':''}" data-tile><span class="ww-sm">${code(role,v)}　${deck[role][i]}</span></span></button>`).join("")}</div>`;
}
function plates(role){
  const name=role==="plate"?"P2　留隙":"F2　水線";
  return `<div class="ww-stack ww-stack--sm">
     ${switches()}
     ${options(role)}
     ${role==="plate"?`<figure class="ww-illustration">
        <div class="ww-illustration__field" data-night>${art("camera","b","a",role)}</div>
        <figcaption class="ww-plates__controls"><span class="ww-plates__index" data-current="plate" aria-live="polite">${name}</span>${toggle("detail","放大接點")}</figcaption>
      </figure>`:`<span class="ww-plates__caption" data-current="frame" aria-live="polite">${name}</span>${headlineFigure("frame")}`}
     <div class="ww-plates__controls">
       <p class="ww-plates__caption">切換預覽不會更改選項。</p>
       <button class="ww-btn ww-btn--secondary ww-btn--sm" type="button" data-take="${role}">選用眼前這款</button>
     </div>
   </div>`;
}
const altHead=(role,v)=>`<span class="ww-plates__index">${code(role,v)}　${deck[role][row(v)-1]}</span>`;
const studies=(role,v,tag=role)=>`<div class="ww-stack ww-stack--xs">
  ${altHead(role,v)}
  <div class="ww-plates__native ww-reading" lang="en" data-night>${ids.map(id=>
    `<div class="ww-plates__specimen"><span>${icon(id,v,24,tag+"-"+v)}</span><span class="ww-field__label" data-iconlabel>${classes[id]}</span></div>`).join("")}</div></div>`;
function category(){
 return `<div class="ww-stack ww-stack--sm">
   <div class="ww-plates__controls">${sizeMenu()}${toggle("dark","反白")}</div>
   ${styles.map(v=>studies("category",v)).join("")}
   <div class="ww-plates__controls">${toggle("big","放大看細節")}<p role="status" id="scale" class="ww-plates__caption">原寸 24 px</p></div>
 </div>`;
}
export function strips(all=true){
 return `<div class="ww-stack ww-stack--sm">
   <div class="ww-plates__controls">${sizeMenu()}${toggle("dark","反白")}</div>
   ${styles.map(v=>`<div class="ww-stack ww-stack--xs">${altHead("tool",v)}
     <div class="ww-plates__controls ww-plates__aside" data-night>
       ${actions.map(id=>`<div class="ww-plates__specimen"><span>${icon(id,v,24,"tool-"+v)}</span><span class="ww-field__label" data-iconlabel ${all?'':'hidden'} lang="en">${descriptions[id].split(" ")[0]}</span></div>`).join("")}
     </div></div>`).join("")}
   ${!all?toggle("reveal","顯示動作名稱"):""}
 </div>`;
}
function tool(){
 return `<div class="ww-stack ww-stack--sm">
    <div class="ww-plates__controls">${keyset("tool","工具列試用版",styles.map(v=>[v,code("tool",v)]),"a")}${toggle("labels","顯示英文")}</div>
    <div class="ww-card ww-plates__record" lang="en" id="tray">
      <div class="ww-plates__controls"><span class="ww-plates__index">Field index</span><span class="ww-plates__index" id="fraction">1 / 3 reviewed</span></div>
      <div class="ww-plates__controls" role="group" aria-label="Record tools">${actions.map(id=>
        `<button type="button" data-act="${id}" class="ww-btn ww-btn--secondary ww-btn--icon" aria-label="${descriptions[id]}" ${id==="check"?'':'aria-pressed="false"'}>${icon(id,"a",24,"tool-preview")}<span data-english hidden>${descriptions[id]}</span></button>`).join("")}</div>
      <label class="ww-field" for="query" hidden id="finder"><span class="ww-field__label">Search the index</span>
        <input class="ww-input" type="search" id="query" autocomplete="off" placeholder="Camera, pen, pear" maxlength="48"></label>
      <div class="ww-stack ww-stack--xs" id="rows" role="group" aria-label="Choose one record"></div>
      <div class="ww-stack ww-stack--xs ww-plates__aside">
        <strong id="selection" class="ww-ui"></strong>
        <span id="outcome" role="status" class="ww-plates__caption"></span>
      </div>
    </div>
    <div class="ww-plates__controls"><span class="ww-plates__caption" data-current="tool">U1　連線</span>
    <button type="button" id="restore-demo" class="ww-btn ww-btn--secondary ww-btn--sm">重設範例</button></div>
    <details><summary>怎麼試這四個動作？</summary>
      <p class="ww-plates__caption">輸入 Pen 或「筆」查找鋼筆，篩選出未確認的紀錄，切換成格狀檢視，然後確認鋼筆。想還原時，先關閉篩選，選回鋼筆，再按一次確認。</p>
    </details>
    <p class="ww-plates__caption">切換 U1、U2、U3 只會換圖示。操作不會自動填答。</p>
  </div>`;
}
function oldSample(id,scope){
  const data=earlier[id];
  // Keep the original anchors and the original narrow key. Only deduplicate
  // the plate paths and namespace its title in the two review questions.
  const annotated=marked(id).replace(/(<g class="ww-engraving"[^>]*>)[\s\S]+?(<\/g>\s*<g data-leaders)/,
    (_,start,end)=>start+ref("old-"+id)+end).replaceAll("annot-"+id,"annot-"+scope+"-"+id);
  return `<figure class="ww-illustration" lang="en">
    <div data-archive="plain" data-night class="ww-illustration__field">
      <svg class="ww-engraving" role="img" aria-label="${data.title}" viewBox="0 0 960 600"><title>${data.title}</title>${ref("old-"+id)}</svg>
    </div>
    <div data-archive="annotated" hidden class="ww-stack ww-stack--sm">
      <div data-night class="ww-illustration__field">${annotated}</div>
      <div class="ww-illustration__legend">
        <ol class="ww-annot__legend">${join(data.markers,([,,title,sub])=>`<li><strong>${title}</strong><span>${sub}</span></li>`)}</ol>
      </div>
    </div>
    ${caption("Fig. "+data.no+" / "+data.field,data.caption)}
    <div class="ww-plates__native">${[16,24,32].map(n=>`<div class="ww-plates__specimen"><span>${symbol(id,n)}</span><span class="ww-plates__index">${n} px</span></div>`).join("")}</div>
  </figure>`;
}
function memory(logos,scope){
  return `<div class="ww-stack ww-stack--sm">
    ${keyset("memory","先前成果",[["reading","標誌與排印"],["objects","圖版與小圖"],["card","紀錄卡"],["space","版面"]],"reading")}
    <div data-memory="reading" class="ww-stack ww-stack--xs">
      ${toggle("reverse","反白")}
      <article class="ww-reading" lang="en" data-book>
        <div class="ww-folio__page">
          <div class="ww-folio__signature">${["abyss","pearl"].map(t=>`<img width="220" height="74" class="ww-logo ww-logo--stacked" src="${logos[t]}" data-shade="${t}" ${t==="pearl"?"hidden":""} alt="Walking Whale">`).join("")}</div>
          ${kicker("02","Field notes")}
          <h1><span class="ww-reading__phrase">A note</span> <span class="ww-reading__phrase">in the margin</span></h1>
          <div class="ww-prose"><p class="ww-lede">Two books share a title, an author, and a shelf. A reader is looking for just one of them.</p>
          <h2>The second copy</h2>
          <p>The librarian sets both books on the desk. They have the same blue cover and the same call number.</p></div>
        </div>
      </article>
      <p class="ww-plates__caption">英文排印合樣 02 節錄。使用 B5 × G3 定稿標誌和本欄的實際寬度。</p>
    </div>
    <div data-memory="objects" class="ww-stack ww-stack--sm" hidden>
      <div class="ww-plates__controls">${keyset("old","上輪圖版",oldIds.map(id=>[id,earlier[id].name]),"book")}
        <div class="ww-cluster">${toggle("annotated","查看標註")}${toggle("dark","反白")}</div></div>
      ${oldIds.map(id=>`<div data-old="${id}" ${id==="book"?"":"hidden"}>${oldSample(id,scope)}</div>`).join("")}
      <p class="ww-plates__caption">《版面與圖形 01》第 4、5 章的原稿。開啟標註時，圖寬達 640 px 會顯示引線，較窄時改用編號。</p>
    </div>
    <div class="ww-stack ww-stack--sm" data-memory="card" hidden>
      <article class="ww-card ww-plates__record" lang="en">
        <div class="ww-plates__controls"><span class="ww-plates__control ww-plates__index">${symbol("book",24)} Collection</span>
        <span class="ww-plates__status" data-verdict role="status">○　To review</span></div>
        <div class="ww-reading"><h3>A note in the margin</h3><div class="ww-prose"><p data-task>Check the copy with the pencil whale.</p></div></div>
        <div class="ww-plates__controls ww-plates__aside"><span class="ww-plates__index">Volume 02 / Page 42</span><button type="button" class="ww-btn ww-btn--secondary ww-btn--sm" data-review>Mark as reviewed</button></div>
      </article>
      <p class="ww-plates__caption">《版面與圖形 01》的紀錄卡範例。試按按鈕，看看狀態綠、文字與記號。</p>
    </div>
    <div data-memory="space" class="ww-stack ww-stack--sm" hidden>
      ${toggle("grid","顯示格線",true)}
      <span class="ww-plates__caption" data-width></span>
      <div class="ww-composition" data-ww-grid="on"><div class="ww-columns ww-columns--center" lang="en">
        <article class="ww-columns__first ww-reading">
          ${kicker("02","Table settings")}
          <h2>A place at the table</h2>
          <div class="ww-prose"><p>Six people have booked a table. The host knows that two of them will share a dish. How many bowls should the team set out?</p></div>
        </article>
        <figure class="ww-columns__second ww-illustration" data-detail="structure">
          <svg class="ww-engraving" viewBox="0 0 960 600" role="img" aria-label="Porcelain bowl">${ref("old-bowl")}</svg>${caption("Fig. 02 / Dining","A single place setting.")}
        </figure>
      </div></div>
      <p class="ww-plates__caption">第 2 章的「主文優先」片段。以容器實際寬度分成 4、8、12 欄。淺色只用來標記欄位。</p>
    </div>
  </div>`;
}
export function studiesForPrint(){
  return `<h2>分類圖形與操作圖示</h2>${styles.map(v=>studies("category",v)).join("")}${styles.map(v=>`<div class="ww-plates__controls">${altHead("tool",v)}${arrowLine("",actions,v)}</div>`).join("")}`;
}
export function nine(english=false){
 const headings=english?["Fine lines","Open seams","Solid ink"]:deck.plate;
 return `<div class="ww-stack ww-stack--sm"${english?' lang="en"':""}>
  <div class="ww-folio__swatches">${join(styles,(v,i)=>`<span class="ww-plates__index">P${i+1}　${headings[i]}</span>`)}</div>
  ${join(ids,id=>`<div class="ww-folio__swatches ww-plates__aside" data-night>${join(styles,v=>art(id,v,"a").replace('aria-label="'+names[id]+'"','aria-label="'+names[id]+' · P'+row(v)+'"'))}</div>`)}
 </div>`;
}
export function preferred(){
 return `<div class="ww-columns ww-plates__family" lang="en">
   ${join(ids,(id,i)=>`<figure class="ww-plates__relation">
    ${art(id,"b","b")}
    ${caption("Fig. "+pad(i+1),names[id])}
    <div class="ww-plates__native">${join([16,24,32],n=>`<div class="ww-plates__specimen"><span>${icon(id,"b",n)}</span><span class="ww-plates__index">${n} px</span></div>`)}</div>
   </figure>`)}
 </div>
 <div class="ww-columns ww-columns--pair ww-columns--center">
  <div class="ww-columns__first ww-stack ww-stack--xs"><span class="ww-plates__index">U1 / Actions</span>
   <p>Use continuous strokes for actions. Save the break in the line for the parts of an object that meet.</p></div>
  <div class="ww-columns__second ww-plates__controls">
    ${join(actions,id=>`<div class="ww-plates__specimen"><span>${icon(id,"a",24)}</span><span class="ww-field__label">${descriptions[id]}</span></div>`)}
  </div>
 </div>`;
}
export function samples(logos){
  return {route:opening(),plate:plates("plate"),frame:plates("frame"),category:category(),tool:tool(),clarity:strips(false),
    direction:`<div class="ww-stack ww-stack--sm">${switches()}${headlineFigure("direction")}<p class="ww-plates__caption">以這次建議的 P2 與 F2 回看。可以指出太搶眼的部分，也可以只寫想保留的特徵。</p></div>`,
    prior:memory(logos,"prior"),issues:memory(logos,"issues")};
}
export function combined(){
 return `<div class="ww-stack">
   <div class="ww-plates__controls">${topics()}${toggle("dark","圖版反白")}</div>
   <div class="ww-columns ww-columns--plate ww-columns--center">
    <article class="ww-columns__first ww-reading" lang="en">
      ${kicker("01","Field notes")}
      <h2 data-title="combined">The second <em class="ww-em">look</em></h2>
      <div class="ww-prose"><p class="ww-lede" data-story>${stories.camera[2]}</p></div>
    </article>
    <figure class="ww-columns__second ww-illustration" lang="en">
      <div class="ww-illustration__field" data-night>${art("camera","b","b","combined")}</div>
      <figcaption class="ww-illustration__caption"><span data-caption="combined">Fig. 01 / Rangefinder camera</span><span data-text="combined">${stories.camera[3]}</span></figcaption>
    </figure>
   </div>
   <div class="ww-columns ww-columns--pair ww-plates__aside">
     <div class="ww-columns__first ww-stack ww-stack--sm">
       <strong data-basis="plate"></strong><p data-explain="plate"></p>
       <strong data-basis="frame"></strong><p data-explain="frame"></p>
     </div>
     <div class="ww-columns__second ww-stack ww-stack--sm">
       <strong data-basis="category"></strong>
       <div class="ww-plates__native ww-reading" lang="en">${ids.map(id=>`<div class="ww-plates__specimen" lang="en"><span>${icon(id,"b",24,"report-category")}</span><span class="ww-field__label">${classes[id]}</span></div>`).join("")}</div>
       <p data-explain="category"></p>
       <strong data-basis="tool"></strong>
       <div class="ww-plates__controls">${actions.map(id=>`<div lang="en" class="ww-plates__specimen"><span>${icon(id,"a",24,"report-tool")}</span><span class="ww-field__label">${descriptions[id].split(" ")[0]}</span></div>`).join("")}</div>
       <p data-explain="tool"></p>
     </div>
   </div>
   <details class="ww-plates__aside" id="all-plates">
     <summary>同時看九張圖版</summary>
     <div class="ww-stack ww-stack--sm">
       <p class="ww-plates__caption">固定全貌取景，從左到右比較細刻、留隙與墨面。這張表固定保留三款，方便核對。</p>
       ${nine()}
     </div>
   </details>
   <div class="ww-plates__aside ww-stack ww-stack--sm">
     <h2>這條規則畫到哪裡？</h2>
     <p>鏡頭接上機身，筆尖插入筆握，果皮裹著果肉。讓輪廓之間留出一段紙白，就能把視線帶到這些接合處。物件縮成分類圖形，挑一處保留。按鈕則用最容易認出的筆畫，配上動詞。</p>
     <p>舉例來說，下一張若畫一把摺尺，大圖可以交代木紋和刻度，分類只需留下折角與轉軸。若按鈕表示「展開」，就用清楚的方向和動詞。這是我建議往下驗證的分工。</p>
     <p class="ww-plates__caption">以上是虛構的編輯範例。圖版與圖形均為本次原繪，使用既有配色、定稿排印與標誌。此處的試作不取代品牌小圖示。</p>
   </div>
 </div>`;
}
