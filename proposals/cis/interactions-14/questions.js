const surveyTitle="Walking Whale　繁中網頁與共用互動 14";
const phases=["整體採用","只修這幾處","互動手感"];
const unknown=["unsure","還拿不準","暫不決定。可以只留一句觀察。"];
const memo=["other","其他，想自己寫","可以直接在備註描述您剛才遇到的事。"];
const variants=[
 ["a","A　源流明體","用源流明體「月」的中等字重。筆畫收得細，我最推薦這款。"],
 ["b","B　思源宋體","標題與正文同用 Noto Serif TC，靠大小與字重分層。"],
 ["c","C　源雲明體","用源雲明體「月」的中等字重。筆畫交會處更圓潤，像墨色在紙上微微暈開。"]
];
const task=(id,phase,name,title,lead,choices,settings={})=>({id,phase,name,title,lead,rows:choices,...settings});
const settled=h=>h("decision","a","b","c","unsure");
const items=[
 task("decision",0,"繁中與互動","這版可以收下嗎？",
 "選 A、B 或 C 就完成填答，三款都採用本輪互動。英文主標誌維持原樣，中文品牌名只在頁尾。合併另外確認。",
 [...variants.map(([id,label,about])=>[id,label+" ＋ 本輪互動",about]),
 ["refine","我想再修幾處","下題只圈要調整的部分。其餘照本輪做法繼續。"],unknown]),
 task("parts",1,"希望修整","哪些地方還想調？",
 "可以只圈一項。看不準的地方留在備註，其餘由我按整體規格處理。",
 [["title","標題字形或兩行的斷點","例如水面的大字、圖版旁的服務名稱。"],
 ["reading","長文、行距與中英混排","例如窄欄的標點、LINE 與中文的高低。"],
 ["voice","繁中文字與品牌署名","例如哪一句不像我們、中文品牌名的位置。"],
 ["action","按鈕或連結","分筆、確認、送出、停用和深底對比。"],
 ["motion","動態的速度或分量","希望哪一個動作再收一點，或更有存在感。"],
 ["travel","導覽、故事或圖層切換","來回開選單、換故事、拆圖版或回到原段。"],
 ["form","表單、清單與結果","篩選、改數量、修正錯誤、等待、中斷與復原。"],
 ["art","海面、入水或對話形象","只談這一頁的視覺與操作。"],memo,unknown],
 {many:true,exclusive:["unsure"],after:["decision"],skip:settled}),
 task("base",1,"修整的底稿","從哪一款開始修？",
 "這裡只選標題字。無須重選已核准的英文和標誌。",[
 ...variants,["fresh","三款都不合適","先找另一種字形，再用同一頁比較。"],unknown],
 {after:["decision","parts"],skip:h=>settled(h)||h("parts","unsure"),omit:(v,h)=>v==="fresh"&&h("parts")&&!h("parts","title","other")}),
 task("press",2,"操作線索","按鈕是哪裡不順手？",
 "每一項都會改變我接下來調整的地方。若有具體例子，寫一個按鈕上的動詞就可以。",
 [["next","分筆前進看起來不像能按","強化文字與指向，保留分筆。"],
 ["sign","確認鍵太重或不夠突出","調整墨色面積和勾的位置。"],
 ["hint","能不能按不夠清楚","加強停用、忙碌或焦點狀態。"],
 ["send","送出箭頭不夠明顯","保留分筆，調整落點與按壓回應。"],
 ["text","內文連結不好辨認","調整底線、行距或深色底的對比。"],memo,unknown],
 {many:true,exclusive:["unsure"],after:["decision","parts"],skip:h=>settled(h)||(h("parts")&&!h("parts","action"))}),
 task("pace",2,"節奏","想調哪一段的節奏？",
 "按下後立即處理。這題只管眼睛看到的移動與收尾。",
 [["pen","箭頭或勾收得太久","只縮短小筆畫的收尾。"],
 ["move","換章或切換太快","讓轉場多留一點時間。"],
 ["calm","動態太多","把大動作留給海面，其他地方更安靜。"],
 ["more","還可以再有生命感","保留慢速，拉大手勢帶出的位移。"],memo,unknown],
 {many:true,exclusive:["unsure"],after:["decision","parts"],skip:h=>settled(h)||(h("parts")&&!h("parts","motion","art","travel")),
 omit:(v,h)=>h("parts")&&((v==="pen"&&!h("parts","motion","action"))||(v==="move"&&!h("parts","motion","travel"))||(v==="more"&&!h("parts","motion","art")))})
];
const byId=Object.fromEntries(items.map(q=>[q.id,q]));
const label=(id,k)=>byId[id].rows.find(o=>o[0]===k)[1];
const catalog=[];
const evaluate=createQuestionnaire(items.map(({id,rows,after=[],skip,omit})=>({id,options:rows.map(row=>row[0]),after,skip,omit})));
function reportText(s){
 const text=summary(s);
 return text+"\n\n本輪只確認繁中網頁與共用互動。合併另行決定。";
}
