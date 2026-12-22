const unsure=["unsure","還沒決定"];
const routes=[["AD","A＋D　穿過水面，從水下讀"],["A","A　留在水面，文字排在浪上方"]];
const lights=[["veil","D1　透光，亮處跟著浪峰走"],["vault","D2　線拱，讓排線延伸到水下"],["shoal","D3　淺水，讀字的地方仍是紙白"]];
const cues=[["hand","H1　把左右箭頭放在浪峰上"],["pull","H2　用圖版引線指出可以拖動的地方"],["type","H3　用一句英文邀請我動手"]];
const speeds=[["tide","M1　讀字時收小起伏，仍看得出水在動"],["surge","M2　從頭到尾維持大幅度的慢游"],["drift","M3　從頭到尾只留微微的起伏"]];
const items=[
 {id:"route",name:"往下捲",title:"第一段文字在哪裡讀最舒服？",
  lead:"兩款都從 A 開始。先在浪上選一個位置，往下捲到英文，再切換 A 和 A＋D。剛才選的位置會跟著您。",
  effect:"這一題只決定從玩到讀的方式。日常靜稿仍採用 A，遠近隨內容調整。",
  rows:[...routes,["pair","兩條路都想留，再看一次比較"],unsure]},
 {id:"under",name:"水下的光",title:"下潛後，哪一種光最有深度？",
  lead:"請看水面變成頭頂那道線的瞬間，再看字出現以後，眼睛停在哪裡。",
  effect:"若三款都有喜歡的地方，可以寫下想結合的部分。",
  after:["route"],skip:has=>has("route","A"),
  rows:[...lights,["other","保留下潛，想再試其他畫法"],unsure]},
 {id:"hint",name:"動手的提示",title:"哪一款讓您一眼知道怎麼玩？",
  lead:"先看圖，再碰浪峰。左右改變位置，上下捲動閱讀。三款的操作相同。",
  effect:"如果只看得懂一種操作，請寫下還想讓哪個動作更明顯。",
  rows:[...cues,["other","仍然不夠清楚，想看其他提示"],unsure]},
 {id:"life",name:"持續的動態",title:"停下來讀字，水還要動多少？",
  lead:"三款都會繼續動。試著讀完英文，再把視線移回水面。切換幅度時，浪仍在原來的位置。",
  effect:"可分開談剛進來和閱讀時的感受。這裡只決定起伏的分量。",
  rows:[...speeds,["other","有其他速度或幅度想試"],unsure]},
 {id:"friction",name:"需要修整的地方",title:"哪裡讓您停了一下？",many:true,exclusive:["clear","unsure"],
  lead:"只勾讓您分心或妨礙操作的地方。想重試，可回到全幅。",
  effect:"若哪款特別有感，寫代號就好。先前已確認的項目也可在這裡補充。",
  after:["route","under"],
  omit:(k,h)=>(h("route","A")&&["dive","glare"].includes(k))||(k==="glare"&&h("under","vault","shoal")),
  rows:[["start","一開始還是不知道可以碰哪裡"],["finger","想上下捲，卻把浪推走了"],["dive","越過水線時，視點變得太突然"],["glare","光束太亮，讓我很難專心讀字"],["scroll","要捲太久，才知道 Walking Whale 做什麼"],["jump","太快滑過主張，來不及停下來"],["read","讀字時，視線一直被浪帶走"],["other","另有想法，寫在備註"],["clear","目前都順手"],unsure]},
 {id:"presence",name:"C 的對話形象",title:"C 適合當客服的形象嗎？",
  lead:"獨立看一個未來的對話情境。先看待命，按「收到訊息」和「回覆中」，觀察同一件線雕如何轉向。",
  effect:"這是形象小樣。可以跳過，留到討論平台時再說。",
  rows:[["three","適合，保留三個狀態，日後再細修"],["turn","只在收到訊息時轉身，其他時候輕輕起伏"],["later","先保留 C 作為客服形象，動作以後再定"],["other","想另試一種角色感"],unsure]}
];
const pick=(s,id)=>s.answers[id]?.[0];
const byId=Object.fromEntries(items.map(q=>[q.id,q]));
const evaluate=createQuestionnaire(items.map(q=>({id:q.id,after:q.after,options:q.rows.map(r=>r[0]),skip:q.skip,omit:q.omit})));
const label=(id,key)=>byId[id].rows.find(r=>r[0]===key)?.[1]||"";
const hasReal=(id,key)=>({route:routes,under:lights,hint:cues,life:speeds})[id]?.some(r=>r[0]===key);
function chosen(state,base){
 const selection={...base};
 for(const id of ["route","under","hint","life"]){
  if(hasReal(id,pick(state,id)))selection[id]=pick(state,id);
 }
 return selection;
}
