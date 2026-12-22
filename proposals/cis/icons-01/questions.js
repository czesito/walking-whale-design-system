// The silhouette, tab and extension review have independent decisions.
const shapes=[
  ["k0","K0　原版","保留目前捲尾的品牌小圖示。"],
  ["k1","K1　回游","收起尾椎，讓身體圍出一塊留白。"],
  ["k2","K2　踏步","留下弧顎、胸肋與前腳落地的姿勢。"],
  ["k3","K3　弧顎","把頭骨留在圓形的負空間裡。"],
  ["k4","K4　刻字","從定稿的英文字標取第一個 W。"],
  ["k5","K5　破水","留背弧、胸鰭與尾鰭，收起骨節。"]
];
const codes=shapes.map(r=>r[0]);
const unresolved=["unsure","還沒決定"];
const rev=(which,h)=>!h("review")||h("review",which,"unsure");
const items=[
 {id:"seeds",code:"01",name:"頭像方向",title:"品牌頭像想保留哪幾款？",many:true,exclusive:["tabonly","new","later","unsure"],
  lead:"K0 是現行版，K1 到 K5 是新稿。只圈一款就優先修這款，複選後再排順序。16 px 分頁小圖示可以另選。英文主標誌維持定稿。",
  effect:"選出值得修整的輪廓，這次不會替換目前的檔案。",
  rows:[...shapes,["tabonly","頭像先不挑，只看分頁"],["new","頭像和分頁都想看新方向"],["later","兩者先沿用現行版，這次不挑"],unresolved]},
 {id:"first",code:"02",name:"優先修整",title:"放在頭像上，先修哪一款？",many:false,after:["seeds"],
  skip:h=>h("seeds","new","later","tabonly")||codes.filter(k=>h("seeds",k)).length===1,
  omit:(v,h)=>codes.includes(v)&&h("seeds",...codes)&&!h("seeds",v),
  lead:"先看 32 px 和 64 px 的輪廓。16 px 分頁可以另選一款。",
  effect:"決定下一輪先深化哪一個頭像方向。只圈一款時會自動略過這題。",
  rows:[...shapes.map(([k,title])=>[k,title]),["tied","先讓候選並行"],["none","都不適合當頭像"],unresolved]},
 {id:"tab",code:"03",name:"16 px 分頁",title:"分頁只留 16 px，哪款最清楚？",many:false,after:["seeds"],
  skip:h=>h("seeds","new","later"),
  lead:"以下是模擬分頁。先用平常的閱讀大小看，再放大核對。這題獨立挑選，頭像沒有入選的款式也能用在分頁。",
  effect:"決定頭像與瀏覽器分頁是否需要分開處理。分頁字樣不會一起匯出。",
  rows:[...shapes.map(([k,title])=>[k,title]),["new","都辨認不清，再畫一版"],unresolved]},
 {id:"change",code:"04",name:"修整重點",title:"小圖示最值得再修哪裡？",many:true,after:["seeds","first","tab"],
  skip:h=>h("seeds","later"),
  omit:(v,h)=>v==="fine"&&(h("seeds","new")||h("first","none")||h("tab","new")),
  exclusive:["fine","unsure"],
  lead:"請從輪廓、個性和原寸辨識來看。若第一眼先想到其他東西，歡迎把代號和聯想寫在備註。",
  effect:"決定下一輪要調整的部位和力度，沒有點到的特徵先保留。",
  rows:[["fine","先照選到的樣子修細節"],["step","腳步和身體的連接要更自然"],["skull","更像定稿的頭骨與弧顎"],["spine","想看得出更多肋骨和尾椎"],["space","縮小後細節黏在一起，想再簡化"],["animal","容易聯想到鯨魚以外的形象"],["tone","還不夠沉穩，或太像一般軟體圖示"],["other","其他方向，想自己寫"],unresolved]},
 {id:"review",code:"05",name:"延伸稿回顧",title:"延伸稿裡，還想看哪一組？",many:true,exclusive:["ok","skip","unsure"],
  lead:"上輪選的 P2 留隙、M2 接面、U2 分筆已套用。取景依用途選，水線可以放在內頁，也可以整篇省略。這裡只記您希望再討論的部分。",
  effect:"若有需要，接下來會展開相關比較。先前確認的四個操作與三個分類維持原稿。",
  rows:[["ok","沒有想調整的地方"],["symbols","圖示放在一起，想再看辨識度"],["framing","想再比較水線的使用場景"],["skip","這輪只回覆品牌小圖示"],unresolved]},
 {id:"confusion",code:"06",name:"圖示辨認",title:"哪些圖示放在一起容易混淆？",many:true,after:["review"],skip:h=>!rev("symbols",h),
  exclusive:["clear","unsure"],
  lead:"先遮住動詞，憑第一眼看左右兩個圖形。看完再打開名稱。若只對其中一個有意見，可以在備註寫下代號和左右位置。",
  effect:"找出需要重畫、調整留白或保留明確動詞的圖示。",
  rows:[["clear","這幾組都分得清楚"],...comparisons.map(([a,b],i)=>["set"+i,"對照 "+String.fromCharCode(65+i)]),["other","圖庫裡的其他圖示"],unresolved]},
 {id:"contexts",code:"07",name:"水線使用場合",title:"哪裡值得試著放入水線？",many:true,after:["review"],skip:h=>!rev("framing",h),
  exclusive:["free","avoid","unsure"],
  lead:"用同一個物件在三種情境裡試排。可勾選有興趣的場合，或交由設計師逐篇判斷。沒有勾到的場合仍然保留彈性。",
  effect:"只記錄優先嘗試的場景，不會把取景綁定到版型。",
  rows:[["turn","案例內頁，觀點發生轉變時"],["opening","文章或章節的開頭"],["index","多篇內容並排的摘要"],["free","先不指定，由設計師看內容決定"],["avoid","目前先擱置水線"],["other","另有適合的場合"],unresolved]}
];
const byId=Object.fromEntries(items.map(q=>[q.id,q]));
const evaluate=createQuestionnaire(items.map(q=>({id:q.id,after:q.after,options:q.rows.map(r=>r[0]),skip:q.skip,omit:q.omit})));
const label=(id,k)=>byId[id].rows.find(r=>r[0]===k)?.[1]||"";
const pick=(s,id)=>s.answers[id]?.[0];
const chosenKeys=s=>codes.filter(k=>s.answers.seeds?.includes(k));
function priority(s){
 const group=chosenKeys(s);
 if(group.length===1)return group[0];
 return codes.includes(pick(s,"first"))?pick(s,"first"):null;
}
