// Stop at the proposal boundary. An unasked comparison may inherit the
// recommendation only through explicit adoption. A skipped answer never does.
const phases=["整套先試","互動圖版","兩種故事","欄位與回應","合樣與下一步"];
const other=["other","另有想法","可以把想試的做法寫在備註裡。"];
const unsure=["unsure","還拿不準","這個決定留到下一次。"];
const more=rows=>[...rows,other,unsure];
const stories=[
 ["s0","S0　原圖籤","沿用 08 的並排圖籤。圖和名稱等大，選中後留一道深色底線。"],
 ["s1","S1　書側索引","編號接一根細線，讀到哪一篇，線就收到那一點。寬欄排在引句左側，手機移到上方。"],
 ["s2","S2　同一道水紋","三幅銅橘小圖坐在同一道水紋上。選中的一幅抬起，名稱下面留線。"],
 ["s3","S3　折頁","先露出每段的副題。點開一行就能在原處讀，再點一次可以合起來。"]
];
const variants={
 technique:[
  ["d1","D1　拆開兩版","先讓人看清楚構造。手指往左拖，兩層油墨會慢慢合到紙上。"],
  ["d2","D2　對準套色","先留一個小錯位，邀請人自己調整。十字一合，才看得清胸鰭周圍的細線。"],
  ["d3","D3　近看刻線","直接看完成的印樣。放大鏡跟著手移動，也能從圖說跳到指定的細節。"]
 ],
 leaders:[
  ["l0","L0　原圖版","寬圖用斜引線連到外側的名稱。圖寬不足 640 px 時，只留位置編號和圖下索引。"],
  ["l1","L1　短引線","把三個編號稍微移開。線頭指向細節，線尾可以點，不必把手指按到鯨眼上。"],
  ["l2","L2　讀到才牽線","讓目前在讀的那一處有引線，另外兩處留小編號。寬圖直接寫出正在看的名稱。"]
 ],
 caption:[
  ["g1","G1　圖下索引","先看三個短名稱，點開其中一個，說明在下一行出現。"],
  ["g2","G2　完整圖例","三段說明一起展開，可以從任一段回頭看圖。篇幅長一點，適合逐項核對。"],
  ["g3","G3　書旁小註","先出現有短直線的註解，下面才是換細節的文字連結，閱讀會更連續。"]
 ],
 first:stories,
 craft:stories,
 search:[
  ["r1","R1　局部圖錄","每筆都露出印樣的一小塊。記不得名字時，也能靠圖找到。"],
  ["r2","R2　文字目錄","只列編號、名稱和目前的勾選。更適合已有單號、想很快找到一筆資料的人。"]
 ],
 paper:[
  ["p1","P1　並排紙樣","三種紙紋並排，標明名稱和選取圓點。讓人比較看得見的差別。"],
  ["p2","P2　逐行讀差別","每行一個選項，名稱後補一小句解釋。適合需要閱讀條件才能選的地方。"],
  ["p3","P3　收進一欄","嵌題框只留目前的選擇，點開裝置原有的選單看其他選項。"]
 ],
 amount:[
  ["q1","Q1　直接輸入","整格留給數字鍵盤。一次就知道要幾張時最乾脆。"],
  ["q2","Q2　可按也可打","減一與加一放在欄位兩端。保留直接輸入，讓臨時改一兩張的人能連按。"]
 ],
 response:[
  ["a1","A1　留在動作旁","在按鈕下面用兩行字交代結果。保存成功才用綠色，失敗時原處可以重試。"],
  ["a2","A2　另留回條","把相同內容框成一張回條，成功與失敗各有底色。適合需要回頭核對的工作。"]
 ]
};
const picks={technique:"d1",leaders:"l1",caption:"g1",first:"s2",craft:"s1",search:"r1",paper:"p1",amount:"q2",response:"a1"};
const groups=Object.keys(variants);
const families={technique:"plate",leaders:"plate",caption:"plate",first:"voices",craft:"voices",search:"tools",paper:"tools",amount:"tools",response:"tools"};
const compare=area=>has=>has("scope","adopt")||has("scope")&&!has("scope",area,"all","unsure");
const single=(id,phase,name,title,lead,note)=>({
 id,name,title,phase,lead,note,trial:id,after:["scope"],skip:compare(families[id]),rows:more(variants[id])
});
const items=[
 {id:"scope",name:"想分開比較",title:"先玩一張版畫。哪幾組想細看？",phase:0,many:true,trial:"start",
  lead:"往左拖，或按 Join layers，把鯨魚和銅橘色的胸鰭印在一起。按上方「整套試用」，能換到首頁初談、工坊故事、工具和聊天。",
  note:"這是虛構的英文印刷工坊。先用一條鯨試圖版，再換到一個要找印樣、改份數、留給下一班的工作現場。所有試按都只會改畫面，只有勾選和備註會寫進回覆。",
  exclusive:["adopt","all","unsure"],
  rows:[
   ["all","三組都想比","從圖版、引線、圖說開始，接著看兩個頁面的故事，最後試欄位和回應。"],
   ["plate","互動圖版","比什麼先動、線怎麼牽，以及圖下面要留多少說明。"],
   ["voices","故事切換","把 08 原稿和三款新稿，分別放在首頁初談與工坊文章裡。"],
   ["tools","欄位和回應","找一張印樣、選紙、改份數，試著在失敗後重送和復原。"],
   ["adopt","整套建議可以採用","圖版 D1、L1、G1。首頁 S2，工坊 S1。工具 R1、P1、Q2、A1。只留下下一步。"],
   ["unsure","還不確定，先全部看","保留所有比較，不預選任何答案。"]
  ]},
 single("technique",1,"圖版第一步","第一次看到圖，您想先做哪個動作？",
  "請比較三個入口。先試 D1 合版，再到 D2 把兩組十字對齊，最後到 D3 點鯨眼或拖放大鏡。看哪一個動作最能讓人理解這件工作。",
  "我會先用 D1。看見兩層油墨分開，讀者就知道白縫是怎麼來的。D2 適合讓人親自解題，D3 適合看精細工藝。這題只決定起點，三種操作都能留。"),
 single("leaders",1,"引線和落點","哪種引線能找到鯨眼，又能看清它？",
  "在 Layers 或 Register 下試，輪流按 Eye、Fin、Corner，再直接點圖上的號碼。放大鏡模式會另外避開鏡心。手機可開「整套試用」再橫放，比較寬圖。",
  "我選 L1。手機的眼睛很小，直接壓一個數字會蓋住它。把編號移開一點，也能借用標誌裡骨節與空隙的節奏。"),
 single("caption",1,"圖說","看向胸鰭時，您想怎麼讀圖下的文字？",
  "編號、日期與說明的字級都沿用上次定稿。試著從 Fin 換到 Corner，留意眼睛要跑多遠，也看看是否需要兩段並讀。",
  "我會用 G1 作互動圖版的起點。需要轉寄、列印或逐項核對時，改用 G2 全部列出。這樣不用靠截圖猜另一段寫了什麼。"),
 {id:"use",phase:1,name:"圖版適用處",title:"哪幾處值得讀者停下來動手？",many:true,after:["scope","technique"],skip:compare("plate"),exclusive:["fewer","unsure"],
  lead:"這題會決定我把工坊裡的做法延伸到哪些元件。可以複選，也可以保留不動的地方。",
  note:"我會把分層留給需要解釋關係的服務，套準留給有前後差異的案例，局部放大留給值得細看的細節。文字本身能說清楚時就讓它安靜。",
  rows:more([["services","服務剖面","點一層就能看見這項能力在整體的位置。"],["cases","案例裡的操作局部","看一次動作會改變什麼，例如把兩份排班對齊。"],["essay","深度文章的圖版","沿著文章裡提到的位置近看線條。"],["tool","工具說明和教學","正式動手前先給一個可反覆試的小例子。"],["fewer","先只留在這篇工坊文章","其他元件先用靜圖和圖說。"]])},
 single("first",2,"首頁初談","哪一款讓人想多看一個行業？",
  "這裡用英文首頁原有的三段初談。選 Music school，讀第二句，再切換到 Archive。請特別留意，第一眼是否就知道還有別的故事可選。",
  "我會把 S2 放在首頁。三個行業各有一件小東西，沿著同一道水紋排開，不必先讀完一段談話才知道還有別的起點。"),
 single("craft",2,"工坊文章","換到工坊，想怎麼讀三個人的觀點？",
  "換到印刷工坊。從插畫師切到印刷師，按 Try the adjustment，回圖上對準套色。收起後可以繼續比較。這一題選的是文章裡的讀法。",
  "我會改用 S1。圖版已經是主角，人的名字和一句引言就足以引路。S3 可以把副題先寫出來，適合讀者一開始就知道想找哪件事的情況。"),
 single("search",3,"搜尋結果","找一張印樣，需要先看局部嗎？",
  "輸入 fin 或 03，再試一次找不到的名稱。按 Show all 回來，挑其他結果。試樣有四筆，編號和選取記號都是真正可以操作的。",
  "我建議 R1 用在有圖的內容。這些小圖直接取自上面的同一張版畫。沒有可靠的圖片時就用 R2，保留名稱和編號。"),
 single("paper",3,"少量選項","三種選項一眼能比完，怎麼排最合適？",
  "選一種紙。換款時會保留剛才的選擇。這裡的紋路用線條示意，只比較選法和佔用空間。",
  "我選 P1。當差異本來就看得見，把它直接攤開最省力。沒有外觀差異的條件，我會用 P2。選項很多才收進 P3。"),
 single("amount",3,"數量欄位","改一份和改四十份，哪款都順手？",
  "先改成 40，再改成 41。也可以按「試填 51」，看上一輪選定的就地修正。合法範圍是 1 到 50，修正後可按 Save proof。",
  "我建議 Q2 用在經常加減一的數量欄位。代碼、價格、年份等直接鍵入的資料，會保留 Q1。"),
 single("response",3,"儲存與復原","失敗、再試和復原，哪種回應最讓您放心？",
  "按「試一次失敗」，會替這張虛構印樣模擬中斷。等 Try again 出現後重送，再按 Undo。兩款都保留內容，訊息也不會自己消失。",
  "我選 A1。按鈕下面有一句確實的結果，人就能接著做下一件事。A2 很醒目，我會留給牽涉多個欄位或換手的確認。"),
 {id:"whole",name:"整套試用",phase:4,trial:"whole",title:"把剛剛選的款式放在一起，哪裡還不合？",after:["scope",...groups],skip:h=>h("scope","adopt"),
  lead:"開「整套試用」可以在五個場景裡切換。下面列出已選、建議與暫用的款式。只有明確採用時，沒要求比較的項目才會沿用建議。",
  note:"送出鍵已依「都用分筆」改成兩處都用向右的分筆短箭頭。按「聊天」可試封面和小窗。如果方向、留白或任何先前的決定需要再修，可以寫在這題備註。",
  rows:more([["use","採用已選的搭配","沒要求分開比較的項目沿用建議。未作答或標成暫用的項目繼續保留。"],["public","先用在對外頁面","平台和內部工具需要再看一次。"],["detail","有幾處想再修","請在備註寫題名或代號，會保留其餘明確選定的部分。"],["hold","這次先留作參考","先不寫進共用規範。"]])},
 {id:"nextStep",name:"下一個里程碑",phase:4,title:"接著，哪一份合樣最值得先看？",after:["scope","whole","use"],
  omit:(k,h)=>k==="revise"&&h("scope","adopt")||k==="teach"&&h("use","fewer"),
  lead:"英文版先把共用元件放進實際的閱讀和操作情境。這題決定下一輪先集中在哪一塊。",
  note:"我建議先做一篇能轉寄的英文案例。圖版、摘要、段落、引句和圖說有了共同的場地，也能看出長頁裡的節奏。中文排印留給另一份完整校樣。",
  rows:more([["reading","長文與案例閱讀","目錄、摘要、引句、圖說、來源與分享。"],["teach","服務和流程的互動圖版","把這一輪的做法帶回海洋剖面，先解釋一個真實的工作。"],["platform","平台的清單與資料操作","搜尋、標籤篩選、表格、批次操作和回應。"],["revise","先修這一輪","先處理備註或拿不準的地方。"],["type","先看中文排印","單獨處理繁體中文字體與中英文的層級。"]])}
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
 const list=combination(state),add=[];
 if(decision==="use"||scope.includes("adopt")){
  const defaults=list.filter(x=>x.origin==="proposed");
  if(defaults.length)add.push("沿用建議　"+defaults.map(x=>byId[x.id].name+" "+x.caption).join("、"));
 }
 const unresolved=list.filter(x=>x.origin==="pending");
 if(unresolved.length)add.push("待定　"+unresolved.map(x=>byId[x.id].name).join("、"));
 return add.length?text+"\n\n〔合樣說明〕\n"+add.join("\n"):text;
}
