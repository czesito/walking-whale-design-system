const phases=["整體判斷","品牌重心","逐段校正"];
const unsure=["unsure","還拿不準","先保留，可以只寫一個讓您猶豫的地方。"];
const other=["other","還漏了一件事","可以寫一個我沒提到的人、決定或片刻。"];
const items=[
 {id:"decision",name:"品牌理解",phase:0,title:promptTitle,
  lead:"想像新夥伴照著這份理解做決定，您會放心嗎？這次只核對品牌方向。官網文案與合併另行討論。",
  rows:[
   ["yes","整份相符，採用這份理解","照這個方向整理品牌規範。這一題就完成。"],
   ["edit","整體相符，修正圈選處","只看需要改的段落，可以直接寫在段落旁。"],
   ["focus","我會把另一件事放在最前面","調整品牌重心，也可以保留內容或指定要修的段落。"],
   unsure
  ]},
 {id:"first",name:"最先要懂的事",phase:1,title:"哪件事應該放在最前面？",
  lead:"日後別人讀到這套規範，遇到取捨時，您希望他先想到哪一件事？",
  after:["decision"],skip:h=>h("decision","yes","edit","unsure"),
  rows:[
   ["people","看見值得深交的人","創立的意義、信任，以及讓有本事的人找到彼此。"],
   ["together","讓兩邊一起發現新做法","彼此提問、改變判斷，做出原本沒想到的東西。"],
   ["craft","把專業做成好用的系統","先讓人知道我們有什麼本事，做的東西怎麼幫上忙。"],
   ["years","把關係和成果經營得長久","累積能力、彼此照應，讓成果能有人接下去。"],
   ["benefit","做得出色，也回饋別人","在乎誰跟著變好、代價落在誰身上。"],
   ["other","我想用自己的話說","寫下最不能丟的一句話。"],unsure
  ]},
 {id:"stock",name:"圈選修正",phase:2,title:"哪些地方還需要我重讀？",
  lead:"只圈需要修正的段落。可直接寫「這句太重」、「只留在內部」，或補上一件更貼近的事。",
  many:true,after:["decision","first"],exclusive:["order","unsure"],
  skip:h=>h("decision","yes","unsure"),
  omit:(v,h)=>v==="order"&&h("decision","edit"),
  rows:[["order","只改重心，其餘都相符","原來的理解可用，調整先後和分量。"],...catalog,other,unsure]}
];
const byId=Object.fromEntries(items.map(q=>[q.id,q]));
const label=(id,k)=>byId[id].rows.find(o=>o[0]===k)[1];
const evaluate=createQuestionnaire(items.map(({id,rows,after=[],skip,omit})=>({id,options:rows.map(r=>r[0]),after,skip,omit})));
function reportText(s){
 const r=summary(s);
 return r+"\n\n本輪只核對品牌思想、理念與個性。官網文案留到合併後，合併另行決定。";
}
