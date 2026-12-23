// Shared by the offline atlas and the separate review, without shared answers.
function installLibrary(data){
 const $=(selector,root=document)=>root.querySelector(selector);
 const all=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
 const get=id=>document.getElementById(id),lib=get("library");
 const {spec,vectors,plates,example}=data;
 const state={shelf:"all",scale:24,pick:"",subject:"camera",frame:"whole",scene:"whole"};
 const file=(data)=>"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(data);
 const index=n=>[16,24,32].indexOf(n);
 const go=node=>{
   node.focus({preventScroll:true});
   const bar=document.querySelector("#bar");
   window.scrollTo({top:Math.max(0,node.getBoundingClientRect().top+scrollY-(bar?.offsetHeight||0)-15),behavior:"instant"});
 };
 const write=(id,text)=>{const n=get(id);if(n.textContent!==text)n.textContent=text;};
 const download=(id,name,source)=>{
   const a=get(id);a.setAttribute("href",file(source));a.download=name;
 };
 function showPlate(){
   const {subject:id,frame,scene}=state;
   const t=example.scenes.findIndex(x=>x.id===scene),s=example.scenes[t];
   const tone=get("art-dark").checked?"abyss":"pearl";
   const entry=spec.illustrations.find(e=>e.frame===frame&&e.id===id&&e.ground===tone);
   const img=get("artwork");
   img.src=file(plates[entry.file]);
   img.alt=example.subjects[id]+" · "+example.headings[frame];
   write("scene-no","No. 0"+(t+1));
   write("scene-kicker",s.en);
   write("scene-heading",example.replacements[id][t][0]);
   write("scene-copy",example.replacements[id][t][1]);
   write("scene-use","建議用"+s.name);
   write("scene-reason",s.use);
   write("art-name","Fig. 0"+(Object.keys(example.subjects).indexOf(id)+1)+" / "+spec.entries.find(e=>e.id===id).en);
   write("art-credit",({whole:"Full view",waterline:"Waterline",detail:"Close view"})[frame]+" · "+(tone==="pearl"?"Pearl":"Abyss"));
   write("scene-note","目前是"+example.headings[frame]+"。切換取景只改變圖版，這裡的文字與物件為虛構範例。");
   download("plate-download",entry.file.split("/").pop(),plates[entry.file]+"\n");
 }
 function inspect(){
   const n=state.scale,e=spec.entries.find(e=>e.id===state.pick);
   const ink=vectors[e.id][index(n)],profile=spec.sizes[n];
   write("detail-label",e.en+"　"+e.zh);
   write("symbol-origin",(e.role==="M2"?"M2 接面 · 分類":"U2 分筆 · 操作")+"　／　"+(e.origin==="reference"?"基準稿":"延伸稿"));
   write("symbol-info",e.note);
   const other=spec.entries.find(m=>m.id===e.compare);
   write("compare-title","和「"+other.zh+"」並排看原寸");
   write("pair-scale",n+" px");
   get("symbol-this").innerHTML=ink;
   get("symbol-next").innerHTML=vectors[other.id][index(n)];
   write("name-this",e.zh);
   write("name-next",other.zh);
   write("optical-notes",n+" px　·　線寬 "+profile.line+" px　·　邊界 "+profile.inset+" px");
   const large=get("large-mark");
   large.dataset.study=String(n);
   large.innerHTML=ink;
   const el=$("svg",large);
   el.setAttribute("width","256");el.setAttribute("height","256");
   const side=n-2*profile.inset;
   el.insertAdjacentHTML("afterbegin",'<rect class="ww-plates__guides" x="'+profile.inset+'" y="'+profile.inset+'" width="'+side+'" height="'+side+'" stroke-width=".12"/>');
   for(const slot of all("[data-native]",lib)){
     slot.innerHTML=vectors[e.id][index(Number(slot.dataset.native))];
     slot.parentElement.dataset.active=String(Number(slot.dataset.native)===n);
   }
   get("inline-source").value=ink;
   const standalone=ink.replace('aria-hidden="true"','role="img" aria-label="'+e.en+'"');
   download("icon-download",e.files[n].split("/").pop(),standalone+"\n");
   write("svg-status","");
 }
 function update(){
   const photo=state.shelf==="P2",query=get("lookup").value.trim().toLowerCase();
   const detail=!!state.pick;
   for(const n of all("[data-select]",lib))n.setAttribute("aria-pressed",String(state[n.dataset.select])===n.dataset.val?"true":"false");
   for(const n of all("[data-paper]",lib))n.classList.toggle("ww-on-dark",get("lib-dark").checked);
   get("plates").hidden=!photo;get("vectors").hidden=photo;
   if(photo){write("library-count","3 件物件 × 3 種取景 × 2 種底色");showPlate();return;}
   get("lookup").closest("label").hidden=detail;
   get("inspect").hidden=!detail;
   get("icon-rows").hidden=detail;get("lib-tip").hidden=detail;
   get("no-results").hidden=true;
   if(detail){inspect();write("library-count",state.pick+"-"+state.scale+".svg");return;}
   let count=0;
   for(const entry of spec.entries){
     const {id,role,en,zh}=entry;
     const holder=$('[data-symbol="'+id+'"]',lib);
     holder.hidden=(state.shelf!=="all"&&role!==state.shelf)||!(id+" "+en+" "+zh).toLowerCase().includes(query);
     if(holder.hidden)continue;
     const target=$("[data-render]",holder);
     if(target.dataset.current!==String(state.scale)){
       target.innerHTML=vectors[id][index(state.scale)];
       target.dataset.current=String(state.scale);
     }
     count++;
   }
   for(const section of all("[data-group]",lib))section.hidden=!$("[data-symbol]:not([hidden])",section);
   write("library-count",count+" 款　·　"+state.scale+" px");
   get("no-results").hidden=count!==0;
 }
 for(const n of all("[data-select]",lib))n.onclick=()=>{
   const k=n.dataset.select;
   state[k]=k==="scale"?Number(n.dataset.val):n.dataset.val;
   if(k==="scene")state.frame=state.scene;
   if(k==="shelf"){state.pick="";get("lookup").value="";}
   update();
 };
 for(const n of all("[data-symbol]",lib))n.onclick=()=>{
   state.pick=n.dataset.symbol;get("compare-symbols").open=false;update();
   go($('[data-select="scale"][aria-pressed="true"]',lib));
 };
 get("return-grid").onclick=()=>{
   const prev=state.pick;state.pick="";update();go($('[data-symbol="'+prev+'"]',lib));
 };
 get("lib-dark").onchange=get("art-dark").onchange=get("lookup").oninput=update;
 get("no-results").onclick=()=>{get("lookup").value="";state.shelf="all";update();get("lookup").focus();};
 get("copy-svg").onclick=async()=>{
   const field=get("inline-source");
   try{await navigator.clipboard.writeText(field.value);write("svg-status","已複製這個尺寸的行內 SVG。");}
   catch{field.focus();field.select();field.setSelectionRange(0,field.value.length);write("svg-status","已全選 SVG，請使用裝置的複製功能。");}
 };
 lib.addEventListener("keydown",event=>{
    if(event.key==="Escape"&&state.pick){event.stopPropagation();get("return-grid").click();}
 });
 update();
 return key=>{
   if(key){state.shelf=key;state.pick="";get("lookup").value="";}
   update();
 };
}
