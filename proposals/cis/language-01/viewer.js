const el=id=>document.getElementById(id);
const $=(selector,root=document)=>root.querySelector(selector);
const all=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
const write=(node,text)=>{if(node.textContent!==text)node.textContent=text;};
const pad=n=>String(n).padStart(2,"0");
const familyCode=(kind,v)=>info.letter[kind]+(info.styles.indexOf(v)+1);
const shortName=(k,v)=>familyCode(k,v)+"　"+info.deck[k][info.styles.indexOf(v)];
const freshView=()=>({topic:"camera",plate:"b",frame:"b",tool:"a",size:"24",basis:"draft",memory:"reading",old:"book",detail:false,big:false,grid:true,labels:false,reveal:false,dark:false,reverse:false,annotated:false});
let view=freshView();
const explanations={
  plate:{a:"用排線、點刻和細線交代材質。",b:"在兩個面之間，留一線底色。",c:"讓外形先出現，再挖出關鍵的空白。"},
  frame:{a:"全貌交代物件的尺度與比例。",b:"讓水線以下的輪廓簡化，文字能接著往下讀。",c:"放大關鍵細節，在邊界留下還沒看完的部分。"},
  category:{a:"相同線寬，先辨認外形。",b:"縮小後，留下一處接合的痕跡。",c:"剪影優先，留白只用來分開必要的部分。",text:"只讀英文分類名稱。"},
  tool:{a:"讓動作保持連續的筆畫，動詞寫在旁邊。",b:"從物件圖形借一個停筆點，加強個別轉折。",c:"用墨面增加分量，和周圍的文字一起看。",text:"用英文動詞直接說明操作。"}
};
function link(node,id){
 const u=$("use",node),ref="#"+id;
 if(u.getAttribute("href")!==ref)u.setAttribute("href",ref);
}
function repaint(state,scope){
  const source=view.basis==="design"?proposed:Object.fromEntries(layers.map(id=>[id,chosen(state,id)]));
  const {topic}=view,name=info.names[topic],story=info.stories[topic],num=pad(info.ids.indexOf(topic)+1);
  for(const key of all("[data-key]",scope)){
    const yes=view[key.dataset.key]===key.dataset.value;
    key.setAttribute("aria-pressed",String(yes));
    const tag=$("[data-tile]",key);
    if(tag)tag.classList.toggle("ww-on-dark",yes);
  }
  for(const n of all("[data-toggle]",scope))n.checked=!!view[n.dataset.toggle];
  for(const n of all("[data-night]",scope)){
    n.classList.toggle("ww-on-dark",view.dark);
    for(const label of all("[data-iconlabel]",n))label.className=view.dark?"ww-sm":"ww-field__label";
  }
  for(const n of all("[data-view]",scope)){
    const [role,choice]=n.dataset.view.split("-");
    let style="b",frame="b";
    if(role==="plate"){style=choice||view.plate;frame=choice||!view.detail?"a":"c";}
    if(role==="frame"){style=chosen(state,"plate");frame=choice||view.frame;}
    if(role==="combined"){style=source.plate;frame=source.frame;}
    link(n,"view-"+topic+"-"+style+"-"+frame);
    const alt=name+" · "+familyCode("plate",style)+" / "+familyCode("frame",frame);
    n.setAttribute("aria-label",alt);write($("title",n),alt);
  }
  for(const n of all("[data-caption]",scope))write(n,"Fig. "+num+" / "+name);
  for(const n of all("[data-title]",scope)){
    const ink=document.createElement("em");ink.className="ww-em";ink.textContent=story[1];
    n.replaceChildren(story[0].slice(0,-story[1].length),ink);
  }
  for(const n of all("[data-text]",scope))write(n,story[3]);
  for(const n of all("[data-story]",scope))write(n,story[2]);
  for(const n of all("[data-current]",scope)){
    const key=n.dataset.current;
    let result="試看 "+shortName(key,view[key]);
    if(key==="frame")result+="　·　"+familyCode("plate",chosen(state,"plate"))+" "+proofBasis(state,"plate");
    write(n,result);
  }
  for(const n of all("[data-take]",scope))write(n,"選用 "+familyCode(n.dataset.take,view[n.dataset.take]));
  for(const n of all("[data-variant]",scope)){
    const type=n.dataset.variant;
    const report=type.startsWith("report-"),preview=type==="tool-preview";
    const v=report?source[type.slice(7)]:preview?view.tool:type.split("-")[1];
    const scale=report||preview?24:Number(view.size);
    const width=view.big&&type.startsWith("category-")?Math.min(72,scale*3.25):scale;
    if(report)n.parentElement.hidden=v==="text";
    if(v==="text")continue;
    n.setAttribute("viewBox","0 0 "+scale+" "+scale);
    for(const a of ["width","height"])n.setAttribute(a,width);
    n.setAttribute("stroke-width",info.sizes[scale].line);
    link(n,"mark-"+n.dataset.icon+"-"+scale+"-"+v);
  }
  write(el("scale"),view.big?"放大檢視 "+view.size+" px 原稿":"原寸 "+view.size+" px");
  for(const n of all("#q-clarity [data-iconlabel]",scope))n.hidden=!view.reveal;
  for(const n of all("[data-memory]",scope))n.hidden=n.dataset.memory!==view.memory;
  if($("[data-memory]",scope)){
    const wide=view.memory==="space"||(view.memory==="objects"&&view.annotated);
    const [sample,choices]=$(".ww-columns",scope).children;
    sample.classList.toggle("ww-columns__first",!wide);
    choices.classList.toggle("ww-columns__second",!wide);
    for(const n of all("[data-archive]",scope))n.hidden=(n.dataset.archive==="annotated")!==view.annotated;
  }
  for(const n of all("[data-old]",scope))n.hidden=n.dataset.old!==view.old;
  for(const n of all("[data-book]",scope))n.classList.toggle("ww-on-dark",view.reverse);
  for(const n of all("[data-shade]",scope))n.hidden=n.dataset.shade!==(view.reverse?"pearl":"abyss");
  for(const n of all("[data-ww-grid]",scope))n.dataset.wwGrid=view.grid?"on":"off";
  if(scope===el("report")){
    const inferred=[];
    for(const id of layers){
      const tag=view.basis==="design"?"設計建議":proofBasis(state,id);
      write($('[data-basis="'+id+'"]'),label(id,source[id])+"　·　"+tag);
      write($('[data-explain="'+id+'"]'),explanations[id][source[id]]);
      if(tag==="試排")inferred.push(byId[id].name);
    }
    write(el("report-note"),view.basis==="design"?"這是原提案 P2、F2、M2、U1。換題材與反白都不會更改回覆。":
      inferred.length?inferred.join("、")+"暫用建議稿，試排不會記成您的答案。":"依目前有效的選擇排版，切換版本不會更改回覆。");
  }
  gridText();
}
function gridText(){
  for(const n of all("[data-width]")){
    if(!n.getClientRects().length)continue;
    const row=$(".ww-columns",n.parentElement);
    const cols=parseInt(getComputedStyle(row).getPropertyValue("--_cols"),10);
    write(n,"現在是 "+Math.round(row.getBoundingClientRect().width)+" px　·　"+cols+" 欄　·　"+(cols===4?"圖文上下排列":cols===8?"5 ＋ 3":"7 ＋ 5"));
  }
}
for(const n of all("[data-review]"))n.onclick=()=>{
  const article=n.closest("article"),done=article.dataset.done!=="true";
  article.dataset.done=String(done);
  write($("[data-verdict]",article),done?"✓　Reviewed":"○　To review");
  write($("[data-task]",article),done?"The drawing belongs to this copy.":"Check the copy with the pencil whale.");
  write(n,done?"Undo review":"Mark as reviewed");
};
window.addEventListener("resize",gridText);
