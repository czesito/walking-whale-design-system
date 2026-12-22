// Each family narrows the avatar pool only. The 16 px decision stays independent.
const codes=studies.map(([k])=>k);
const study=Object.fromEntries(studies.map(v=>[v[0],v]));
const row=k=>[k,k.toUpperCase()+"　"+study[k][1]];
const names=Object.keys(families);
const groups=Object.fromEntries(names.map(id=>[id,families[id].map(r=>r[0])]));
const unsure=["unsure","還沒決定"];
const ballot=(id,title,lead)=>({
 id,name:captions[id],title,lead,many:true,exclusive:["pass","unsure"],
 effect:"勾選的圖稿會進入頭像比較。沒勾的仍可選作分頁。只剩一款時，這款會直接列為頭像首選。",
 rows:[...groups[id].map(row),["pass","這組沒有想留作頭像的款式"],unsure]
});
const possible=h=>names.flatMap(id=>groups[id].filter(k=>!h(id)||h(id,"unsure",k)));
const ticked=h=>names.flatMap(id=>groups[id].filter(k=>h(id,k)));
const first=h=>{
 const pool=possible(h);
 return pool.length===1?pool[0]:pool.find(k=>h("avatar",k));
};
const tabKey=h=>codes.find(k=>h("tab",k));
const settled=h=>!possible(h).length||h("avatar","later","tied","unsure");
const items=[
 ballot("slash","W/ 的斜線，想留哪幾款？","點圖圈選頭像候選。四組選完只剩一款時，就優先修它。16 px 的分頁可以另選。"),
 ballot("roman","兩個 W 怎麼排最好看？","先看並排、交筆和錯步，再看上下疊放、內刻和上標。請圈選適合頭像的款式。"),
 ballot("sea","哪些細節值得留下？","上排是帶有鯨魚線索的雙 W。下排把原來的 K4 與兩款單 W 新稿放在一起。請圈選想留作頭像的款式。"),
 ballot("curl","捲尾鯨魚想留下哪幾款？","三款都從原版的尾圈出發。大圖看骨節，小圖看嘴和尾圈之間的空白。原版 K0 也可圈選。"),
 {id:"avatar",name:"頭像首選",title:"頭像優先修哪一款？",after:names,
  lead:"按實際大小比較 32 和 64 px。可切換圓形裁切與反白。前面還沒決定的組別，這裡也會保留。",
  effect:"決定下一輪先畫哪一款頭像。要加回其他候選，可從「回覆」回到前面修改。",
  skip:h=>possible(h).length<2,
  omit:(v,h)=>codes.includes(v)&&!possible(h).includes(v),
  rows:[...codes.map(row),["tied","保留幾款並行，暫時不排先後"],["later","暫時不選頭像"],unsure]},
 {id:"tab",name:"16 px 分頁",title:"放在分頁裡，哪款最清楚？",
  lead:"先看名字旁邊的 16 px，再看右邊的放大稿。K4 排在第一位，所有款式都能獨立選。這裡只是在模擬瀏覽器分頁。",
  effect:"分頁和頭像可以不同。放大圖可以切到 1 倍像素，檢查小縫是否還能辨認。",
  rows:[row("k4"),...codes.filter(k=>k!=="k4").map(row),["new","都不清楚，需要另一種小字稿"],unsure]},
 {id:"meaning",name:"斜線的讀法",title:"您心裡的斜線有什麼意思？",after:["slash","tab"],many:true,exclusive:["shape","unsure"],
  lead:"這題可以幫我抓準下一筆。若只喜歡它的樣子，也可以讓斜線保持開放。",
  effect:"偏向文字就讓斜線更獨立，偏向結構就再靠近字母。沒有定下來的含義不會寫入品牌故事。",
  skip:h=>h("slash","pass")&&h("tab")&&!h("tab",...groups.slash,"unsure"),
  rows:[["shape","純粹喜歡 W/ 的樣子，先不賦予含義"],["letter","第二個 W 省略到只剩一筆"],["with","像英文的 w/，有 with 的意思"],["break","一條分隔線，右邊還有空間"],["anatomy","希望它是鯨魚身體的一部分"],["other","有自己的讀法，在備註裡寫"],unsure]},
 {id:"finish",name:"下一步",title:"下一稿最想先看什麼？",after:[...names,"avatar","tab"],
  lead:"把頭像和分頁放回名字旁邊看。這一題決定下一次校樣的重點，這次不會替換任何現行圖檔。",
  effect:"想合併不同稿件時，可以在備註寫下代號和要取的部位。改選組合後，這題會跟著更換。",
  skip:h=>settled(h)&&h("tab","new","unsure"),
  omit:(v,h)=>{
    const a=first(h),b=tabKey(h);
    if(v==="together")return !!(a&&b&&a===b)||settled(h)||h("tab","new","unsure");
    if(v==="combine")return names.every(id=>h(id)&&!h(id,"unsure"))&&h("tab")&&new Set([...ticked(h),a,b].filter(Boolean)).size<2;
    if(v==="fine")return h("tab","new")||h("avatar","tied");
    return false;
  },
  rows:[["fine","方向穩定，先校正粗細、間距和重心"],["variants","沿著選中的方向，多看幾款變化"],["together","希望頭像與分頁更像同一款"],["combine","想把不同款的局部組在一起"],["small","優先提高小尺寸的辨識度"],["other","另有方向，想自己寫"],unsure]}
];
const byId=Object.fromEntries(items.map(q=>[q.id,q]));
const evaluate=createQuestionnaire(items.map(q=>({id:q.id,after:q.after,options:q.rows.map(r=>r[0]),skip:q.skip,omit:q.omit})));
const label=(id,k)=>byId[id].rows.find(r=>r[0]===k)?.[1]||"";
const has=s=>(id,...vs)=>vs.length?vs.some(v=>s.answers[id]?.includes(v)):!!s.answers[id]?.length;
const priority=s=>first(has(s));
const chosen=s=>ticked(has(s));
const favicon=s=>tabKey(has(s));
const basis=s=>JSON.stringify([priority(s)||s.answers.avatar?.[0]||"",s.answers.tab[0]||"",chosen(s)]);
