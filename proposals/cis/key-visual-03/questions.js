const open=["unsure","還沒決定"];
const other=["other","其他想法，寫在備註"];
const phases=["品牌信念與用語","主視覺與操作","官網與平台的任務","共用元件改版"];
const surfaces=[["note","F1　一行說清楚，把畫面留給浪"],["display","F2　業務說明排成兩行大字"]];
const inlets=[["near","L1　從眼前的水紋潛入"],["roll","L2　沿著浪的肩部潛入"]];
const depths=[["deep","R1　深藍，光從手勢的位置照進來"],["pearl","R2　淺水，讓珍珠白一路延續"]];
const lenses=[["know","P1　從夥伴多年練成的本事說起"],["together","P2　先談雙方一起想出的新做法"]];
const promises=[["intent","說明我們希望找到願意長期合作的夥伴"],["stay","說明上線以後仍會一起工作"],["specific","只說明會一起商量上線後的安排"]];
const many={many:true,exclusive:["unsure"]};
const areaRows=groups.map(g=>[g.id,g.name+"（"+g.parts.length+"）"]);
const forTopic=(h,k)=>!h("areas",...groups.map(g=>g.id))||h("areas",k);
function needsHelp(h,k){
 if(k==="touch")return h("tested","touch")||!h("tested")||h("tested","unsure");
 if(k==="mouse")return h("tested","mouse")||!h("tested")||h("tested","unsure");
 return true;
}
const items=[
 {id:"voice",phase:0,name:"理念的第一句",title:"先讓夥伴聽見哪個意思？",
  lead:"主張保留 We work with people before we work on systems。接下來這一句，會讓來訪的人知道我們如何看待他。",
  effect:"選中的英文會帶到水下的理念段。若希望兩句分開用，可以在備註指定場合。",
  rows:[...lenses,["each","初次見面用 P1，回顧合作時用 P2"],other,open]},
 {id:"promise",phase:0,name:"長期合作",title:"對外能把承諾說到哪裡？",
  lead:"Bespoke 讓人聯想到量身製作。合作會持續多久，需要另一句話說明。這裡挑公開場合也說得出口的版本。",
  effect:"用詞會跟著選擇改變。正式責任仍依各次合作約定。",
  rows:[...promises,other,open]},
 {id:"origin",phase:0,name:"命名故事",title:"名字的故事，想說到哪一層？",
  lead:"取名先有 Walking Whale。對藍鯨的感受和對合作的期許，是這個名字後來長出的意思。三段可以分開用。",
  effect:"這會決定公開品牌故事的篇幅。私人短文保留在訪談裡。",
  rows:[["name","只講英文名字和那個平常的動作"],["shore","再講藍鯨本來就很了不起，讓人想像那一步"],["invitation","說到一起讓深處的本事被看見"],["private","暫時不公開命名故事"],other,open]},
 {id:"pod",phase:0,name:"鯨群",title:"「鯨群」這個詞要留在哪裡？",after:["origin"],skip:h=>h("origin","private"),
  lead:"值得深交的人可以是同行、合作方或內部夥伴。這一題決定稱呼會不會出現在公開文字中。",
  effect:"若擔心讓人誤會成會員制或海洋保育，可只保留在內部。",
  rows:[["inside","內部談信任時用，對外稱 partners"],["story","只在長篇品牌故事裡出現"],["public","可以用來稱呼長期合作的群體"],["omit","暫時收起來"],other,open]},
 {id:"principle",phase:0,name:"工作原則",title:"如何交代精準和人的關係？",
  lead:"「精準為先，溫度隨後」曾讓您覺得和「先與人同行」有衝突。我的理解是，先聽懂一個人的處境，才有機會把事情做準。",
  effect:"只處理這條工作原則。主張、標誌和標準字不變。",
  rows:[["listen","用「先聽懂，才做得準」作工作原則"],["inside","把這個意思留在內部，對外只留原主張"],["original","保留原句，重新交代它的使用場合"],other,open]},
 {id:"cover",phase:1,name:"水面封面",title:"第一眼，哪個分量剛好？",
  lead:"兩款都用定稿標誌和 Bespoke AI systems and software。換排法，看看第一眼是否同時想玩，也知道我們做什麼。",
  effect:"只挑封面層級。M2 的慢游和 H2 的引線已經採用。",
  rows:[...surfaces,["split","寬螢幕用 F2，手機用 F1"],other,open]},
 {id:"cut",phase:1,name:"入水的那條線",title:"從哪一條線穿過去更自然？",
  lead:"兩款都直接取 A 裡的一條線。按「沿線」可以找到那一筆，往回捲就能看它如何回到原來的位置。",
  effect:"試過停在中間和反向浮回後，再決定哪一款值得精修。",
  rows:[...inlets,["again","兩款都還有斷開的感覺"],other,open]},
 {id:"paper",phase:1,name:"水下閱讀",title:"服務和夥伴在哪裡比較好讀？",
  lead:"用同一組服務和公開案例，來回試試深藍和淺水。這裡只看閱讀的亮度和留白。",
  effect:"主視覺校樣會沿用您選的底色。日常文件仍用珍珠白。",
  rows:[...depths,other,open]},
 {id:"tested",phase:1,name:"操作方式",title:"這次實際試了哪些操作？",
  lead:"滑鼠移入畫面就能控制兩軸。手機可從引線或圓點往任一方向拖，其他地方直接往上滑就下潛。",
  effect:"只會追問您有用過的操作。看影片也可以回答文字和構圖。",
  many:true,exclusive:["watch","unsure"],rows:[["touch","手指在觸控螢幕上拖動"],["mouse","滑鼠或觸控板移動指標"],["keys","鍵盤或段落切換鍵"],["watch","只看影片或靜稿"],open]},
 {id:"feel",phase:1,name:"互動修整",title:"哪個動作還需要修？",after:["tested"],many:true,exclusive:["fine","unsure"],
  skip:h=>h("tested","watch"),omit:(k,h)=>["grip","scroll"].includes(k)?!needsHelp(h,"touch"):["chase","delay"].includes(k)?!needsHelp(h,"mouse"):k==="vertical"&&!needsHelp(h,"touch")&&!needsHelp(h,"mouse"),
  lead:"請在全幅試。動作太敏感、太遲鈍或不容易發現，都會改變下一步的處理。",
  effect:"若只有特定裝置需要調整，寫下裝置和感受即可。",
  rows:[["grip","手指不容易抓到引線"],["scroll","往上滑會誤推浪，或推浪會誤下潛"],["chase","滑鼠一經過，浪追得太緊"],["delay","滑鼠離開了，浪還追不上"],["vertical","上下的變化不夠明顯"],["pace","下潛太快，還來不及看"],["long","仍然要捲太久"],["switch","切換段落時容易迷路"],other,["fine","這次操作都順手"],open]},
 {id:"arrival",phase:1,name:"一眼讀懂",title:"只看封面，還缺什麼？",
  lead:"先把網頁捲回水面。假設有位朋友只收到這張封面，他能知道何時該來找 Walking Whale 嗎？",
  effect:"需要補什麼資訊會決定主次順序，不會自動改動已定稿標誌。",
  rows:[["clear","現在已經夠清楚，保留這個分量"],["plain","補一句更白話的工作內容"],["why","需要更早看到合作方式"],["example","需要一個短短的實例"],other,open]},
 {id:"first",phase:2,name:"第一次來訪",title:"初訪者最值得完成哪一件事？",
  lead:"先前說過，網站會有真正能做事的地方。先選一個能看出成效的結果，功能清單可以晚一點再談。",
  effect:"這會決定第一條需要畫出步驟的公開流程。",
  rows:[["fit","帶著一個問題來，判斷彼此適不適合"],["example","找到能轉給同事的合作實例"],["note","把目前的難題整理成可以討論的摘要"],["meet","和我們約一次有準備的初談"],["try","親手用一項公開工具，得到一份有用的結果"],["other","有其他構想，寫在備註"],["later","平台構想等下一次再談"],open]},
 {id:"evidence",phase:2,name:"夥伴內容",title:"一段合作最值得先看到什麼？",
  lead:"目前只排名稱和具體工作內容。若能再多留一段，哪種資訊最能讓合適的人想找我們？",
  effect:"會影響案例的編輯方式。成效或引述只採已確認能公開的資料。",
  rows:[["turn","一起改變了哪個原本的想法"],["use","做出來的東西，怎麼用在日常工作裡"],["people","兩邊的人各帶來什麼專業"],["measure","有資料支持的前後差別"],["none","第一頁維持名稱與工作內容就好"],other,open]},
 {id:"inquiry",phase:2,name:"開始接觸",title:"最初願意請對方提供多少資訊？",after:["first"],
  skip:h=>h("first","example","try","later"),
  lead:"假設對方不熟技術，還沒有寫規格。先選他願意走完的第一步。",
  effect:"會決定先試一個按鈕、一個欄位，還是能回頭修改的分段表單。",
  rows:[["talk","自由描述一件事，留一個聯絡方式"],["guide","用幾個問題把情境整理清楚"],["private","先讓他自己整理，決定分享時才留資料"],["direct","直接約時間，其他事當面談"],other,open]},
 {id:"returning",phase:2,name:"再次來訪",title:"誰會有理由經常回來？",...many,exclusive:["later","unsure"],
  lead:"可以選幾種人。已經知道的用途可以先寫，不必在這裡公開還沒有準備好的產品想法。",
  effect:"只為確定有需要的對象追問任務。尚未決定會保留後面的選擇。",
  rows:[["reader","反覆找文章、案例或轉介資料的人"],["partner","已經在一起工作的夥伴"],["member","會經常使用平台工具的人"],["team","走路鯨魚自己的成員"],other,["later","回訪情境留到平台訪談"],open]},
 {id:"collab",phase:2,name:"合作中的任務",title:"合作進行中，最想先解決什麼？",after:["returning"],...many,
  skip:h=>h("returning")&&!h("returning","partner","team","other","unsure"),
  lead:"想像夥伴下一次打開手機，手上只剩一分鐘。他要做完哪件事才算有用？",
  effect:"勾選只排研究先後，不會建立專案空間或接上任何資料。",
  rows:[["status","看上次決定、下一步和誰負責"],["approval","比較兩個版本，留下選擇或修正"],["file","找到最新的交付物和版本"],["request","提出新問題並追蹤回應"],["work","直接進入正在用的系統"],other,open]},
 {id:"outcome",phase:2,name:"工具的結果",title:"離開工具時，使用者帶走什麼？",after:["first","returning"],
  skip:h=>h("first")&&h("returning")&&!h("first","try","other","unsure")&&!h("returning","member","other","unsure"),
  lead:"可以先只談結果。沒有必要透露工具背後的邏輯或尚未公開的計畫。",
  effect:"不同結果分別需要下載、儲存、分享、歷程或狀態回饋。這一輪不決定技術。",
  rows:[["one","一份當場可用的結果或檔案"],["save","可以下次繼續做的工作"],["share","一個能邀別人加入或回覆的項目"],["task","已完成的一件事和可查驗的紀錄"],["later","用途等下一次再談"],other,open]},
 {id:"reach",phase:3,name:"元件的適用範圍",title:"共用元件第一批要照顧到哪裡？",
  lead:"公開閱讀和每天反覆操作，對字距、密度與動作的要求不一樣。先定第一批用在哪些地方。",
  effect:"這會決定是否同時試兩種密度。客戶自己的品牌不會被套上 Walking Whale 的識別。",
  rows:[["public","先做公開官網和文章"],["desk","官網和登入後的工作畫面都要試"],["tools","官網、平台與內部常用工具"],["client","也要能給客戶產品換色、換品牌"],other,open]},
 {id:"areas",phase:3,name:"要檢視的範圍",title:"想先逐件看哪些舊稿？",many:true,exclusive:["all","delegate","unsure"],
  lead:"我已經把現有的 30 組元件、11 種版型整理成英文圖錄。這裡只挑要打開的範圍，下一題再圈選要重畫的項目。",
  effect:"交給我排的話，只問共同原因就看三組新舊對照，稍後仍可回來挑。",
  rows:[["all","把 41 件都列出來"],...areaRows,["delegate","先由設計師排，直接看新稿"],open]},
 {id:"stock",phase:3,name:"舊稿逐件圈選",title:"哪幾件希望重新設計？",after:["areas"],many:true,exclusive:["none","unsure"],
  skip:h=>h("areas","delegate"),omit:(k,h)=>catalog.some(r=>r[0]===k&&!forTopic(h,r[2])),
  lead:"展開每一組看實際截圖。每件勾選後會看到我的改法和一個選答問題。可直接採用建議，或寫想換的原因和風格。沒勾的先不表態。",
  effect:"只評估這些元件現在的用法。字體、Logo 和小圖等定稿資產維持原樣。",
  rows:[...catalog.map(([k,name])=>[k,name]),["none","這輪先不指定單件"],open]},
 {id:"reasons",phase:3,name:"改版的原因",title:"舊稿最常在哪裡不對勁？",after:["areas","stock"],...many,
  skip:h=>h("stock","none"),
  lead:"這一題找共同的問題。只屬於某一件的細節，可以寫在前一題那件下面。",
  effect:"下一批草稿會針對這些問題做比較。",
  rows:[["generic","太像一般軟體公司的介面"],["old","跟現在的字、圖版和標誌接不起來"],["blocks","框、底色和標籤太多"],["air","留白太多，工作時掃讀太慢"],["priority","看不出哪一個地方能按、哪一步最重要"],["feedback","出錯、等待或完成時，回應不夠清楚"],["phone","手機上不好讀或不好操作"],other,open]},
 {id:"action",phase:3,name:"按鈕與連結",title:"第一個動作要有多醒目？",
  lead:"舊稿的預約按鈕是綠色的。新稿把綠色留給狀態，主要動作用深藍，方向箭頭沿用分筆。先看「開始對話」和「看作品」哪個該先被看到。",
  effect:"只試兩種動作如何排在一起。下一輪才會展開尺寸、鍵盤焦點和各種狀態。",
  rows:[["solid","A1　主要動作深藍實底，次要動作留線"],["rule","A2　兩個動作都用文字和引線"],["both","送出時用 A1，閱讀與換頁用 A2"],["keep","保留現有結構，更新色彩和圖示即可"],other,open]},
 {id:"entry",phase:3,name:"服務與條目",title:"什麼時候該給內容一個框？",
  lead:"用同一項服務試排。一款像可以單獨收下的圖版，另一款像連著讀的書目。",
  effect:"會影響案例、服務清單與可單獨引用的條目。",
  rows:[["bound","B1　保留邊界，像可以單獨拿出來的圖版"],["list","B2　拿掉四周邊框，靠編號和留白分段"],["both","單獨引用用 B1，連續閱讀用 B2"],["keep","舊稿的層級比較適合"],other,open]},
 {id:"input",phase:3,name:"填寫欄位",title:"填寫區域要怎麼被看見？",
  lead:"切換到錯誤時的樣子，看看是完整框線還是書寫底線，能讓人更快知道哪裡要修。",
  effect:"這是視覺試排，不收集姓名或電子郵件。日後會另測可操作的表單。",
  rows:[["frame","C1　保留完整框線和清楚的欄名"],["line","C2　保留書寫底線，像紙上的簽名欄"],["both","工作表單用 C1，極短的初談表單試 C2"],["keep","舊版欄位比較清楚"],other,open]},
 {id:"next",phase:3,name:"下一個驗證情境",title:"要先拿哪個任務檢驗新元件？",after:["first","returning","collab","outcome","reach"],
  omit:(k,h)=>k==="project"&&(h("reach","public")||h("returning")&&!h("returning","partner","team","other","unsure"))||k==="tool"&&h("first")&&h("returning")&&!h("first","try","other","unsure")&&!h("returning","member","other","unsure"),
  lead:"我會先整理資訊和動作的順序，再做元件的狀態與操作。選一件最適合拿來驗證的事就好。",
  effect:"若想先糾正這一輪的品牌敘事或主視覺，請在這一題寫下優先順序。",
  rows:[["designer","交給設計師依這次回答安排"],["read","用手機找到合適案例，轉給同事"],["talk","從一個實際困難開始，完成第一次聯絡"],["project","找出最新版本並留下決定"],["tool","試用工具，取得一份能帶走的結果"],["refine","先修這輪提案，再往下走"],other,open]}
];
const pick=(s,k)=>s.answers[k]?.[0];
const byId=Object.fromEntries(items.map(q=>[q.id,q]));
const evaluate=createQuestionnaire(items.map(q=>({id:q.id,after:q.after,options:q.rows.map(r=>r[0]),skip:q.skip,omit:q.omit})));
const label=(id,key)=>byId[id].rows.find(r=>r[0]===key)?.[1]||"";
const sceneGroups={voice:lenses,promise:promises,cover:surfaces,cut:inlets,paper:depths};
const real=(id,key)=>sceneGroups[id]?.some(r=>r[0]===key);
function chosen(s,base,narrow=false){
 const o={...base};
 for(const id in sceneGroups)if(real(id,pick(s,id)))o[id]=pick(s,id);
 if(pick(s,"cover")==="split")o.cover=narrow?"note":"display";
 if(pick(s,"voice")==="each")o.voice="know";
 return o;
}
