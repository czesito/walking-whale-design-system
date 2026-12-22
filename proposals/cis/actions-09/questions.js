// A route is an explicit request to compare particular parts of the proposed set.
// An untouched question never counts as approval, even in the combined study.
const phases=["整套先試","按鈕與連結","文字輸入","動態與合樣","共用元件與下一步"];
const other=["other","另有想法","請寫在備註裡。"];
const unsure=["unsure","還拿不準","這個決定先保留。"];
const more=rows=>[...rows,other,unsure];
const variants={
 next:[
  ["n0","N0　分筆","沿用 08 的短箭頭。適合一頁出現很多次。"],
  ["n1","N1　引線","小點接長線，末端保留分筆箭頭。和圖版標註共用一種畫法。"],
  ["n2","N2　雙線","兩條弧線合在箭頭前，像初談裡兩個人說的話。"],
  ["n3","N3　邊註","文字下方有一道細線，箭頭另起一小格，像翻到書頁邊緣。"]
 ],
 save:[
  ["c0","C0　實底","只讀動詞。短而安靜，容易與其他控制項排在一起。"],
  ["c1","C1　落款","動詞旁有一個分筆勾。按下後留在原位等候，再顯示儲存結果。"],
  ["c2","C2　印框","保留深藍實底，用白色細線在裡面再框一圈。"],
  ["c3","C3　末格","讓勾獨占右邊一格，邊線像索引卡上的分欄。整顆按鈕只能做一件事。"]
 ],
 link:[
  ["l0","L0　底線","潮藍和細底線。換行後每一行都能看出連結。"],
  ["l1","L1　註碼","加上來源編號 07，讀者可以拿它對照索引卡。只用在有真實編號的資料。"],
  ["l2","L2　引點","底線右端接一個小點。讓內文也有圖版引線的痕跡。"]
 ],
 field:[
  ["f0","F0　明框","標籤在上方，四邊等粗，方便多個欄位排在一起。"],
  ["f1","F1　刻角","保留完整框線，左上和右下各加一小段定位線。"],
  ["f2","F2　嵌題","讓標籤坐在框線上。空白、已填與編輯中都看得到標籤。"]
 ],
 error:[
  ["v1","V1　就地改正","原本的提示換成修正方法，操作位置盡可能不動。"],
  ["v2","V2　欄邊註記","保留原提示，在出錯的欄位下加一道短引線和獨立說明。"]
 ],
 send:[
  ["s0","S0　原式","封面用分筆箭頭，對話中改為圓形向上箭頭。沿用 08。"],
  ["s1","S1　接線","兩處都指向右方。輸入後，箭頭後方長出一小段引線。"],
  ["s2","S2　明說","留一小格給 Send。第一次來的人不必先猜箭頭的用途。"]
 ],
 pace:[
  ["m0","M0　直接切換","由文字、框線和位置交代結果，捲盤直接到位。"],
  ["m1","M1　落筆","箭頭輕移，逐字稿先到，捲盤在約 0.8 秒內停穩。"],
  ["m2","M2　慢收","引線和捲盤多滑一段才停下。動作約 1.1 秒，隨時能再按。"]
 ]
};
const picks={next:"n1",save:"c1",link:"l0",field:"f0",error:"v1",send:"s1",pace:"m1"};
const groups=Object.keys(variants);
const compare=id=>has=>has("scope","adopt")||
  (has("scope")&&!has("scope",id,"all","unsure"));
