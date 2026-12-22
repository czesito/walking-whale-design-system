const {poses,details,stances,counts,aliases}=catalog;
const upper=k=>k.toUpperCase();
const stanceName=k=>upper(k)+"　"+stances[k][0];
const countName=k=>upper(k)+"　"+counts[k][0]+" 節、"+counts[k][1]+" 根肋骨";
const short=k=>k.split("-").map(upper).join(" × ");
const print=k=>short(k)+(aliases[k]?"（"+aliases[k]+"）":"");
const recipe=k=>k.split("-").map((v,i)=>i?countName(v):stanceName(v)).join(" × ");
const unsure=["unsure","還沒決定"];
const pick=(s,id)=>s.answers[id]?.[0];
const poseOf=s=>pick(s,"pose")==="intact"?"k0b":poses.find(p=>pick(s,"pose")===p);
const detailOf=s=>pick(s,"pose")==="intact"?"d13":details.find(d=>pick(s,"detail")===d);
const proofOf=s=>poseOf(s)&&detailOf(s)?poseOf(s)+"-"+detailOf(s):"";
const basis=s=>proofOf(s)||"open/"+[pick(s,"pose"),pick(s,"detail")].join("/");
const items=[
 {id:"pose",name:"姿勢",title:"哪個姿勢最像走路鯨魚？",
  lead:"六款先用 K0B 的骨節。從左到右，頭慢慢往下。下排都換成 M0111 的長尾。點圖只選姿勢。",
  effect:"若喜歡其中一款的頭，卻想換另一款的腳，可以留下兩個代號。",
  rows:[...poses.map(k=>[k,stanceName(k)]),["intact","完整保留 K0B，直接看原稿合樣"],["other","想再看其他姿勢"],unsure]},
 {id:"detail",name:"骨節",title:"同一個姿勢，背上留幾節？",after:["pose"],
  lead:"這次只看背脊和肋骨。頭、腳、尾圈都固定。節數只計算背上分開的椎節。",
  effect:"這裡只決定骨形和間隔，選八節也會保留上一題的姿勢。",
  skip:h=>h("pose","intact","other"),
  rows:[...details.map(k=>[k,countName(k)]),unsure]},
 {id:"proof",name:"合樣決定",title:"這一款可以定稿嗎？",after:["pose","detail"],
  lead:"頭像與分頁共用同一款小圖。16 px 看外形，放大看完整骨節。請看過正色和反白再決定。",
  effect:"定稿只適用於本頁標示的組合。回頭換圖後，要再確認一次。",
  skip:h=>h("pose","other","unsure")||h("detail","unsure"),
  rows:[["approve","可以，就用這一款定稿"],["refine","接近了，想再修局部"],["pair","想再看兩款比較後決定"],unsure]},
 {id:"focus",name:"想再看的地方",title:"下一張校樣要看哪裡？",after:["pose","detail","proof"],many:true,exclusive:["unsure"],
  lead:"勾出還想調整或比較的地方。若有具體搭配，可以把款號寫進備註。",
  effect:"只會在這次標出的地方繼續試。想保留的細節也可以一併寫下。",
  skip:h=>h("proof","approve"),
  omit:(v,h)=>h("pose","other")&&["bones","scale","together"].includes(v),
  rows:[["jaw","頭的角度和下顎的開口"],["step","前後腳的距離和踏地感"],["tail","尾圈的長度和捲度"],["bones","椎節、肋骨的形狀或疏密"],["scale","圖形在圓框中的位置與大小"],["together","有兩款想並排細看"],["other","另有想法，寫在備註"],unsure]}
];
const byId=Object.fromEntries(items.map(q=>[q.id,q]));
const runFlow=createQuestionnaire(items.map(q=>({id:q.id,after:q.after,options:q.rows.map(r=>r[0]),skip:q.skip,omit:q.omit})));
const label=(id,k)=>byId[id].rows.find(r=>r[0]===k)?.[1]||"";
// An open question is distinct from a negative answer. Leave the proof
// visible for out-of-order navigation, but never approve an unnamed drawing.
function evaluate(raw={}){
 const s=runFlow(raw);
 if(pick(s,"proof")==="approve"&&!proofOf(s))return runFlow({...raw,proof:[]});
 return s;
}
