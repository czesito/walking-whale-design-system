import {model} from "./model.mjs";
import {logos} from "../../../tools/graphics/offline.mjs";
import {collect,keys,mast} from "../../../tools/graphics/display.mjs";
const {families,familyName,names,actions,stills,codes,cuts}=model;
export const signature=mast(logos.abyss,"Key visual","Study 01");
const controls=(label,id,options,on)=>keys(label,id,options,on);
const mini=(id,label,other="")=>`<button type="button" class="ww-btn ww-btn--ghost ww-btn--sm" ${id?'id="'+id+'"':""} ${other}>${label}</button>`;
const choose=(id,k,legend,type="radio",info="")=>`<label class="ww-check" data-option="${k}">
  <input autocomplete="off" type="${type}" name="${id}" value="${k}">
  <span><strong>${legend}</strong>${info?' <span class="ww-field__hint">'+info+'</span>':""}</span>
</label>`;
const staticCanvas=(id,alt,data="")=>`<canvas class="ww-engraving" id="${id}" width="800" height="450" role="img" aria-label="${alt}" ${data}></canvas>`;
const workKeys=(key,on)=>keys("作品",key,families.map(k=>[k,k+" "+names[k]]),on);
const stock=(key)=>controls("紙色",key,[["pearl","珍珠白"],["dark","深藍"],["mono","黑白"]],"pearl");
const format=(key)=>controls("幅面",key,[["wide","橫幅"],["square","方幅"],["tall","直幅"]],"wide");
const pair=(a,b)=>`<div class="ww-columns ww-columns--pair"><div class="ww-columns__first">${a}</div><div class="ww-columns__second">${b}</div></div>`;
const essays={
 A:["水先動了","原官網的細線會跟著人動。我把一排線推成一道有重量的隆起，讓人先感覺到水下有東西經過。只看遠景，容易被讀成科技公司的波形。"],
 B:["讓紙白成為鯨身","海面一直連到下方，只有鯨經過的地方停墨。靠近看，下顎和胸鰭就能交代牠有多大。全身最容易認，也最像海洋主題的版畫。"],
 C:["一個角度才看得到","把細線一節一節排進空間，借主標誌肋骨之間的空隙。先看見一件會轉的雕塑，再親手找到尾鰭。縮得太小，容易只剩線圈。"],
 D:["越過水面","光隨觀看的位置移動。指尖拂過水線的一刻，才看見水下的深度。第一次相遇很有吸引力，若長期單獨用在紙上，容易只記得海。"]
};
function first(){
 return `<div class="ww-stack ww-stack--xs" id="stage">
   <div class="ww-plates__controls">
    ${workKeys("work","A")}
    <span class="ww-plates__index" lang="en" id="folio">Walking Whale　01 / 04</span>
   </div>
   <p id="instruction" class="ww-plates__caption"></p>
   <canvas id="touch" class="ww-engraving" width="1024" height="576" tabindex="0" role="slider"
    aria-label="移動畫面" aria-valuemin="0" aria-valuemax="100" aria-valuenow="68" aria-describedby="instruction"></canvas>
   <div class="ww-plates__controls">
     ${controls("觀看方式","surface",[["bare","純圖"],["type","讀主張"]],"bare")}
     <div class="ww-plates__control">${mini("demo","演示一次")}${mini("origin","復原")}</div>
   </div>
   <button id="return-lead" hidden type="button" class="ww-btn ww-btn--secondary">結束試玩，繼續填答</button>
   <div class="ww-plates__controls">
    <span class="ww-plates__caption" id="hint"></span>
    ${mini("pin","用這個角度試排")}
   </div>
   <details>
    <summary>這件作品的想法與操作</summary>
    <div class="ww-stack ww-stack--xs">
     <strong id="thought"></strong><p id="reason"></p>
     <p class="ww-plates__caption">沿圖面左右滑動，或輕點不同位置。鍵盤可用左右方向鍵，大幅移動用 Home 和 End。上下滑動可以繼續閱讀。</p>
    </div>
   </details>
  </div>`;
}
const analysis=`<details>
 <summary>我的提案與取捨</summary>
 <div class="ww-stack ww-stack--sm">
  <h2>讓來訪的人完成最後一筆</h2>
  <p>一條線只要被推了一下，整片水就變了。兩邊的人坐下來工作，也常是某個看似平常的觀察，改變了最後做出來的東西。我想把這種參與感交給眼前的人。</p>
  <p>我會先精修 C 的互動和 B 的近景。C 要換個角度，尾鰭才出現。B 靠紙白露出半頭鯨，少了動作，仍然能留住發現的樂趣。兩張都只借用骨節間的空白，英文標誌和分頁小圖維持原稿。</p>
  <p>兩種畫法現在還看得出差別。若都喜歡，下一輪我會先試同一組線如何從尾鰭接到下顎，看看能否讓兩張圖屬於同一個系列。</p>
  ${collect(families,k=>`<div><strong>${familyName(k)}　${essays[k][0]}</strong><p>${essays[k][1]}</p></div>`)}
 </div>
</details>`;
const examples=`<details><summary>三個參考案例</summary>
 <div class="ww-stack ww-stack--sm">
 <p>在 David Li 與 Google Arts &amp; Culture 的 <a href="https://elastic.experiments.withgoogle.com/blob-opera" target="_blank" rel="noopener noreferrer">Blob Opera</a>，拉動角色就能改變音高。這裡也讓一個動作有一個明確的結果。</p>
 <p><a href="https://neue.no/work/visit-nordkyn/" target="_blank" rel="noopener noreferrer">Neue 為 Visit Nordkyn 設計的識別</a>隨氣溫與風改變。Walking Whale 的變化來自人的手，位置和角度會改變，標誌保持完整。</p>
 <p><a href="https://www.pentagram.com/news/mit-media-lab" target="_blank" rel="noopener noreferrer">Pentagram 為 MIT Media Lab 設計的識別</a>以共同格線連起各組圖形。這份校樣用同一條文字起線，看看圖形變化可以走多遠。</p>
 <p class="ww-plates__caption">參考連結須連網，校樣與填答可以完全離線使用。</p>
 </div></details>`;
