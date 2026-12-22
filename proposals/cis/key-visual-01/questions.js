const families=["A","B","C","D"];
const names={A:"起浪",B:"顯影",C:"轉身",D:"潛入"};
const actions={A:"用手推起一道浪",B:"撥開墨線，露出鯨身",C:"轉動一圈立體的細線",D:"從海面往下看"};
const stills={A:"一座由線組成的浪",B:"鯨身留白的版畫",C:"一對錯開的尾鰭",D:"海面上的一道光"};
const familyName=k=>k+"　"+names[k];
const codes=families.map(k=>[k,familyName(k)]);
const unsure=["unsure","還沒決定"];
const pick=(s,id)=>s.answers[id]?.[0];
const shortlist=s=>families.filter(k=>s.answers.play.includes(k));
const onPaper=s=>families.find(k=>pick(s,"print")===k);
const inMotion=s=>shortlist(s).length===1?shortlist(s)[0]:families.find(k=>pick(s,"lead")===k);
const cuts=[["quiet","遠景，讓紙面多留一點白"],["field","中景，讓主體完整露出"],["close","近景，讓局部超出紙邊"]];
const items=[
 {id:"play",name:"想再玩的作品",title:"哪一件讓您想再玩一次？",many:true,exclusive:["none","unsure"],
  lead:"點圖或左右滑動，換按 A 到 D 試玩。試玩不會勾選答案。",
  effect:"您也可以只記下最喜歡的一瞬間，或哪裡讓您不想再動手。",
  rows:[...codes,["none","四件都沒讓我想繼續玩"],unsure]},
 {id:"print",name:"靜態主視覺",title:"哪張最像 Walking Whale？",
  lead:"四張都用同一句主張。這一題選日常會想用的畫面，可以和剛才選的不同。",
  effect:"若喜歡一張的線條，卻偏好另一張的取景，可以留下兩個代號。",
  rows:[...codes,["none","都不適合做日常主視覺"],unsure]},
 {id:"lead",name:"互動首選",title:"哪一件最值得先做深？",after:["play"],
  lead:"這題挑互動。想再試一次，可以直接按圖下的「試玩」。",
  effect:"若想把兩件作品的動作接起來，請寫下最想保留的部分。",
  skip:h=>h("play","none")||families.filter(k=>h("play",k)).length===1,
  omit:(k,h)=>families.includes(k)&&h("play",...families)&&!h("play",k),
  rows:[...codes,["open","保留幾件，再看一輪"],unsure]},
 {id:"crop",name:"圖與留白",title:"想讓讀者靠多近？",after:["print"],
  lead:"每張都保留同樣的字級和起線。這只決定第一張精修稿的取景，往後仍可隨內容調整。",
  effect:"可補充哪個部分要露出、哪個部分藏起來更有意思。",
  skip:h=>h("print","none"),
  rows:[...cuts,["mix","遠近都保留，依文字長短選用"],unsure]},
 {id:"trace",name:"從玩到讀",title:"手停下來，想帶走哪個畫面？",after:["play","print","lead","crop"],
  lead:"先動一下圖形，再切換讀法。每一種都可以直接讀到主張。",
  effect:"這裡只試圖形和文字如何接續。平台的內容與功能留待以後討論。",
  skip:h=>h("play","none"),
  omit:(k,h)=>k==="plate"&&h("print","none"),
  rows:[["keep","留下剛才的手勢，在同一張紙上讀"],["plate","回到選好的靜稿，再讀主張"],["page","讓畫面退場，另外翻到文字頁"],unsure]},
 {id:"reading",name:"第一眼的誤讀",title:"哪些印象會讓您擔心？",many:true,exclusive:["clear","unsure"],
  lead:"回想還沒看到英文時的感覺。這一題會影響下一輪要減去什麼。",
  effect:"如果只有某一件作品需要改，請註明代號。也歡迎回看前幾輪，留下還想調整的地方。",
  rows:[["sea","像海洋保育團體，或只做海洋產業"],["tech","像常見的科技公司或顧問公司"],["arts","像專做互動展覽的工作室"],["play","好玩，但會忘記繼續讀"],["quiet","太安靜，不知道可以動手"],["other","另有想法，寫在備註"],["clear","目前沒有這些顧慮"],unsure]}
];
const byId=Object.fromEntries(items.map(q=>[q.id,q]));
const evaluate=createQuestionnaire(items.map(q=>({id:q.id,after:q.after,options:q.rows.map(r=>r[0]),skip:q.skip,omit:q.omit})));
const label=(id,k)=>byId[id].rows.find(r=>r[0]===k)?.[1]||"";