const single=(id,phase,name,title,lead,note,area=id)=>({
 id,name,title,phase,lead,note,trial:id,after:["scope"],skip:compare(area),rows:more(variants[id])
});
const keepOld=has=>has("shared","keep","later");
const items=[
 {id:"scope",name:"想分開比較",title:"先試一次，哪些想分開比？",phase:0,many:true,trial:"start",
  lead:"按 Next passage 換一段。想查索引、改標題或試聊天，請開「整套試用」。",
  note:"這次我用虛構的口述史檔案館試手感。讀下一段只用文字與引線，改動索引才用實底按鈕。試按和試打都不會替您填答。",
  exclusive:["adopt","all","unsure"],
  rows:[
   ["next","一般前進","比較四種引線和箭頭。"],
   ["save","確認動作","看看儲存時，深藍的重量夠不夠。"],
   ["link","放在句子裡的連結","試讀有編號和沒有編號的出處。"],
   ["field","工具欄位與填錯後的提示","比較框線和修正方法。"],
   ["send","封面與聊天的送出鍵","看一句話怎麼從封面接到小窗。"],
   ["pace","按下後的動態","同一段換頁，試三種節奏。"],
   ["all","全部都想比","逐題看不同畫法，最後再放在一起。"],
   ["adopt","建議的整套可以採用","N1 引線、C1 落款、L0 底線、F0 明框、V1 就地改正、S1 接線、M1 落筆。接著只談 08 和下一步。"],
   ["unsure","還不知道，先全部看","目前不採用任何一款。"]
  ]},
 single("next",1,"一般前進","哪一筆會帶您讀到下一段？",
  "換一款，再按 Next passage。連按兩次，試試看能否自然跟上下一段。",
  "我會保留 N1。圓點像圖版上指向細節的起筆，分開的箭頭交代下一步。在很密的工具列裡，N0 可以省下空間。"),
 single("save",1,"確認動作","哪一款最像正式確認？",
  "按 Save title，看下方的標題換掉。按 Undo 復原，再換一款比較。",
  "我先提 C1。勾配上明確動詞，能和單純閱讀分開。若您覺得勾看起來像已完成，我會讓勾只出現在結果裡。"),
 single("link",1,"內文連結","哪一種出處看得出能點，又不打斷閱讀？",
  "點 station card 查看 07 號索引卡，再按 Back to the passage 回到原句。",
  "正文裡我會先用 L0。L1 的註碼讓人聯想到學術出版物，適合需要往返查證的案例或文章。"),
 single("field",2,"工具欄位","標題從空白到填好，哪一種框線最耐看？",
  "試試 Clear 清空、Use suggestion 帶入範例，再自己改幾個字。切換樣式時會留住正在編輯的內容。",
  "工具裡通常有不只一個欄位。我會把 F0 作為日常用法，讓字和游標最明顯。F1 值得看實際效果，兩個角借自圖版取景的定位記號。"),
 single("error",2,"修正提示","發現標題留白時，哪種提示最容易接著改？",
  "按「試一次留白」會以空白標題試存。隨後可以輸入新標題，或用 Use suggestion 帶回建議。這題的範例獨立重試。",
  "我傾向 V1，減少輸入時版面移動。兩款都把焦點放回欄位，說明怎麼繼續。錯誤用文字和明確的記號指出，與圖裡的銅橘分開。","field"),
 single("send",2,"送出鍵","封面和右下角對話，要怎麼接手同一個動作？",
  "按 Try an example 或輸入一句話，再送出。到了對話裡換款，試試第二句。這是縮小的操作樣張，正式比例可看英文首頁。",
  "我想試 S1。兩處都讓字句沿水平方向出發，輸入後才長出引線。原本的長底線與小窗外框都保留。這裡沒有連上客服。"),
 single("pace",3,"按下後的節奏","連續翻閱時，哪個收尾最舒服？",
  "每一款都按兩三次 Next passage。先看捲盤，也留意第二次想按時，手是否得等。系統若開啟減少動態，三款都會直接定位。",
  "我建議 M1。按下去就能繼續讀，把比較慢的動作留在錄音機上。這個速度只管操作回應，首頁的海和潮線仍保留原來的節奏。"),
 {id:"whole",name:"整套試用",title:"這套控制項可以用到哪裡？",phase:3,trial:"whole",after:["scope",...groups],skip:h=>h("scope","adopt"),
  lead:"這裡會放進您選的版本。按「整套試用」可以在同一個畫面連著讀、查、改、存。沒選的地方會標成暫用。",
  note:"這輪先核對層級。一般前進、確認、查閱出處和修正欄位，各自需要不同的線索。還沒選定的細節會留待下次，不會因合看就自動定稿。",
  rows:more([["use","採用已選的搭配","沒有要求分開看的部分沿用第一題的建議。標成暫用的項目另議。"],["public","放在官網可以","平台和內部工具需要另試一種密度。"],["detail","只再修幾處","請在備註寫想再試的代號，其他已選部分保留。"],["hold","這套先留作參考","還不適合放進正式規範。"]])},
 {id:"shared",phase:4,name:"回看 08 的元件",title:"上輪的三件元件，哪些還想再看？",many:true,trial:"previous",exclusive:["keep","later","unsure"],
  lead:"上次您還拿不準。我把三件放在這裡，可以就地重試。這一題只談要留下哪些問題，之前選好的潮線和桌機章名都保留。",
  note:"如果只是還沒試完整頁面，可以直接選「先保留」。這不會擋住按鈕與欄位的討論。",
  rows:[["nav","章節導覽","跳章、收回或寬窄切換。"],["stories","故事切換","切換情境、接話和重讀。"],["meta","案例標籤","行業、工作與編號的關係。"],["keep","這三件可以沿用","目前沒有其他地方需要再比。"],["later","先保留","等用到下一個頁面再判斷。"],unsure]},
 {id:"reason",phase:4,name:"想釐清的地方",title:"要怎麼試，最能幫您判斷？",many:true,exclusive:["unsure"],after:["shared"],skip:keepOld,
  omit:(key,h)=>key==="gestures"&&h("shared","meta")&&!h("shared","nav","stories"),
  lead:"可以直接指出看過稿之後仍然沒把握的地方。沒有額外線索也可以跳過。",
  note:"不同疑問需要不同的樣張。若重點在風格，我會把原版與新版排在同一張紙上。若是操作，我會讓您用兩版完成同一件事。",
  rows:more([["look","想再看不同風格","形狀、字、線和留白。"],["gestures","操作還不順","手勢、按鍵、動畫或焦點位置。"],["use","想看另一個頁面","換到文章、提案或平台工具才好判斷。"],["fit","想看多件一起用","確認組成整頁後能不能一眼認出品牌。"]])},
 {id:"nextStep",phase:4,name:"下一個里程碑",title:"接下來先把哪一批放在一起試？",after:["shared","whole","scope"],
  omit:(k,h)=>k==="previous"&&h("shared","keep")||k==="tune"&&h("scope","adopt"),
  lead:"英文版會繼續往共用元件推進。中文排印仍保留獨立校樣，避免翻譯先限制英文字體和版面。",
  note:"我建議接著整理互動圖版、引線與圖說。剛採用的銅橘可以讓讀者先找到細節，接著用文字說清楚那個位置發生了什麼。",
  rows:more([["plate","互動圖版、引線和圖說","服務剖面、操作局部與文章共用。"],["states","更多欄位和回應狀態","選項、搜尋、載入、錯誤、通知和復原。"],["reading","文章與案例的長頁閱讀","目錄、引句、來源和轉介。"],["previous","回到 08 的三件元件","先確認適用情境和使用感。"],["tune","繼續修這輪的控制項","帶著這次的搭配再比較。"],["platform","先談平台工具","從反覆使用的任務決定元件密度。"]])}
];
const byId=Object.fromEntries(items.map(q=>[q.id,q]));
const label=(id,k)=>byId[id].rows.find(row=>row[0]===k)?.[1]||"";
const evaluate=createQuestionnaire(items.map(q=>({id:q.id,after:q.after,options:q.rows.map(r=>r[0]),skip:q.skip,omit:q.omit})));
function combination(state){
 return groups.map(id=>{
  const key=state.answers[id]?.find(a=>variants[id].some(r=>r[0]===a));
  const origin=key?"chosen":state.visible.includes(id)?"pending":"proposed";
  return {id,origin,key:key||picks[id],caption:label(id,key||picks[id])};
 });
}
function reportText(state){
 const text=summary(state);
 const scope=state.answers.scope||[],decision=state.answers.whole?.[0];
 if(!scope.includes("adopt")&&!["use","public","detail"].includes(decision))return text;
 const list=combination(state);
 const add=[];
 if(decision==="use"||scope.includes("adopt")){
  const defaults=list.filter(x=>x.origin==="proposed");
  if(defaults.length)add.push("沿用建議　"+defaults.map(x=>x.caption).join("、"));
 }
 const unresolved=list.filter(x=>x.origin==="pending");
 if(unresolved.length)add.push("待定　"+unresolved.map(x=>byId[x.id].name).join("、"));
 return add.length?text+"\n\n〔合樣說明〕\n"+add.join("\n"):text;
}
