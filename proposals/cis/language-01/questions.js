// Stable IDs belong to the decision. A preview or a page change cannot vote.
const layers=["plate","frame","category","tool"];
const proposed={plate:"b",frame:"b",category:"b",tool:"a"};
const extra=[["other","換一個方向","這幾種都不合適。"],["undecided","還沒決定"]];
const paired=[
  ["logo","主標誌","比例、留白或小尺寸的清晰度"],
  ["type","英文排印","標題、正文、編號與圖說"],
  ["ink","用色","紙白、深藍、潮藍和綠色的分工"],
  ["space","格線與間距","版面的主次和鬆緊"],
  ["drawing","第一輪圖版","書冊、瓷碗、電路板和引線"],
  ["record","分類符號與紀錄卡","縮圖、狀態和操作"]
];
const needsReview=(id,has)=>!has("route")||has("route","all","undecided",id);
const askAgain=(id,has)=>has("route","new")||
  (needsReview(id,has)&&(!has(id)||has(id,"other")));
const items=[
 {id:"route",code:"01",name:"本輪提案",title:"哪些地方想再比較？",many:true,
  lead:"可挑幾組，其餘先照樣張走。只想提意見也可以直接寫在備註。",
  change:"決定這輪要細看的範圍。試看圖稿或按鈕都不會替您作答。",
  exclusive:["accept","all","new","undecided"],
  rows:[
    ["accept","這套可以，採用建議","P2 留隙、F2 水線、M2 接面、U1 連線。接著只看先前成果。"],
    ["all","四組都想比較"],
    ["plate","P　大圖的畫法","細線、留隙或大片墨色"],
    ["frame","F　物件的取景","全貌、水線或局部"],
    ["category","M　分類圖形","物件縮成小圖，還要保留多少細節"],
    ["tool","U　操作圖示","在真正能按的工具列裡試"],
    ["new","整體方向不合，想換個出發點"],
    ["undecided","還拿不準，先看所有比較"]
  ]},
 {id:"plate",code:"P",name:"圖版畫法",title:"哪種畫法最像走路鯨魚？",many:false,after:["route"],skip:h=>!needsReview("plate",h),
  lead:"先看同一部相機，再換成筆尖和果肉。哪一款換了題材，仍像同一家工作室畫的？",
  change:"決定往後畫物件時，如何分配線、留白與墨色。取景會另外比較。",
  advice:"我選 P2。鏡圈、筆握與果皮各留一段紙白。換成深底，仍能看出兩個面怎麼接在一起。P1 可以留給需要讀細節的圖版。",
  rows:[["a","P1　細刻","用細線、排線與點刻交代材質。"],["b","P2　留隙","接合處留白，轉折處加深墨色。"],["c","P3　墨面","把形狀壓成大塊深藍，從裡面挖出關鍵細節。"],...extra]},
 {id:"frame",code:"F",name:"取景",title:"篇章開頭，第一眼想看見什麼？",many:false,after:["route","plate"],skip:h=>!needsReview("frame",h),
  lead:"換一種取景，文字和物件保持相同。可以把三種構圖各放進英文篇章試看。",
  change:"決定哪種取景會反覆出現在品牌自己的文章與章節開頭。",
  advice:"我選 F2。水平線上看見材質，線下只續畫輪廓。每個物件都有自己的形狀，海的線索留在構圖裡。讓這條線出現在開篇就夠了。",
  rows:[["a","F1　全貌","物件有完整輪廓，四周留白。"],["b","F2　水線","在同一高度切換畫法，只讓少量線條延伸到下方。"],["c","F3　局部","把讀者帶近，讓細節延伸到畫面外。"],["flex","隨內容選擇，不固定開場構圖"],...extra]},
 {id:"category",code:"M",name:"分類圖形",title:"只剩一行字高，還要留下什麼？",many:false,after:["route"],skip:h=>!needsReview("category",h),
  lead:"請先看原寸那一排。這些圖形會和英文名稱一起出現，代表物件的類別。",
  change:"決定分類圖形與大圖共用哪些特徵。品牌小圖示會另案設計。",
  advice:"我選 M2。相機用一圈紙白隔開鏡頭和機身，鋼筆在筆握處斷開，梨留下一側果皮。這三個地方都能指出物件的構造。",
  rows:[["a","M1　輪廓","外緣連續，只用必要的內線。"],["b","M2　接面","保留一處深色或一道間隙，指出接合的位置。"],["c","M3　剪影","大面積填墨，細節用底色挖空。"],["text","類別只寫名稱，不另畫圖形"],...extra]},
 {id:"tool",code:"U",name:"操作圖示",title:"工具列裡，哪組最容易上手？",many:false,after:["route"],skip:h=>!needsReview("tool",h),
  lead:"先不看標籤，試著把鋼筆這一筆標成已確認。再打開英文，換組試試。操作只影響範例。",
  change:"決定後續操作圖示以哪種筆畫開始。只比較這四個常用動作。",
  advice:"我選 U1，保留完整輪廓和動詞。像勾號這種一筆完成的動作，斷開後反而讓人遲疑。分類和操作可以共用比例與線寬，各自決定在哪裡停筆。",
  rows:[["a","U1　連線","輪廓連續，起筆和收筆用平端。"],["b","U2　分筆","在接點留空，或讓一個面加重。"],["c","U3　實心","加深工具列的視覺分量。"],["text","只用英文動詞，省略圖示"],...extra]},
 {id:"clarity",code:"U·2",name:"辨認操作",title:"遮住英文後，哪個動作會猶豫？",many:true,after:["route","tool"],
  skip:h=>!needsReview("tool",h)||h("tool","text"),
  lead:"回想第一次看見這一列的感覺。只選會誤認或需要猜的動作。若記得一開始以為它是什麼，歡迎留在備註。",
  change:"決定哪個圖形要先重畫，哪個按鈕需要一直顯示文字。",exclusive:["clear","untested","undecided"],
  rows:[["clear","四個都看得懂"],["find","查找"],["filter","篩選"],["switch","切換檢視"],["check","確認目前這筆"],["untested","還沒試過"],["undecided","說不準"]]},
 {id:"direction",code:"R",name:"重畫方向",title:"如果重畫，最該先改什麼？",many:true,after:["route",...layers],
  skip:h=>!layers.some(id=>askAgain(id,h)),
  omit:(v,h)=>v.includes(".")&&!askAgain(v.split(".")[0],h),
  lead:"可挑最在意的幾件事，或在備註裡舉一個例子。",
  change:"決定下一次要重畫物件、重新取景，或先退回更簡單的標記。",exclusive:["undecided"],
  rows:[["plate.stiff","線條太工整，少了人手留下的變化"],["plate.heavy","細節太滿，想讓紙白多一些"],["frame.sea","太像在談海洋或自然保育"],["frame.empty","留白或切線讓物件看不完整"],["category.ordinary","小圖形跟常見圖庫太像"],["category.busy","小圖太複雜，會干擾文字"],["tool.distinct","幾個動作太像，想先拉開差異"],["tool.strong","操作圖示比內容更搶眼"],["subject","換一個更貼近合作現場的題材"],["other","其他方向，可以寫在備註"],["undecided","還沒想好"]]},
 {id:"prior",code:"回顧",name:"先前成果",title:"先前的成果，有哪裡讓您不滿意？",many:true,
  lead:"可切換查看原稿片段。只點出想重看的地方，先前的定稿仍然保留。",
  change:"決定哪些舊項目需要重新檢視。沒有點到的項目會維持原樣。",exclusive:["good","unseen","undecided"],
  rows:[["good","目前沒有不滿意的地方"],...paired,["other","其他地方，可以寫在備註"],["unseen","還沒仔細看過，先略過"],["undecided","還沒決定"]]},
 {id:"issues",code:"回顧·2",name:"想調整的地方",title:"具體來說，哪裡需要再修？",many:true,after:["prior"],
  skip:h=>h("prior","good","unseen","undecided")||h("prior","other")&&!h("prior",...paired.map(p=>p[0])),
  omit:(v,h)=>v.includes(".")&&h("prior")&&!h("prior",v.split(".")[0]),
  lead:"只列出相關選項。可以在備註裡寫哪一頁、哪個尺寸，或您想保留的部分。",
  change:"把回饋落到可修改的位置。後續會先保留原版，再比較調整稿。",exclusive:["undecided"],
  rows:[["logo.shape","標誌的骨架、字標比例或疏密"],["logo.small","小尺寸或反白時看不清"],["type.level","標題和內文的分量不合"],["type.flow","閱讀時的換行、行距或段距"],["ink.warm","整體顏色的冷暖或深淺"],["ink.text","次要文字或狀態辨認吃力"],["space.ratio","圖文比例或起線"],["space.gap","段與段之間太鬆或太緊"],["drawing.style","舊圖版的題材或畫法"],["drawing.note","引線、編號或圖說的位置"],["record.symbol","舊的分類符號不夠清楚"],["record.card","紀錄卡的層級、狀態或按鈕"],["other","其他，想自己寫"],["undecided","有些不對，還說不上來"]]}
];
const byId=Object.fromEntries(items.map(q=>[q.id,q]));
const specs=items.map(q=>({id:q.id,after:q.after||[],skip:q.skip,omit:q.omit,options:q.rows.map(r=>r[0])}));
const evaluate=createQuestionnaire(specs);
const label=(id,k)=>byId[id]?.rows.find(([v])=>v===k)?.[1]||"";
function answer(state,id){return state.answers[id]?.[0];}
function chosen(state,id){
  const pick=answer(state,id);
  return ["a","b","c","text"].includes(pick)?pick:proposed[id];
}
function proofBasis(state,id){
  const val=answer(state,id);
  if(val&&val===chosen(state,id))return "已選";
  if(answer(state,"route")==="accept")return "採用建議";
  return "試排";
}
