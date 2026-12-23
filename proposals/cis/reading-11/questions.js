// A recommendation is a preview until it is explicitly adopted. Scope
// chooses what to compare. M0 also removes the dependent batch decision.
const phases=["先讀再做","案例怎麼說","長文怎麼讀","平台怎麼查和改","合樣與下一步"];
const other=["other","另有想法","請把希望看到的做法寫在備註裡。"];
const unsure=["unsure","還拿不準","保留這個問題，下次再決定。"];
const more=rows=>[...rows,other,unsure];
const variants={
 cover:[
  ["c1","C1　問題先行","開場先問五點的課能不能多收一個人。專案名、業務情境和圖在同一頁。"],
  ["c2","C2　圖版先行","先看四條水道和一個空位，再讀標題。讓值得細看的圖版有更大的空間。"],
  ["c3","C3　夥伴先行","把 Otter Swim Club 放在篇名的位置。適合要轉介某一項合作，或夥伴本身有辨識度的時候。"]
 ],
 summary:[
  ["k1","K1　三個重點","把要解決的問題、團隊的判斷、可以試的事各說一句。寬欄並排，窄欄上下讀。"],
  ["k2","K2　一段摘要","用一段短文把情境說完，讀者可以直接轉述。"],
  ["k3","K3　直接入文","略過摘要，跟著第一通電話進入現場。"]
 ],
 join:[
  ["j1","J1　數字旁","兩個時段剛放在一起，立刻就能打開五點的那一列。"],
  ["j2","J2　讀完理由","先讀完我們怎麼判斷，再從引句後面動手。"],
  ["j3","J3　篇末再試","故事先讀到底。把操作留給想繼續探索的人。"],
  ["j0","J0　只讀案例","這篇不帶人進平台。課表仍然可以從導覽開啟。"]
 ],
 toc:[
  ["t1","T1　隨讀索引","寬頁左邊常駐章名，窄頁點目前章名才展開。換章時會跟著標出位置。"],
  ["t2","T2　篇首目錄","開始就能順著讀完各節標題。正文從目錄下方開始。"]
 ],
 meter:[
  ["h1","H1　年層","用二十道細線標出閱讀進度，旁邊保留百分比。"],
  ["h2","H2　頁邊線","閱讀進度是一道從左往右的細線，旁邊仍有百分比。"]
 ],
 quote:[
  ["v1","V1　靠線","引句向內退一點，沿用圖說旁的細直線和潮藍色。"],
  ["v2","V2　上下留線","深藍引句和正文同起線。用上下兩條細線留出停頓。"],
  ["v3","V3　開引號","放大一枚起首引號，讓這段話有比較明顯的聲音。"]
 ],
 notes:[
  ["e1","E1　原處展開","點 Read the note，補充資料就在原句下方出現，再點可以合起。"],
  ["e2","E2　文末對照","點 See note 01 到篇末看，再按 Return to the passage 回到出發的位置。"]
 ],
 share:[
  ["f1","F1　帶走摘要","帶走篇名、來源、簡短背景與這篇談的問題。"],
  ["f2","F2　帶走一句話","保留篇名和來源，摘出一句最想分享的原文。"],
  ["f3","F3　不留摘錄區","讀完直接接下一篇。可以照平常習慣自行選取原文。"]
 ],
 list:[
  ["b1","B1　緊湊並讀","寬頁可對照欄位。窄頁把細節放在課名下面，時間和剩餘名額始終看得到。"],
  ["b2","B2　名額刻度","每一格代表一個名額。已預約用實線，暫留用斜紋，可供預約的留空。數字仍然保留。"],
  ["b3","B3　完整表格","每個數字各有一欄。手機可以左右滑表格，時間固定在左邊。"]
 ],
 filters:[
  ["z1","Z1　常用條件在外","餘額和狀態標籤常駐。窄欄把場館與課種收進 Filters，寬欄則直接展開。"],
  ["z2","Z2　收在一起","只留搜尋和 Filters。需要縮小範圍時才展開，收起時保留條件和筆數。"]
 ],
 inspect:[
  ["o1","O1　原列展開","明細就在選中的一列下面。處理完還看得見上一筆與下一筆的關係。"],
  ["o2","O2　側頁或底頁","寬螢幕從右側讀，手機從下方開。收起後回到原本那一列。"]
 ],
 select:[
  ["m1","M1　直接勾","每行留著勾選格，兩三筆可以直接連著選。"],
  ["m2","M2　先按選取","平時讓欄寬留給資料。按 Select 才進入多選，按 Done 收掉。"],
  ["m0","M0　保留單筆","這種清單只需要逐筆開啟，暫時不提供批次處理。"]
 ],
 batch:[
  ["a1","A1　直接標記","清楚列出選取數量後，按 Mark checked 立即更動，結果旁可復原。"],
  ["a2","A2　先讀清單","先按 Review selection 看每個時間和課名，再一起確認。仍可復原。"]
 ]
};
const picks={cover:"c1",summary:"k1",join:"j1",toc:"t1",meter:"h1",quote:"v1",notes:"e1",share:"f1",list:"b1",filters:"z1",inspect:"o1",select:"m1",batch:"a2"};
const groups=Object.keys(variants);
const families={cover:"case",summary:"case",join:"case",toc:"essay",meter:"essay",quote:"essay",notes:"essay",share:"essay",list:"desk",filters:"desk",inspect:"desk",select:"desk",batch:"desk"};
const included=(id,h)=>!h("scope")||h("scope","all","unsure",families[id]);
const compare=id=>h=>!included(id,h)||id==="batch"&&h("select","m0");
const single=(id,name,title,lead,note)=>({
 id,name,title,phase:["","case","essay","desk"].indexOf(families[id]),lead,note,trial:id,after:id==="batch"?["scope","select"]:["scope"],skip:compare(id),rows:more(variants[id])
});
const items=[
 {id:"scope",name:"想分開比較",title:"從一個空位開始，想細看哪幾組？",phase:0,many:true,trial:"start",
  lead:"這輪要定案例怎麼說、長文怎麼讀，以及清單怎麼操作。點「完整試讀」可以從案例走進 17:00 那堂課，試著暫留最後一個名額。",
  note:"我沿用官網英文版的 Otter Swim Club。會員、預約與場館整合是既有專案範圍，電話情境、暫留規則與課表都為示意。請看這套做法能否延伸到其他合作和工具。每組都可以只試用，不作答。",
  exclusive:["all","adopt","unsure"],
  rows:[
   ["all","三組都想比","從案例一路試到批次操作。建議放在最前面，試看不會代答。"],
   ["case","案例的說法","比較開場、重點摘要、何時讓讀者實際試。"],
   ["essay","長文閱讀與轉介","比較目錄、進度、引句、補註和分享給同事的摘錄。"],
   ["desk","平台清單與資料操作","比較列表、篩選、明細、一次選多筆和確認。"],
   ["adopt","直接採用整套建議","C1、K1、J1，T1、H1、V1、E1、F1，B1、Z1、O1、M1、A2。接著只選下一步。"],
   ["unsure","還不確定，先全部看","保留所有比較，不預選答案。"]
  ]},
 single("cover","案例開場","第一眼，哪一版最想讀下去？",
  "假設一位朋友把這篇轉給正在找系統夥伴的人。先看開頭，想想他能不能明白這件工作和自己有什麼關係。",
  "我建議 C1。即使不認識這家游泳俱樂部，也能理解有人等著我們回答的那幾秒。真正的合作細節和數字，正式發表前會另行核對。"),
 single("summary","重點摘要","讀者只有半分鐘，應該先看到什麼？",
  "三種排法接在同一個標題後面。試著用自己的話講出這件工作裡最重要的判斷。",
  "案例我選 K1。明確分出問題、決定與試用方式，便於夥伴會前掃讀。普通文章我會沿用較短的導言，避免每篇都像報告。"),
 single("join","從案例進入試用","何時讓讀者接手做這個判斷？",
  "先選一處入口試試。打開 17:00 後按 Hold one place，看看名額怎麼變，再按 Undo hold。Return to the case 會帶您回到出發的那一段。",
  "我選 J1。讀者正好看見 21 筆預約和 2 筆暫留，適合當場驗算。只有可以安全示範、也不需要使用客戶資料的案例才提供這個入口。"),
 single("toc","長文目錄","長文章要先亮出整份目錄嗎？",
  "試著找到 Draw the handover。T1 窄頁要先點 Contents。選章會打開完整長文，可以來回跳幾次。",
  "T1 適合在手機讀完一篇，也方便桌機回查。若讀者主要是來找某一段操作說明，T2 能把各節名稱一次列出。"),
 single("meter","閱讀進度","捲到一半，哪種提示最不礙事？",
  "在英文稿裡上下捲動，或按「試讀中段」。這是文章的實際閱讀位置。問卷最上方的粗橫條另計填答進度。",
  "我選 H1。二十道年層有實際用途，也能在細節裡保留品牌的辨識度。若小螢幕上太密，H2 會更輕。"),
 single("quote","引句","哪種停頓讓您願意再讀一次？",
  "這句是 Walking Whale 自己文章裡的判斷。三款沿用同一個引句字級，換的是線條、位置和語氣。",
  "我會先用 V1。它和上一輪選定的 G3 有親緣，視線讀完一旁的註記，很容易回到正文。需要逐字核對的引述也可以試 V2。"),
 single("notes","補註與返回","想知道一個例子從哪裡來，怎麼讀？",
  "點示例中的連結，確認讀到補充資料後，還找不找得到剛才停下來的地方。",
  "E1 適合一兩句解釋。很多篇外部文獻需要一起核對時，我會保留 E2。這題選日常的做法。"),
 single("share","轉給同事","轉介給一位還不認識我們的人，想帶走哪段？",
  "按 Copy passage 可以真的複製摘錄，方便比較長短。這份離線稿只有文字和來源，沒有假裝存在的網站連結。沒有送出訊息的功能。",
  "我建議 F1，讓沒看過文章的人也知道我們在討論什麼。摘錄是另一次複製，填完問卷仍需用上方「回覆」複製答案。"),
 single("list","清單讀法","找出剩一個名額的課，哪款最好掃？",
  "比較相同的幾堂課。可以點時間或名額欄排序，再打開任何一列。用手機看 B3 時，試試向左滑。",
  "我建議 B1。時間、課名、可用名額放在同一眼能看完的位置。B2 適合需要察覺使用情況的場合，B3 留給要逐欄核對的工作。"),
 single("filters","搜尋和篩選","常用條件值得一直留在畫面嗎？",
  "想找五點還剩一位的課，可以輸入 17，再選 One left。試一個不存在的時間，看清除後能不能重新開始。",
  "我選 Z1。常查的條件和筆數同時露出，課種與場館在窄欄收進 Filters。若大多數人直接找單號，我會偏向 Z2。"),
 single("inspect","單筆明細","打開一筆資料，想保留多少清單？",
  "按「開五點這堂」或點課名。暫留最後一位，復原，再回到清單。兩種視窗都能操作，關閉明細後再選款式。",
  "先用 O1，因為人經常在比較相鄰的兩個時段。若編輯步驟會更長，需要專心填寫，我會改用 O2。"),
 single("select","多筆選取","一次要核對幾堂課，怎麼開始最自然？",
  "M1 直接勾兩筆。M2 先按 Select。M0 只看單筆，選這款就不用再比批次確認。選取範圍限於篩選後的結果，移除的勾選會有提示。",
  "我選 M1 給每天反覆核對的工作。一般官網的公開清單，保留 M0 就夠了。"),
 single("batch","批次確認","一次改幾筆，需不需要先看明細？",
  "已在示例勾兩筆，您可以改選。試著標成已核對，再用 Undo 復原。這題只決定確認步驟，結果仍留在動作旁邊。",
  "我選 A2。多筆一起動時，比起只看到一個數量，能先讀到課名和時間更安心。若是很輕、可以完全復原的日常動作，也可以選 A1。"),
 {id:"whole",name:"整體決定",phase:4,trial:"whole",title:"把選好的排法連起來，讀得順嗎？",after:["scope",...groups],skip:h=>h("scope","adopt"),
  lead:"按「完整試讀」，三個頁籤會用您選的版本。凡是暫用的款式都還沒定。若只想看某一組，其餘建議要等您同意才算採用。",
  note:"第 10 輪的首頁變動另放在 Homepage。初談改用 S1，每九秒換一則，第一次操作即停止。服務與工具教學用拆層、短引線和書旁小註。若有想調整的地方，可以在這題備註。",
  rows:more([["use","採用已選的搭配","沒有要求細看的組別沿用建議。標成暫用的繼續保留。"],["tune","保留方向，還有幾處想修","下一題可選想再試的地方。"],["hold","這份先當參考","先不要把這些版本納入共用規範。"]])},
 {id:"revise",name:"要再校的地方",phase:4,title:"下一次需要再看什麼？",many:true,exclusive:["unsure"],after:["whole","scope","join","share","select"],skip:h=>h("scope","adopt")||h("whole","use"),
  omit:(key,h)=>key==="link"&&h("join","j0")||key==="clip"&&h("share","f3")||key==="many"&&h("select","m0"),
  lead:"只勾值得再花一輪的地方。可以用備註寫您試到哪一步，也可以只寫覺得不順的感受。",
  note:"我會先把影響理解和操作的問題修好。若對畫面風格仍有保留，也歡迎指出最不像 Walking Whale 的地方。",
  rows:more([["case","案例的說服力","重點、語氣、圖版或可信度。"],["link","從文章到工具","進入時機與如何回來。"],["reading","長文的閱讀節奏","目錄、章節、引句、補充資料。"],["clip","轉介摘錄","內容、長度和來源。"],["tools","工具的資訊量","搜尋、欄位與窄螢幕的資料密度。"],["many","一次修改好幾筆","勾選範圍、確認與復原。"],["home","首頁初談或服務","輪播提示、第一次操作後的停留，或服務的拆層。"]])},
 {id:"nextStep",name:"下一個里程碑",phase:4,title:"接下來，想在哪一步再看合樣？",after:["scope","whole","select"],
  omit:(k,h)=>k==="tune"&&h("scope","adopt"),
  lead:"這一題只排下一步的順序。若已指出這輪要修的地方，我會一併保留。",
  note:"我建議接下來做內容索引與轉介。讓第一次來訪的人找得到適合自己的案例，也讓回訪者能迅速找到上次讀過的那一篇。",
  rows:more([["index","文章、案例索引與轉介","從首頁找到一篇，再看傳給別人的預覽圖與短介紹。"],["states","更完整的平台工作","載入、空狀態、回應中斷、衝突和交接。"],["system","整理元件手冊","盤點舊版、對應新規範、適用條件和範例。"],["tune","再修本輪","用更多變體或不同內容驗證。"],["business","商務文件","初談紀錄、提案、報價與黑白排版。"],["type","繁體中文排印","另開校樣比較字體、中英文比例與長頁。"]])}
];
const byId=Object.fromEntries(items.map(q=>[q.id,q]));
const label=(id,k)=>byId[id].rows.find(row=>row[0]===k)?.[1]||"";
const evaluate=createQuestionnaire(items.map(q=>({id:q.id,after:q.after,options:q.rows.map(r=>r[0]),skip:q.skip,omit:q.omit})));
function combination(state){
 return groups.map(id=>{
  const key=state.answers[id]?.find(a=>variants[id].some(r=>r[0]===a));
  const origin=id==="batch"&&state.answers.select?.includes("m0")?"inactive":key?"chosen":state.visible.includes(id)?"pending":"proposed";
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
