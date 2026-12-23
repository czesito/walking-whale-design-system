const phases=["合併決定","合併前的修整"];
const items=[
 {id:"decision",name:"合併決定",phase:0,title:promptTitle,
  lead:"收到您回貼的同意後，我才會更新設計系統和公開說明頁。公司官網維持原樣。",
  rows:[
    ["yes","同意，將這份候選版合併到 main","限候選版 "+editionCode+"。簡報等樣板先保留，歷次提案留在設計分支。"],
    ["edit","先修幾處，再決定","下一題可以指定要修的地方。"],
    ["hold","先停在這裡","保留這個版本，等您另行通知。"],
    ["unsure","還拿不準","可以寫下還缺哪個資訊，暫緩合併。"]
  ]},
 {id:"areas",name:"需要修整",phase:1,title:"哪些地方需要先處理？",
  lead:"只圈會影響您決定的項目。可以用備註指出一個檔名、一句話，或您想先看到的畫面。",
  after:["decision"],many:true,exclusive:["unsure"],
  skip:h=>h("decision","yes","hold","unsure"),
  rows:[
    ["brand","品牌文件的表達","哪些原則可能讓使用者理解錯，或不適合公開。"],
    ["start","Codex 入口與取用方式","規範、元件手冊、範例和檔案路徑。"],
    ["use","實際使用的效果","字體、控制項、文章或平台範例。"],
    ["files","保留與移出的範圍","現行素材、簡報樣板、歷次校樣或下載包。"],
    ["release","更新方式","主分支、外部引用或公開說明頁的影響。"],
    ["other","另有想法","我想直接寫在備註裡。"],
    ["unsure","還說不準","先讓我再看看這份候選版。"]
  ]}
];
const byId=Object.fromEntries(items.map(q=>[q.id,q]));
const label=(id,k)=>byId[id].rows.find(o=>o[0]===k)[1];
const evaluate=createQuestionnaire(items.map(({id,rows,after=[],skip})=>({id,options:rows.map(r=>r[0]),after,skip})));
function reportText(s){
 const yes=s.answers.decision?.includes("yes");
 const release=yes?"授權範圍僅限這份設計系統候選版。保留簡報等樣板，讓既有流程更新設計系統公開說明頁。":"本次未授權合併。";
 return summary(s)+"\n\nwalking-whale-design-system　候選版 "+editionCode+"\n"+release+"\n公司官網、官網文案及 AI 客服另案處理。";
}
