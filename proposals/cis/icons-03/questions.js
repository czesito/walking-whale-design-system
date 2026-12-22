// A single choice governs both uses. The previous letterforms are available
// for comparison without making the reader vote on their meaning again.
const study=Object.fromEntries(studies.map(r=>[r[0],r]));
const codes=Object.keys(study);
const names=Object.keys(families);
const groups=Object.fromEntries(names.map(id=>[id,families[id].map(r=>r[0])]));
const match=Object.fromEntries(Object.entries(menu.assemblies).map(([k,v])=>["m"+v,k]));
const mixKeys=menu.mixes.map(s=>"m"+s);
const instance=k=>match[k]||k;
const recipe=k=>k.slice(1).split("").map((n,j)=>menu.controls[j][1][n]).join(" × ");
const isMix=k=>!!k&&mixKeys.includes(k);
const brief=k=>k.toUpperCase()+"　"+(isMix(k)?"自配":study[k][1]);
const print=k=>isMix(k)?k.toUpperCase()+(match[k]?"（同 "+match[k].toUpperCase()+"）":"")+"　"+recipe(k):brief(k);
const row=k=>[k,print(k)];
const unsure=["unsure","還沒決定"];
const unique=list=>[...new Set(list)];
const ballot=(id,title,lead)=>({
 id,name:captions[id],title,lead,many:true,exclusive:["pass","unsure"],
 effect:"圈選會縮短最後的候選名單。沒圈的圖仍可在「對照」裡查看，回來改選就能加回去。",
 rows:[...groups[id].map(row),["pass","這組先不留"],unsure]
});
const prints=[...groups.letter,...groups.trace];
const imprintsOnly=h=>h("role","borrow","stop");
const selectedMix=h=>mixKeys.filter(k=>h("mix",k));
const shortlist=(h,includeOpen)=>unique([
 ...names.flatMap(id=>groups[id].filter(k=>h(id,k)||(includeOpen&&(!h(id)||h(id,"unsure"))))),
 ...selectedMix(h).map(instance)
]);
const possible=h=>unique(["k0b",...shortlist(h,true).filter(k=>!prints.includes(k)||!imprintsOnly(h)),...menu.prior]);
const first=h=>[...codes,...mixKeys].find(k=>h("choice",k));
const items=[
 ballot("stance","踏地，哪幾步值得留下？","從 K0B 出發。點圖可複選，原稿一直保留。頭像和分頁共用一個圖形，切換尺寸就能看它縮小的樣子。"),
 ballot("weight","骨節要留到多細？","請圈出喜歡的整體輪廓。B07 到 B12 試著少畫幾筆，讓骨頭之間的空隙在小尺寸還看得見。"),
 {id:"mix",name:"自配踏地",title:"想把哪些部位拼在一起？",many:true,exclusive:["pass","unsure"],
  lead:"挑一款作起點，再換頭、腳、尾圈或骨節。喜歡就按「加入候選」，可以留好幾款。試換不會改動已存的組合。",
  effect:"這裡可調整 K0B 到 B06 的四個部位。若拼出已經有的版本，最後只列一次。",
  rows:[...mixKeys.map(row),["pass","沿用現有圖稿就好"],unsure]},
 ballot("letter","哪個 W 像在走路？","前三款把腳印放進 W 的筆畫，後三款讓斜線往前踏一步。看看還能不能讀到省去大部分筆畫的第二個 W，或英文的 w/。"),
 ballot("trace","腳印裡，哪一款像走路鯨魚？","先看整個足跡，再看它裡面的字母、尾鰭和鯨骨。可以只圈喜歡的局部，下一題再決定它怎麼用。"),
 {id:"role",name:"腳印的用途",title:"腳印值得單獨成為小圖嗎？",after:["letter","trace"],
  lead:"同一個想法也能只借一部分給 K0B。這一題會決定腳印是否留在最後的候選名單。",
  effect:"若只想借用局部，可以在備註寫下款號和喜歡的部位。先前圈選的腳印會留在回覆裡。",
  skip:h=>h("letter","pass")&&h("trace","pass"),
  rows:[["own","讓腳印和 K0B 並列候選"],["borrow","只借腳印的局部，放回捲尾鯨骨"],["stop","看過比較，先收起腳印方向"],unsure]},
 {id:"choice",name:"共用小圖首選",title:"只修一款，會選哪一款？",after:[...names,"mix","role"],
  lead:"由小到大看 16、32、64 px。每列都用同一張原稿。未答或還沒決定的組別也保留，原稿和上輪的字母都能選。",
  effect:"這是下一輪優先修整的方向。還有希望比較的款式，可以在備註補充代號。",
  omit:(k,h)=>codes.includes(k)&&!possible(h).includes(k),
  rows:[...codes.map(row),["tied","想再看圈選的幾款並排，暫不排先後"],["none","這次沒有想往下修的款式"],unsure]},
 {id:"finish",name:"縮小時的取捨",title:"縮到 16 px，哪裡可以讓步？",after:["choice"],
  lead:"看同一款放在頭像和分頁裡的效果。若細節消失，您能接受這個圖形改多少？",
  effect:"只決定下次修整的幅度。本輪不更換正式圖檔。如果想借另一款的局部，也可以留下款號。",
  skip:h=>h("choice","tied","none","unsure"),
  rows:[["keep","保留細節，小尺寸認得外形就好"],["space","只調粗細和空隙，保留目前每一筆"],["merge","可以減少細節，讓小尺寸更清楚"],["revise","想換掉某個部位，寫在備註"],unsure]}
];
const byId=Object.fromEntries(items.map(q=>[q.id,q]));
// A saved combination creates a real option. Do not count the 72 possible
// recipes as rejected options or interpret an unsaved preview as a vote.
function evaluate(raw={}){
 const added=unique((Array.isArray(raw.mix)?raw.mix:[raw.mix]).filter(isMix)).filter(k=>!match[k]);
 return createQuestionnaire(items.map(q=>({
  id:q.id,after:q.after,skip:q.skip,omit:q.omit,
  options:q.rows.map(r=>r[0]).concat(q.id==="choice"?added:[])
 })))(raw);
}
const label=(id,k)=>isMix(k)?print(k):byId[id].rows.find(r=>r[0]===k)?.[1]||"";
const has=s=>(id,...vs)=>vs.length?vs.some(v=>s.answers[id]?.includes(v)):!!s.answers[id]?.length;
const priority=s=>first(has(s));
const chosen=s=>shortlist(has(s),false);
const basis=s=>priority(s)||"open";
