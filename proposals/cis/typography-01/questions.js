// Each choice is one editorial decision. Letter codes never change after filtering.
const sections=[
  "標題層級","標題細節","長文閱讀","段落層級","題記與引句","圖說與編號"
];
const opt=(code,id,title,detail="")=>({code,id,title,detail});
const a=(id,t,d)=>opt("A",id,t,d), b=(id,t,d)=>opt("B",id,t,d), c=(id,t,d)=>opt("C",id,t,d);
const item=(group,id,name,title,lead,advice,pick,options,rules={})=>
  ({group,id,name,title,lead,advice,pick,options,...rules});
const items=[
  item(0,"scale","標題級差","哪一組最容易看出文章的層次？",
    "從篇名讀到章名、小節和正文。也可以先按「合看」讀整篇，再回來比較。",
    "我選 B。Marcellus 的字面夠寬，篇名有門楣的分量。到了小節，仍看得出標題與正文的界線。",
    "measured",[
      a("compact","小級差","標題接近正文，適合密集閱讀"),
      b("measured","中級差","篇名醒目，小節仍留在段落旁"),
      c("pronounced","大級差","每一層都明顯拉開")
    ]),
  item(0,"display","扉頁大字","開篇第一句要比篇名再大嗎？",
    "三款標誌一樣大。看品牌主張、標誌和下方篇名的分量。若主張與篇名同級，兩者就共用字距和行距。",
    "我選 B。留一個專用的大字級給開篇或單句。完整標誌已經很寬，標題可以讓出一些空白。",
    "opening",[
      a("same","與篇名同級","共用 H1 規格"),
      b("opening","大一級","只在扉頁或獨立單句使用"),
      c("monument","大兩級","第一句占更多版面")
    ]),
  item(0,"displayTrack","大字字距","大字的筆畫之間，要留多少空白？",
    "固定字級，看看 W 的斜邊與 e、o 的圓弧。可開「原位比較」來回切換。",
    "我選 B。舊系統的大字收了 0.03 em，Marcellus 的筆畫末端較寬。我會只收一點，讓兩個詞的界線維持清楚。",
    "close",[
      a("old","沿用舊字距"),b("close","略收"),c("zero","原生字距")
    ],{after:["display"],skip:has=>has("display","same")}),
  item(0,"displayLine","大字行距","兩行大字靠多近才舒服？",
    "字級和字距沿用前面的選擇。這裡固定換行，留意上一行的 g 和下一行的高筆畫。",
    "我選 B。上下行像一句話，字母的尾端也有地方伸展。若您喜歡一行一行慢慢讀，C 的停頓更長。",
    "even",[
      a("tight","密合"),b("even","略有空隙"),c("open","拉開")
    ],{after:["display"],skip:has=>has("display","same")}),
  item(1,"headTrack","一般標題字距","篇名與章名，哪種字距最像書名頁？",
    "三款只改 Marcellus 的字距。看 A、v、W 的斜邊，也看小寫連在一起時是否容易讀。",
    "我選 B。B5 字標的寬度留給署名。一般標題有大小寫，保留字體本來的配對間距，讀起來更連貫。",
    "native",[
      a("tight","收緊"),b("native","原生字距"),c("airy","略放")
    ]),
  item(1,"headLine","一般標題行距","篇名折成兩行時，要留多少距離？",
    "三款都在相同位置換行。比較字母下伸處和第二行頂端的距離。",
    "我選 B。篇名和章節會反覆出現，比開篇大字多留一點空間，連續讀幾節時比較安定。",
    "regular",[
      a("close","較緊"),b("regular","適中"),c("loose","舒展")
    ]),
  item(1,"wrap","標題換行","長標題換行時，要怎麼分配字數？",
    "用同一句英文做試排，讓您看自動流動與人工斷句的差別。範例會保留完整的英文單字。",
    "我選 C。像品牌主張的前半句，讓 people 和前面的動詞一起讀完，意思更明確。沒有手動標記的標題則沿用 B，按行寬自動平衡。",
    "phrase",[
      a("flow","依欄寬排滿","放不下下一個單字才換行"),
      b("balance","平衡各行","盡量讓每行寬度接近"),
      c("phrase","跟著語意停頓","優先在詞組之間換行")
    ]),
  item(2,"body","正文字級","哪段讓您願意讀到下一頁？",
    "Libre Baskerville 的行高固定為您選的 1.62 倍。請用平常拿手機的距離閱讀，不必放大。",
    "我選 B。17 px 能保留書頁裡的細節，手機上也能讀到完整的片語。若長文閱讀占比更高，我也會考慮 C。",
    "book",[
      a("small","緊湊"),b("book","日常"),c("large","放大")
    ]),
  item(2,"bodyTrack","正文字距","正文的字母要多靠近？",
    "讀同一段裡的 pencil、little 和 letters。單字內的空隙和單字之間的空白，哪一款分得最清楚？",
    "我選 B。Libre Baskerville 的預設字距已能照顧長文。小幅收放可以改變段落密度，也會改變每行能容下的字。",
    "native",[
      a("close","略收"),b("native","原生字距"),c("open","略放")
    ]),
  item(2,"measure","長文欄寬","在寬螢幕上，一行讀多遠？",
    "這一題用相同的寬版比例比較欄寬。看每行讀完後，眼睛回到左邊找下一行會不會費力。",
    "我選 B。長句有地方展開，視線也容易回到左側。手機會自動用可用寬度，這裡選的是寬版上限。",
    "reading",[
      a("narrow","窄欄"),b("reading","閱讀欄"),c("wide","寬欄")
    ],{wideOnly:true}),
  item(2,"paragraph","段落分隔","同一節的兩段話，怎麼接續？",
    "比較第二段起頭。縮排只用在連續正文，第一段和標題之後的首段都齊左。",
    "我選 B。段間的空白能呼應您選的水面留白，也保留全部段落的共同起線。C 更接近連續書頁。",
    "space",[
      a("little","短留白"),b("space","完整留白"),c("indent","次段首行縮排","段與段之間不另加空白")
    ]),
  item(2,"emphasis","正文強調","內文遇到關鍵詞，哪種語氣合適？",
    "只改同一句中的 which copy。標題依然維持正體，用潮藍強調一個詞。",
    "我選 B。真正的斜體能帶出說話的語氣，正文仍然連貫。C 適合讀者需要快速掃到結論的場合。",
    "italic",[
      a("plain","全句正體","由句意帶出重點"),
      b("italic","原生斜體","Libre Baskerville Italic 400"),
      c("bold","半粗體","Libre Baskerville 600")
    ]),
  item(3,"lead","導言字級","篇名下的第一段要獨立成導言嗎？",
    "文字和位置固定。若第一段直接沿用正文，會略過導言專用行距。",
    "我選 B。導言先交代這本書為何值得看，略大於正文就能把讀者帶進去。",
    "step",[
      a("plain","直接進入正文","沿用正文全部規格"),
      b("step","略大一級"),c("large","拉出導言")
    ]),
  item(3,"leadLine","導言行距","導言與正文之間，節奏怎麼轉換？",
    "上段用導言字級，下面接一段 1.62 倍行高的正文。只改上段行距。",
    "我選 B。19 px 的導言配 1.46 倍行高，每行 27.74 px，和 17 px 正文的 27.54 px 幾乎一樣。換段時字級變了，行與行之間的節奏仍然一致。",
    "middle",[
      a("tight","較緊"),b("middle","適中"),c("open","寬鬆")
    ],{after:["lead"],skip:has=>has("lead","plain")}),
  item(3,"openingGap","篇名下留白","篇名讀完，隔多遠開始讀第一段？",
    "比較篇名下方的淨空。第一段會依前題顯示為導言或一般正文。",
    "我選 B。讓篇名獨立，但第一段仍緊跟著它，較適合有論述也有敘事的文章。",
    "normal",[
      a("close","緊接"),b("normal","短停"),c("wide","大段留白")
    ]),
  item(3,"sectionGap","章節留白","新章節要留多長的停頓？",
    "先看上一段最後一行，再找新章名對應的第一段。章名前的留白會比後面大。",
    "我選 B。前後約三比一，讀者容易看出這個標題屬於哪一段。小節以相同比例收短。",
    "middle",[
      a("close","接續"),b("middle","分節"),c("open","另起一節")
    ]),
  item(3,"minor","第四層標題","遇到很細的分項，要怎麼標示？",
    "比較 Copy note 在小節中的位置。上方是第三層標題，下方是同一段文字。",
    "我選 B。把分項收在首行，保留前三層標題的秩序。只有段落很長時，才值得再占一行。",
    "inline",[
      a("none","只用三層","細節直接用完整句子說明"),
      b("inline","段首小標","Libre Baskerville 600，跟正文同級"),
      c("block","獨立小標","另起一行，使用 Libre Baskerville 600")
    ]),
  item(4,"kicker","題前資訊","在篇名上方，想先看到哪些資訊？",
    "這裡只決定題前那一行。圖說的編號和日期仍會保留。",
    "我選 B。編號配極短的分類，像圖版上一行能幫人查找的索引。標題本身仍是第一眼的重點。",
    "full",[
      a("number","只列編號","IBM Plex Mono"),
      b("full","編號與分類","IBM Plex Mono，分類用大寫"),
      c("none","直接讀篇名","不排題前行")
    ]),
  item(4,"kickerTrack","題前字距","題前的小字需要拉開多少？",
    "小字維持相同字級。留意數字像一組編號，還是散成幾個分開的記號。",
    "我選 C。拉開 FIELD NOTES 的大寫字母，讓分類看起來像圖版題記。編號保留比較緊的間距，數字容易被讀成一組。",
    "wide",[
      a("neutral","原生字距"),b("slight","略放"),c("wide","寬排分類","只放寬大寫分類")
    ],{after:["kicker"],skip:has=>has("kicker","none"),omit:(id,has)=>id==="wide"&&has("kicker","number")}),
  item(4,"quote","引句層級","讀者的一句話要不要獨立出來？",
    "比較問句的分量。這是一篇虛構短文裡的對話，與真實客戶無關。",
    "我選 B。引句保留內文的字性，讓讀者的聲音聽得見，同時把 Marcellus 留給文章結構。",
    "book",[
      a("inside","放在段落裡","沿用正文，略過引句行距"),
      b("book","獨立書摘","Libre Baskerville 400"),
      c("inscribed","獨立大字","Marcellus 400")
    ]),
  item(4,"quoteLine","引句行距","引句換行時，在哪裡停一口氣？",
    "字體沿用上題，三款都在相同位置折行。比較每一行之間的留白。",
    "我選 B。問句可以一口氣讀完，還能和章名分出層次。",
    "middle",[
      a("close","較緊"),b("middle","適中"),c("loose","舒展")
    ],{after:["quote"],skip:has=>has("quote","inside")}),
  item(5,"caption","圖說字級","圖說要多接近內文的分量？",
    "上方用一小段正文作對照，下方用 Inter 排同一句圖說。圖說和索引會各自定級。",
    "我選 B。14 px 和正文看得出主次，手機上也能把第二行讀完。",
    "normal",[
      a("small","較小"),b("normal","日常"),c("large","放大")
    ]),
  item(5,"captionLine","圖說行距","多行圖說要排得多密？",
    "用同一個欄寬和字級，連讀幾行。正文仍為 1.62 倍行高。",
    "我選 B。Inter 字面開闊，這個距離能看清每一行，也不會讓圖說變成另一段正文。",
    "middle",[
      a("tight","緊湊"),b("middle","適中"),c("loose","疏朗")
    ]),
  item(5,"index","編號與日期","索引數字跟圖說，多大的落差合適？",
    "編號和日期固定用 IBM Plex Mono。只變更它相對於 Inter 圖說的大小。",
    "我選 A。索引比圖說低一級，數字好找，眼睛仍會回到內容。這份校樣的小字從 13 px 起。",
    "below",[
      a("below","小一級","比圖說小 1 px"),
      b("match","同一級","與圖說同字級"),
      c("above","大一級","比圖說大 1 px")
    ],{after:["caption"],omit:(id,has)=>id==="below"&&has("caption","small")}),
  item(5,"layout","圖說編排","讀圖說時，第一眼先看到什麼？",
    "沿用目前選擇的字級和行距，將同一組編號、日期與圖說重新排列。",
    "我選 B。說明緊跟在編號與日期下方，適合反覆出現的圖版，也能讓圖說保有整行寬度。",
    "top",[
      a("inline","編號接圖說","日期放在下一行"),
      b("top","編號與日期在前","圖說另起一行"),
      c("bottom","先讀圖說","編號與日期放在圖說之後")
    ])
];
const byQuestion=Object.fromEntries(items.map(q=>[q.id,q]));
const specs=items.map(q=>({
  id:q.id, after:q.after, skip:q.skip, omit:q.omit,
  options:[...q.options.map(o=>o.id),"other","unknown","note"]
}));
const artistic=(q,v)=>q.options.some(o=>o.id===v);
const labelFor=(q,v)=>q.options.find(o=>o.id===v)?.title||
  ({other:"另有想法",unknown:"還沒決定",note:"文字回覆"})[v]||"未答";
function recommend(q,state){
  const valid=state.options[q.id]||[];
  if(q.id==="leadLine"&&state.answers.lead?.includes("large"))return "tight";
  return valid.includes(q.pick)?q.pick:q.options.find(o=>valid.includes(o.id))?.id;
}
