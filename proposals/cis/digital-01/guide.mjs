import { shares } from "./share.mjs";
import { surface } from "../../../patterns/waterline/surface.mjs";

const labels=[
  ["官網　鯨首停留","鯨首從深藍水線中浮出，左側是 Walking Whale 的品牌主張。"],
  ["官網　水面留白","深藍底上，一道珍珠白的留白把水線分開。"],
  ["案例　EE Source","電子零件目錄案例與一顆剖開的晶片。"],
  ["案例　TISDC 2026","設計競賽的內容篩選案例與環狀摺紙。"],
  ["案例　Wucheng Tang","家族典藏案例與一本封面微掀的線裝書。"],
  ["文章　A table for six","一桌六人，移開一張椅子後，用線條標示要確認的通道。"]
];
export function guide({styles,type,logo}) {
  const previews=shares.map(({name},i)=>{
    const wide="digital-01/sharing/"+name+"-1200x630.png";
    const square="digital-01/sharing/"+name+"-1080x1080.png";
    return `<figure class="ww-figure">
  <div class="ww-figure__media">
    <a href="${wide}" aria-label="${labels[i][0]}，開啟原尺寸橫圖"><img class="ww-folio__media" src="${wide}" alt="${labels[i][1]}" width="1200" height="630"></a>
  </div>
  <figcaption class="ww-stack ww-stack--xs">
    <span class="ww-field__label">${labels[i][0]}</span>
    <div class="ww-cluster">
      <a class="ww-btn ww-btn--secondary" href="${wide}" download>橫圖 1200 × 630</a>
      <a class="ww-btn ww-btn--secondary" href="${square}" download>方圖 1080 × 1080</a>
    </div>
  </figcaption>
</figure>`;
  }).join("\n");
  return `<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Walking Whale · 數位識別樣本 01</title>
${styles}
${type}
</head>
<body class="ww-folio">
<a href="#main" class="ww-skip-link">跳到樣稿</a>
<header class="ww-topbar">
  <div class="ww-folio__wrap ww-topbar__inner">
    <a class="ww-topbar__brand" href="#main">${logo()}</a>
    <div class="ww-kicker" lang="en">Digital 01</div>
  </div>
</header>
<main id="main">
<section class="ww-waterline">
  <div class="ww-waterline__body">
    <p class="ww-kicker">走路鯨魚　數位識別樣本</p>
    <h1 class="ww-waterline__title">水面留白</h1>
    <hr class="ww-rule">
    <p class="ww-waterline__intro">從遠處看，先讀到一句話和一道水線。靠近了，才看清鯨的喉褶、晶片的接線，還有線裝書上的一針一線。</p>
    <div class="ww-waterline__actions">
      <a class="ww-btn ww-btn--primary" href="ww-cis-digital-v1.html">打開官網樣稿</a>
      <a class="ww-btn ww-btn--secondary" href="ww-cis-digital-review-v1.html">比較兩版與填答</a>
    </div>
  </div>
  <div class="ww-waterline__art">${surface({opening:"square"})}</div>
</section>
<section class="ww-folio__band">
  <div class="ww-folio__wrap ww-folio__spread">
    <div class="ww-stack">
      <p class="ww-kicker">01　動態</p>
      <h2>第一眼看水，第二眼看人</h2>
      <p class="ww-body">首頁先讓人看見團隊的工作，再讓鯨從水線中出現。珍珠白留給文字，深藍留給字形和引線。開場只播一次，標題始終可以閱讀。</p>
      <p class="ww-body">目前樣稿讓鯨首留在畫面。回看單另有一版，讓鯨短暫露面後回到水線。進到案例後，只有翻頁和圖說會帶動視線。</p>
      <div class="ww-cluster"><a class="ww-btn ww-btn--secondary" href="digital-01/motion/Walking-Whale-Mobile.mp4">手機版影片</a>
      <a class="ww-btn ww-btn--secondary" href="digital-01/motion/Walking-Whale-Desktop.mp4">桌面版影片</a></div>
    </div>
    <figure class="ww-figure">
      <video width="1440" height="810" class="ww-folio__media" poster="digital-01/review/proofs/open.jpg" controls playsinline preload="none" muted src="digital-01/motion/Walking-Whale-Desktop.mp4" aria-label="桌面開場與三張案例圖版的無聲示範"></video>
      <figcaption class="ww-figure__caption">官網實際畫面，無聲，12.5 秒。開場後依序翻到電子零件、設計競賽和宗族典藏。</figcaption>
    </figure>
  </div>
</section>
<section class="ww-folio__band ww-folio__services">
  <div class="ww-folio__wrap ww-stack ww-stack--lg">
    <div class="ww-stack ww-stack--sm">
      <p class="ww-kicker">02　縮圖與圖版</p>
      <h2>每個領域都有自己的主角</h2>
      <p class="ww-body">案例讓物件站到前面。水面收在畫面下緣，線條的節奏延續到晶片接腳、摺紙和書頁。轉傳連結用橫圖，方形縮圖另行取景。</p>
      <p class="ww-sm">藍鯨與三件物件為 AI 生成的概念版畫。案例範圍採用<a class="ww-link" href="https://walking-whales.com/" rel="noreferrer noopener" target="_blank">官網已公開的作品</a>。訂位文章與對話均為虛構示例。</p>
    </div>
    <div class="ww-grid ww-grid--2">${previews}</div>
  </div>
</section>
<section class="ww-folio__band">
  <div class="ww-folio__wrap ww-folio__spread">
    <div class="ww-stack">
      <p class="ww-kicker">03　影片署名</p>
      <h2>讓標誌在原地出現</h2>
      <p class="ww-body">線條滑過，留出一整塊深藍。骨架和英文字保持定稿的形狀、比例和距離。</p>
      <div class="ww-cluster">
        <a class="ww-btn ww-btn--secondary" href="digital-01/motion/Walking-Whale-Signature.html">開啟 HTML 片尾</a>
        <a class="ww-btn ww-btn--secondary" download href="digital-01/motion/Walking-Whale-Signature.mp4">下載 MP4</a>
      </div>
    </div>
    <figure class="ww-figure">
       <video class="ww-folio__media" width="1920" height="1080" controls playsinline preload="none" muted poster="digital-01/review/proofs/signature.jpg" src="digital-01/motion/Walking-Whale-Signature.mp4" aria-label="水線帶出深藍底的 Walking Whale 反白標誌"></video>
       <figcaption class="ww-figure__caption">無聲片尾　1920 × 1080　30 fps　3 秒</figcaption>
    </figure>
  </div>
</section>
</main>
<footer class="ww-folio__contact">
  <div class="ww-folio__wrap ww-folio__bar">
    ${logo("pearl")}
    <a class="ww-folio__back" href="ww-cis-digital-review-v1.html">回看樣稿與填答</a>
  </div>
</footer>
</body>
</html>`;
}
