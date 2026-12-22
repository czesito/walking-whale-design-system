import {readFileSync} from "node:fs";
import {data,logos} from "../../../tools/graphics/offline.mjs";
import {collect,keys,mast,pad} from "../../../tools/graphics/display.mjs";
import {model} from "./model.mjs";
import {revisions} from "./revisions.mjs";
import {detail,guidance} from "./editorial.mjs";
import {library,groups} from "./index.mjs";
export const signature=mast(logos.abyss,"Identity","Study 03");
const stops=[["0","封面"],["1","理念"],["2","服務"],["3","夥伴"]];
export const reviewKeys=keys("合看所選畫面","assembled",[stops[0],[".46","途中"],...stops.slice(1)],"0");
export const stepKeys=keys("直接到這一段","depth",stops,"0");
const button=(s,props,kind="ghost")=>`<button type="button" class="ww-btn ww-btn--${kind} ww-btn--sm" ${props}>${s}</button>`;
const trace=button("沿線",'data-trace aria-pressed="false"',"secondary");
export const instrument=`<div class="ww-plates__control">${button("沿線",'id="follow-line" data-trace aria-pressed="false" hidden',"secondary")}<span id="full-title" class="ww-field__label">封面</span></div>`;
const sections=[["voice","品牌"],["cover","畫面"],["first","官網"],["reach","元件"]];
export const shortcuts=`<details id="contents"><summary>跳到其他章節</summary><div class="ww-stack ww-stack--sm">
 <div class="ww-cluster">${collect(sections,([id,text])=>button(text,`data-visit="${id}"`,"secondary"))}${button("看新舊對照",'data-visit="action"',"secondary")}</div>
 <p class="ww-plates__caption">最多 ${model.items.length} 題。先談品牌與畫面，再排網站的任務，最後挑要重畫的舊稿。可跳答，關閉或重整前請複製回覆。</p>
</div></details>`;
const shots=Object.fromEntries(library.map(r=>[r.name,data("image/jpeg",readFileSync(new URL("existing/"+r.name+".jpg",import.meta.url)))]));
const original=(name,label)=>`<img class="ww-engraving" src="${shots[name]}" loading="lazy" alt="${label}，現有英文範例的截圖">`;
const selection=(id,key,title,many=false)=>`<label class="ww-check" data-option="${key}">
 <input autocomplete="off" type="${many?"checkbox":"radio"}" name="${id}" value="${key}"><span><strong>${title}</strong></span>
</label>`;
function specimenPart(key,index){
 const {zh,en,note}=library.find(row=>row.name===key);
 const [proposal,ask]=revisions[key];
 return `<div class="ww-stack ww-stack--sm ww-plates__aside" data-option="${key}">
  <label class="ww-stack ww-stack--sm">
   <span class="ww-check"><input autocomplete="off" type="checkbox" name="stock" value="${key}"><span><strong>${pad(index+1)}　${zh}</strong><span class="ww-field__hint" lang="en">${en}</span></span></span>
   ${original(key,zh)}
  </label>
  ${note?`<p class="ww-plates__caption">${note}</p>`:""}
  <div class="ww-stack ww-stack--xs" data-annotation="${key}" hidden>
   <p data-proposal>${proposal}</p><p class="ww-plates__caption">${ask}</p>
   <div class="ww-cluster">${button("把這個改法加入備註","data-adopt","secondary")}</div>
   <div data-old hidden><p class="ww-plates__caption">舊備註還在，請確認是否沿用。</p>
    <div class="ww-cluster">${button("沿用","data-accept","secondary")}${button("刪除","data-discard")}</div></div>
   <label class="ww-field"><span class="ww-field__label">${zh}想改哪裡（選填）</span>
    <textarea class="ww-textarea" id="annotation-${key}" autocomplete="off" rows="2"></textarea></label>
  </div>
 </div>`;
}
function shelf(){
 return `<div class="ww-stack ww-stack--sm">
 <p class="ww-plates__caption">點圖就能勾選。待確認的備註和移出範圍的項目不會複製。</p>
 ${collect(groups,g=>{
  const pairs=[];
  for(let i=0;i<g.parts.length;i+=2)pairs.push(g.parts.slice(i,i+2));
  return `<details data-group="${g.id}">
  <summary><strong>${g.name}</strong>　<span class="ww-plates__caption" data-total>${g.parts.length} 件</span></summary>
  <div class="ww-stack ww-stack--sm">${collect(pairs,pair=>`<div class="ww-columns ww-columns--pair">
   ${collect(pair,(k,i)=>`<div class="ww-columns__${i?"second":"first"}">${specimenPart(k,library.findIndex(row=>row.name===k))}</div>`)}
  </div>`)}</div></details>`;
 })}
 </div>`;
}
const demos={
 action:["button","按鈕",["solid","rule"],["A1　實底","A2　引線"],["平常","指向","鍵盤"]],
 entry:["card","服務卡片",["bound","list"],["B1　單張","B2　書目"],["平常","指向","鍵盤"]],
 input:["form","姓名和信箱",["frame","line"],["C1　框線","C2　底線"],["未填","錯誤","修正","鍵盤"]]
};
function comparison(id){
 const [path,label,choices,titles,modes]=demos[id];
 return `<div class="ww-stack ww-stack--sm">
  <div class="ww-plates__controls">
   <span class="ww-plates__index">試看狀態</span>
   ${keys("比較同一狀態","mode-"+id,modes.map((s,i)=>[String(i),s]),id==="input"?"1":"0")}
  </div>
  ${collect(choices,(v,i)=>`<div class="ww-stack ww-stack--xs">
   <p class="ww-plates__index">${titles[i]}</p>
   <canvas class="ww-engraving" data-version="${v}" role="img" aria-label="${titles[i]}"></canvas>
  </div>`)}
  <details open><summary>現有英文稿　·　${label}</summary>${original(path,label)}</details>
  <p class="ww-plates__caption">${guidance[id]}</p>
 </div>`;
}
const scenes={
 voice:[["know","P1　本事"],["together","P2　一起"]],
 promise:[["intent","01"],["stay","02"],["specific","03"]],
 cover:[["note","F1　一行"],["display","F2　大字"]],
 cut:[["near","L1　眼前"],["roll","L2　浪肩"]],
 paper:[["deep","R1　深藍"],["pearl","R2　淺水"]],
 tested:null,feel:null,arrival:null
};
const positions={voice:"1",promise:"1",cover:"0",cut:".46",paper:"2",tested:"0",feel:"0",arrival:"0"};
export const names=JSON.stringify({scenes,positions,demos,stops});
const edges=[stops[0],[".46","途中"],stops[1]];
function scene(id){
 const choice=scenes[id],compare=id==="cut"||id==="cover";
 const points=id==="paper"?stops.slice(1):compare?edges:choice?null:stops;
 return `<div class="ww-stack ww-stack--sm" id="sample-${id}">
  <div class="ww-plates__controls">
   ${choice?keys("只切換試看，不會填答",id,choice,choice[0][0]):'<span class="ww-plates__index">A　＋　D</span>'}
   ${id==="cut"?trace:""}${button("暫停","data-pause")}
  </div>
  <canvas id="art-${id}" class="ww-engraving" width="960" height="590" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="74" aria-label="左右移動浪峰" aria-describedby="caption-${id} sea-help"></canvas>
  <div class="ww-plates__controls">
   ${points?keys("試看段落","step-"+id,points,positions[id]):'<span class="ww-plates__caption">切換試看不會代填</span>'}
   ${button("到全幅試","data-open","secondary")}
  </div>
  <p class="ww-plates__caption" id="caption-${id}" aria-live="polite"></p>
  ${guidance[id]?`<p>${guidance[id]}</p>`:""}${detail(id)}
  <details data-plate><summary>留下這一刻</summary><div class="ww-stack ww-stack--xs">
   <p class="ww-plates__caption">把試看設定記在本題備註，或存下不含回答的 PNG。手機也可以長按圖片。</p>
   <div class="ww-cluster">${button("加入備註","data-attach","secondary")}${button("下載圖片","data-save")}</div>
   <p role="status" class="ww-plates__caption" data-pin-note></p>
   <img class="ww-engraving" data-still alt="本題目前畫面" hidden>
  </div></details>
 </div>`;
}
export function question(q){
 const {id,phase}=q;
 const stock=id==="stock";
 const rows=collect(q.rows.filter(([k])=>!stock||!shots[k]),([k,s])=>selection(id,k,s,q.many));
 const lead=Object.hasOwn(scenes,id)?scene(id):demos[id]?comparison(id):detail(id);
 const actions=`
      <details id="memo-panel-${id}">
        <summary data-title>加一句備註（選填）</summary>
        <div class="ww-stack ww-stack--sm">
          <div data-held hidden class="ww-stack ww-stack--xs">
            <p>選項已改，舊備註暫時不回貼。若仍適用，請先沿用再修改。</p>
            <div class="ww-cluster">
             <button type="button" class="ww-btn ww-btn--secondary" data-use>沿用備註</button>
             <button type="button" class="ww-btn ww-btn--ghost" data-drop>刪除備註</button>
            </div>
          </div>
          <label class="ww-field"><span class="ww-field__label">${q.name}的備註</span><textarea autocomplete="off" rows="3" id="memo-${id}" class="ww-textarea"></textarea></label>
          <p class="ww-plates__caption">${q.effect}</p>
        </div>
      </details>
      <div class="ww-plates__controls ww-plates__aside">
       <button class="ww-btn ww-btn--ghost ww-btn--sm" type="button" data-clear>清除本題勾選</button>
       <span class="ww-plates__caption" data-status></span>
      </div>
      <div class="ww-plates__controls">
        ${id==="voice"?'<button type="button" class="ww-btn ww-btn--secondary" data-results>查看回覆</button>':'<button type="button" class="ww-btn ww-btn--secondary" data-prev>上一題</button>'}
        <button type="button" class="ww-btn ww-btn--primary" data-next>下一題</button>
      </div>
`;
 return `<section class="ww-stack" data-question="${id}" id="q-${id}" aria-labelledby="title-${id}" hidden>
  <div class="ww-stack ww-stack--xs">
   <div class="ww-plates__controls">
    <span class="ww-plates__index">${pad(phase+1)}　${model.phases[phase]}　·　${q.many?"可複選":"單選"}</span>
    ${id==="voice"?button("從頭試玩","data-begin"):button("上一題","data-prev")}
   </div>
   <h1 id="title-${id}" tabindex="-1">${q.title}</h1>
   <p>${q.lead}</p>
  </div>
  <div class="${stock?"ww-stack ww-stack--sm":"ww-columns"}">
    ${stock?"":`<div class="ww-columns__first ww-stack ww-stack--sm">${lead}</div>`}
    <div class="${stock?"":"ww-columns__second "}ww-stack ww-stack--sm">
     <fieldset class="ww-fieldset"><legend>${q.many?"可複選，也可以先留白":"單選，也可以先留白"}</legend>
      ${stock?shelf():""}${rows}
     </fieldset>${actions}
    </div>
  </div>
 </section>`;
}
