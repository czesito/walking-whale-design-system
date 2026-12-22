// Check the role values on the actual selectable HTML. Measurements in CSS px.
() => {
  const paper=document.querySelector("#paper"), page=document.querySelector("#reading");
  const get=sel=>page.querySelector(sel), box=sel=>get(sel).getBoundingClientRect();
  const css=sel=>getComputedStyle(get(sel));
  const check=(ok,label)=>{if(!ok)throw Error(label)};
  const close=(actual,expected,label,tolerance=.085)=>check(Math.abs(actual-expected)<tolerance,
    label+": got "+actual+", expected "+expected);
  const wide=Math.max(0,Math.min(1,(page.clientWidth-448)/448));
  const black="rgb(13, 31, 60)", blue="rgb(46, 95, 122)", white="rgb(251, 250, 246)";
  const dark=page.classList.contains("ww-on-dark");
  const ink=dark?white:black,sub=dark?white:blue;
  const head="Marcellus",text="Libre Baskerville",mono="IBM Plex Mono";
  const roles=[
    ["#opening",head,42+22*wide,1.10,-.01],
    ["#article-title",head,34+14*wide,1.18,0],
    ["h2",head,26+8*wide,1.18,0],
    ["h3",head,21+4*wide,1.18,0],
    [".ww-lede",text,19,1.46,0],
    ["#first",text,17,1.62,0],
    [".ww-reading__run-in",text,17,1.62,0,600],
    [".ww-reading__quote",text,22+3*wide,1.36,0],
    [".ww-figure__caption", "Inter",14,1.48,0],
    [".ww-figure__no",mono,13,1.40,0,400,sub],
    [".ww-kicker",mono,13,1.40,.14,400,sub],
    [".ww-kicker__no",mono,13,1.40,.06,400,sub]
  ];
  for(const [sel,family,size,lh,track,weight=400,col=ink] of roles){
    const style=css(sel);
    check(style.fontFamily.split(",")[0].replaceAll('"',"")===family,sel+" font");
    close(parseFloat(style.fontSize),size,sel+" size");
    close(parseFloat(style.lineHeight),size*lh,sel+" leading");
    close(parseFloat(style.letterSpacing)||0,size*track,sel+" tracking",.005);
    check(+style.fontWeight===weight&&style.fontStyle==="normal",sel+" weight");
    check(style.color===col,sel+" ink "+style.color);
    close(box(sel).left,box("#first").left,sel+" axis");
  }
  check(css(".ww-kicker").textTransform==="uppercase"&&css(".ww-kicker__no").textTransform==="none","caps");
  check(css(".ww-em").fontStyle==="normal"&&css(".ww-em").color===sub,"people");
  check(css(".ww-prose em").fontStyle==="italic","true italic");
  check(get(".ww-prose em").getClientRects().length===1,"keep the emphasis together");
  check(box(".ww-kicker").top>box("#opening").bottom,"order");
  check(box(".ww-figure__no").bottom<box(".ww-figure__caption span:last-child").top,"caption order");
  close(box(".ww-lede").top-box("h1").bottom,20,"title gap");
  close(box("h2").top-box(".ww-lede").bottom,36,"before h2");
  close(box("#first").top-box("h2").bottom,12,"after h2");
  close(box("#second").top-box("#first").bottom,17,"paragraph gap");
  close(box(".ww-figure__caption").top-box(".ww-prose p:last-of-type").bottom,36,"before caption");
  const logo=box("img");
  const safety=logo.width*.5*371.349668/1736.358849;
  close(logo.width/ logo.height,1740.36/585.32,"lockup ratio",.025);
  check(logo.width>=160&&logo.left-page.getBoundingClientRect().left>=safety&&
    logo.top-page.getBoundingClientRect().top>=safety&&box("#opening").top-logo.bottom>=safety,"logo clear space");
  const margin=box(".ww-kicker").width;
  const width=box(".ww-prose").width;
  close(width,Math.min(margin,631.17),"52ch column",1);
  check(document.querySelector('#measures').textContent.includes(Math.round(width)+" px"),"spec reflects the loaded fonts");
  check(page.scrollWidth<=page.clientWidth+1,"clipping");
  check(paper.dataset.size!=="auto"||paper.scrollWidth<=paper.clientWidth+1,"initial width");
  check(document.documentElement.scrollWidth<=innerWidth+1,"page overflow");
  check(get("#opening").textContent==="We work with people before we work on systems","editable words");
  const [a,b]=Array.from(get("#opening").children,n=>n.getBoundingClientRect());
  check(b.top>=a.bottom-1,"phrase break");
  return [page.clientWidth,Math.round(width)];
}
