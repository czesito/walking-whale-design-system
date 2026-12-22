// The first choice is a recipe for unmodified areas. An explicit exception
// never inherits the default silently. Only effective answers drive the proof.
const phases=["插圖的基準","分區試印","合起來看","共用元件"];
const zones=["sea","fauna","scene","work"];
const recipes=["p0","p1","p2","p3","p4"];
const recommendation={sea:"p2",fauna:"p3",scene:"p2",work:"p1"};
const startInk=(h,k)=>h("base","mix")?recommendation[k]:recipes.find(t=>h("base",t));
const undecided=["unsure","還拿不準","先保留這個決定。可以在備註寫希望再看到的方向。"];
const other=["other","另有想法","請在備註告訴我。"];
const labels=["P0　原印","P1　雙藍","P2　銅橘","P3　藍橘","P4　手彩"];
const prints=descs=>[...recipes.map((key,i)=>[key,labels[i],descs[i]]),other,undecided];
const noPrint=h=>h("base","none");
const hasSeparate=(h,k)=>!h("places")||h("places",k,"all","unsure");
const skip=k=>h=>noPrint(h)||!hasSeparate(h,k);
const inUse=(h,k)=>hasSeparate(h,k)?recipes.find(t=>h(k,t)):startInk(h,k);
const inAll=["base","places",...zones];
const items=[
 {id:"base",phase:0,name:"日常起點",title:"哪一款適合當日常用色？",sample:"all",
  lead:"點色票後左右拖圖，和左邊的原印比。也可以直接看我建議的四區搭配，再決定要不要分區改。",
  note:"我先把 P3 放在藍鯨上。保留深藍輪廓，讓銅橘把視線引到胸鰭。放到別處，我會隨插圖的任務改變配色。按「放回版面看」可以比較。",
  rows:[...prints(["沿用 07，少數地方可以單獨加色。","用亮藍和靛藍拉開前後。","深藍線稿裡只加一處暖色。","用冷色區分層次，讓暖色標出局部。","較大面積的色塊也可以進入刻線之間。"]).slice(0,5),["mix","採用建議的四區搭配","海洋與初談用 P2，人物用 P3，案例用 P1。下一題還能指定哪些地方要改。"],["none","整套維持原印","這一輪不加色，直接談共用元件。"],undecided]},
 {id:"places",phase:0,name:"另外配色",title:"哪些地方想分開選色？",board:true,many:true,exclusive:["same","all","unsure"],after:["base"],skip:noPrint,
  omit:(k,h)=>k==="same"&&!h("base","mix",...recipes),
  lead:"先看起點用在四種插圖上的效果。只勾您想分開試的地方，其餘沿用第一題選的起點。若還沒選起點，未決定的部分會保留空白。",
  note:"一點銅橘能指向帆船，也可能讓人把操作示意裡的桌位當成警告。我建議人物、服務和案例分開看一遍。",
  rows:[["sea","海洋剖面","看深藍底上的帆、鯨和等高線。"],["fauna","人物替代圖","依序試五種海洋生物。"],["scene","初談小圖","比較紙張、音符、桌位與交會的線。"],["work","案例操作","比較七張圖上的局部變化。"],["all","四區都想試","每一區各選一次。"],["same","整套沿用起點","直接看整體，省去分區問題。"],["unsure","還不確定，先全看","四區都先保留選擇。"]]},
 {id:"sea",phase:1,name:"海洋剖面",title:"怎麼用色，最容易讀出三層？",sample:"sea",after:["base","places"],skip:skip("sea"),
  lead:"沿著三個編號看水面、洋流與海床。讓眼睛先停一下，再看最先認出的地方是不是您希望訪客注意的那一層。",
  note:"我偏好 P2。帆把眼睛帶進圖面，水下仍保留深度。P4 的海床側面很吸睛，適合比較讀者會不會反過來先看第三層。",
  rows:prints(["保留現有深淺關係。","讓洋流和海面多一層冷色。","讓小小的帆成為最清楚的暖色。","海面更亮，帆和局部等高線帶暖色。","讓海床有自己的銅橘斷面。"])},
 {id:"fauna",phase:1,name:"人物替代圖",title:"哪個版本能把不同物種放在一起？",sample:"fauna",after:["base","places"],skip:skip("fauna"),
  lead:"換一種生物，再看看下方五張縮圖。這輪只選畫法與色彩。正式採用哪個物種，仍留給每一位夥伴的故事。",
  note:"我會選 P3。讓深色輪廓保有重量，再把暖色留給殼緣、鰭或觸手。若有某一種生物特別適合另一版，請直接寫牠的名字。",
  rows:prints(["黑白縮小也能靠輪廓認出物種。","不同物種使用相近的冷色。","讓每一種生物各有一處小亮點。","暖色點出特徵，藍色承接質地。","放寬用色面積，讓每個物種有更明顯的差異。"])},
 {id:"scene",phase:1,name:"初談小圖",title:"色彩加在哪裡，還看得懂怎麼選？",sample:"scene",after:["base","places"],skip:skip("scene"),
  lead:"按檔案館、音樂教室和餐廳，看選中狀態怎麼變。底色和底線沿用定下來的規則，只有圖和引線在換色。",
  note:"我會先試 P2。這三張圖很小，只要信裡一行字、音符或桌上的圓盤有顏色，就能讓人回想起那段故事。",
  rows:prints(["維持原來的兩色筆畫。","加強冷色的深淺。","小地方著色，交會線保持原色。","小圖與交會線都有冷暖。","讓三張小圖和兩邊的說話者有更大的色差。"])},
 {id:"work",phase:1,name:"案例操作",title:"操作示意圖要多少顏色？",sample:"work",after:["base","places"],skip:skip("work"),
  lead:"先把餐廳的兩人切成八人，再看泳道和族譜。圖中的數字和操作是虛構示意。正式校對會等到能逐案參考原始素材時再做。",
  note:"我在這裡偏好 P1。訪客要看出改了什麼，冷色的分量已經足夠。您也可以試 P2 和 P3，看看暖色能否幫助快速辨認變化。",
  rows:prints(["靠線條、文字和明暗交代結果。","以亮藍與靛藍標示對象。","用銅橘指出這次操作的位置。","圖面用藍，關鍵位置用暖色。","讓不同物件有各自的色塊。"])},
 {id:"meaning",phase:1,name:"暖色的讀法",title:"桌位變橘，您直覺會怎麼讀？",sample:"detail",after:["base","places","work"],
  skip:h=>noPrint(h)||["p0","p1"].includes(inUse(h,"work")),
  lead:"這裡用一個選中的座位和一組併桌做比較。兩種狀態都能使用。若暖色像是不能預約的提醒，我就會收回它在可操作區的用途。",
  note:"顏色應該幫訪客讀懂操作。可用性和警告需要由文字說清楚，綠色依然只和狀態一起出現。",
  rows:[["focus","這是我目前選的桌位","暖色可以保留在這類示意圖。"],["caution","可能有問題，或不能預約","讓操作局部回到冷色。"],["static","只是插圖本身的顏色","讓改變前後的形狀更有差異。"],other,undecided]},
 {id:"whole",phase:2,name:"插圖合樣",title:"把這些選擇放在一起，您會怎麼用？",board:true,after:inAll,skip:noPrint,
  lead:"這裡用本輪的有效回答合看。圖上標有「待選」的地方，只暫借一款試讀。圖外的字、紙色、正式標誌與狀態色維持原樣。",
  note:"如果只有某一區太重，可以回到該題改選。我會把可以採用的部分整理成圖版規則，讓以後增畫的插圖也能遵守。",
  rows:[["adopt","採用已選的搭配","未選的部分保持原印，待確認的備註另議。"],["less","方向對，點綴再少一些","減少著色面積，先保留輪廓與重點。"],["more","值得更大膽一點","想看比手彩更鮮明的版本。"],["original","整體還是喜歡 07","這批試色留作參考。"],other,undecided]},
 {id:"shared",phase:3,name:"共用元件",title:"整理成共用元件後，哪裡需要修？",many:true,exclusive:["ok","later","unsure"],
  lead:"可以開首頁或元件手冊試用。寬螢幕看整排章名，平板與窄螢幕從右上角開潮線。故事切換和案例標籤也能獨立使用。",
  note:"這一題只收實際使用的落差。若遇到問題，請寫下裝置和操作當下發生的事。三件都可以就直接往下走。",
  rows:[["ok","這批可以","保留目前做法。"],["nav","章節導覽","寬窄切換、章名、跳章或滑回手勢。"],["story","故事切換","按鈕、接話、換故事或重讀。"],["meta","案例標籤","編號、間距或換行。"],["guide","元件手冊","還缺某種用法或可複製的例子。"],["later","還沒試元件","先只回覆插圖。"],other,undecided]},
 {id:"next",phase:3,name:"下一個里程碑",title:"接下來，先做哪一批？",
  lead:"這輪已經把章名、切換和標籤從首頁拆出來。接下來可以沿用同一套方式，從實際工作畫面找出值得共用的做法。",
  note:"我建議先整理互動圖版、引線和圖說。它們在服務、案例和長文都用得上。等英文的共用元件穩定，再獨立試中文的字體、換行和中英混排。",
  rows:[["plate","互動圖版與圖說","把海洋剖面、引線、操作局部做成能換內容的結構。"],["actions","按鈕、連結與輸入","把一般前進、確認、封面輸入和工具欄位的規則接起來。"],["read","文章和案例的長頁閱讀","目錄、圖說、引用與分享入口。"],["platform","先談未來平台的任務","釐清高頻使用的操作，順便檢視元件缺口。"],["ink","插圖再修一輪","先釐清這次的色彩選擇。"],other,undecided]}
];
const byId=Object.fromEntries(items.map(q=>[q.id,q]));
const label=(id,k)=>byId[id].rows.find(r=>r[0]===k)?.[1]||"";
const evaluate=createQuestionnaire(items.map(q=>({id:q.id,after:q.after,options:q.rows.map(r=>r[0]),skip:q.skip,omit:q.omit})));
function applied(state,area){
 const has=(id,...args)=>args.length?args.some(k=>state.answers[id]?.includes(k)):!!state.answers[id]?.length;
 if(has("base","none"))return "p0";
 return inUse(has,area);
}