export const concepts=JSON.stringify(essays);
function plate(q,k){
 const lead=q.id==="lead";
 return `<div data-plate="${k}" class="ww-stack ww-stack--xs">
    ${staticCanvas(q.id+"-"+k,(lead?actions:stills)[k])}
    <div class="ww-plates__controls">${choose(q.id,k,familyName(k),"radio",lead?actions[k]:stills[k])}
     ${mini("",lead?"試玩":"試排",lead?`data-retry="${k}"`:`data-enlarge="${k}"`)}
    </div>
   </div>`;
}
function gallery(q){
 const blocks=families.map(k=>plate(q,k));
 const print=q.id==="print";
 return `<div class="ww-stack ww-stack--sm">
  ${print?`<div class="ww-plates__controls">${format("format")}${stock("tone")}</div>
  <p class="ww-plates__caption" id="mode-note">橫幅按 16 比 9 排字，方幅與直幅會重新取景。</p>`:""}
  <div id="${q.id}-grid" class="ww-stack ww-stack--sm">
   ${pair(blocks[0],blocks[1])}${pair(blocks[2],blocks[3])}
  </div>
  ${print?analysis+examples:""}
 </div>`;
}
function cropProof(){
 return `<div class="ww-stack ww-stack--sm">
  <div class="ww-plates__controls">
    <p id="cut-name" class="ww-plates__caption"></p>
    <div id="extra-cut">${workKeys("sample","A")}</div>${format("cutFormat")}
  </div>
  ${collect(cuts,([k,name])=>`<div class="ww-stack ww-stack--xs">
    ${staticCanvas("crop-"+k,name)}
    <div class="ww-plates__controls">
      ${choose("crop",k,name)}
      ${mini("","試排",`data-cut="${k}"`)}
    </div>
  </div>`)}
 </div>`;
}
const trace=`<div class="ww-stack ww-stack--sm">
 <p class="ww-plates__caption" id="trace-name"></p>
 <div id="trace-extra">${workKeys("borrow","A")}</div>
 <div class="ww-plates__controls">
  ${controls("切換讀法","outcome",[["bare","動手"],["keep","留手勢"],["plate","看靜稿"],["page","翻頁"]],"bare")}
 </div>
 <canvas class="ww-engraving" width="960" height="540" id="ending" role="slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-label="調整保留的手勢" tabindex="0" aria-describedby="trace-hint"></canvas>
 <div id="letter-page" hidden>
   ${signature}
   <div class="ww-plates__intro ww-reading" lang="en">
    <p class="ww-kicker"><span class="ww-kicker__no">No. 01</span>Custom software</p>
    <h2 class="ww-hero">We work with <em class="ww-em">people</em> before we work on systems</h2>
    <div class="ww-prose"><p class="ww-lede">Walking Whale is a selective systems partner.</p></div>
   </div>
 </div>
 <p class="ww-plates__caption" id="trace-hint"></p>
</div>`;
const reading=`<div class="ww-stack ww-stack--xs">
 <p class="ww-plates__index" id="memory-name"></p>
 ${staticCanvas("memory","互動主視覺，不含文字")}
 ${workKeys("memory","A")}
 ${analysis}${examples}
</div>`;
const inspection={play:first,print:gallery,lead:gallery,crop:cropProof,trace:()=>trace,reading:()=>reading};
export function question(q){
 const {id}=q;
 const galleryKeys=["print","lead"].includes(id)?families:id==="crop"?cuts.map(c=>c[0]):[];
 const picks=q.rows.filter(([key])=>!galleryKeys.includes(key));
 const rows=collect(picks,([k,v])=>choose(id,k,v,q.many?"checkbox":"radio",id==="play"&&actions[k]||""));
 const head=`<div class="ww-stack ww-stack--xs">
   <div class="ww-plates__controls">
    <span class="ww-plates__index">${q.name}　·　${q.many?"可複選":"單選"}</span>
    ${id==="play"?"":mini("","上一題","data-prev")}
   </div>
   <h1 tabindex="-1" id="title-${id}">${q.title}</h1>
   <p id="lead-${id}">${q.lead}</p>
  </div>`;
 const area=inspection[id](q);
 const follow=`<div class="ww-stack ww-stack--sm">
   <fieldset class="ww-fieldset"><legend>${galleryKeys.length?"也可以選以下其中一項":q.many?"可複選，也可以先留白":"單選，也可以先留白"}</legend>
    ${rows}
   </fieldset>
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
        ${id==="play"?'<button type="button" class="ww-btn ww-btn--secondary" data-results>查看回覆</button>':'<button type="button" class="ww-btn ww-btn--secondary" data-prev>上一題</button>'}
        <button type="button" class="ww-btn ww-btn--primary" data-next>下一題</button>
      </div>

 </div>`;
 const wide=["play","print","lead"].includes(id);
 const blocks=id==="play"?area+pair(head,follow):wide?head+area+follow:
  head+`<div class="ww-columns"><div class="ww-columns__first">${area}</div><div class="ww-columns__second">${follow}</div></div>`;
 return `<section class="ww-stack" data-question="${id}" id="q-${id}" aria-labelledby="title-${id}" hidden>${blocks}</section>`;
}
export const lab=`<div class="ww-stack ww-stack--sm">
 <div class="ww-plates__controls">${workKeys("proof","A")}${format("ratio")}</div>
 <div class="ww-plates__controls">
  ${stock("stock")}
  ${keys("取景","crop",[["quiet","遠景"],["field","中景"],["close","近景"]],"field")}
 </div>
 <div class="ww-plates__controls">
   ${keys("字樣","copy",[["bare","純圖"],["type","主張"],["case","短標"]],"type")}
   ${keys("取用姿態","impression",[["still","靜稿"],["mine","我的手勢"]],"still")}
 </div>
 <p id="lab-tag" class="ww-plates__caption"></p>
 ${staticCanvas("proof-sheet","自由試排")}
 <p id="lab-brief"></p>
 <div class="ww-plates__controls">
  ${mini("export","存這張 PNG")}${mini("memo-pair","把規格加入備註")}
 </div>
 <p class="ww-plates__caption" id="pair-message" role="status"></p>
 <details id="long-save">
  <summary>手機可長按圖片儲存</summary>
  <img id="save-as" class="ww-engraving" alt="目前選擇的圖稿，可長按儲存" hidden>
 </details>
 <p class="ww-plates__caption">短標為虛構的訂位情境，只用來比較英文長度。圖片不含回覆或備註。</p>
 ${analysis}${examples}
</div>`;
