// Exercised against the single file. Only DOM events, no access to internal state.
async () => {
  const one=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
  const click=s=>one(s).click();
  const fill=(s,value)=>{
    const n=one(s);n.value=value;n.dispatchEvent(new Event("input",{bubbles:true}));
  };
  const test=(x,msg)=>{if(!x)throw Error(msg)};
  const active=()=>one("#questions [data-question]:not([hidden])").dataset.question;
  function jump(id){
    if(one("#reply").hidden)click("#view-reply");
    click("#index [data-jump="+id+"]");
    test(active()===id,"jump "+id);
  }
  const choose=(id,x)=>{jump(id);click("#"+id+"-"+x)};
  const percent=()=>Number(one("[data-q-meter]").getAttribute("aria-valuenow"));
  const response=()=>{
    if(one("#reply").hidden)click("#view-reply");
    return one("#response").value;
  };
  const size=label=>{
    test(document.documentElement.scrollWidth<=innerWidth+1,"overflow "+label);
    const meter=one("[data-q-meter]").getBoundingClientRect();
    test(meter.width>=innerWidth*.53&&meter.height>=10&&meter.top>=0&&meter.bottom<=140,"progress visibility "+label);
  };
  const checkCount=(answered,n)=>{
    test(one("#count").textContent===answered+" / "+n,"count "+one("#count").textContent);
    test((percent()===100)===(answered===n),"completion");
    test(one("[data-q-fill]").getAttribute("width")===percent()+"%","fill");
    test(one("[data-q-percent]").textContent===percent()+"%","readout");
  };
  checkCount(0,25);size("intro");
  test((await window.typeFaces).every(v=>!v),"font load");
  test(all("#ww-v2 path").length===2&&one("#ww-v2").getAttribute("viewBox")==="-92.48 47.38 1740.36 585.32","signed vector");
  click("#lens");
  for(const o of ["compact","measured","pronounced"]){
    click("[data-pick="+o+"]");
    checkCount(0,25);
    test(one("#switch-view svg").dataset.scale==="1","actual narrow size");
  }
  click("#take");checkCount(1,25);test(one("#scale-pronounced").checked,"explicit vote");
  click("#lens");
  click("#view-proof");size("proof");
  test(one("#combined [data-identity]").getAttribute("href")==="#ww-v2","mark");
  test(one("#combined text").getAttribute("font-size")==="46","dependent scale");
  click("[data-version=default]");
  test(one("#combined text").getAttribute("font-size")==="42","designer scale");
  test(one("#combined text.ww-waterline__tidal").textContent==="people","one word");
  test(one("#combined text[font-style=italic]").textContent.trim().length,"real italic");
  test(one(".ww-table-wrap").scrollWidth<=one(".ww-table-wrap").clientWidth+1,"spec width");
  click("#night");test(one("#combined use.ww-waterline__paper"),"reverse");
  click("[data-proofwidth=wide]");size("wide");
  test(one("#combined text").getAttribute("font-size")==="64","wide scale");
  if(innerWidth<800){
    test(+one("#combined svg").dataset.scale<1,"reduced");
    click("#p-actual");fill("#p-position","62");
    await new Promise(r=>requestAnimationFrame(r));
    test(+one("#combined svg").dataset.scale===1&&one("#combined svg").viewBox.baseVal.x>0,"panning");
    click("#p-actual");
  }
  click("#night");click("[data-proofwidth=narrow]");click("#view-proof");
  test(one("#scale-pronounced").checked,"proof did not vote");
  click("#clear");checkCount(0,25);
  click("#next");checkCount(0,25);
  click("#view-reply");click("#unfinished");test(active()==="scale","first blank");
  // Skip gates restore the hidden answer on reopening. Exports never mention it.
  choose("displayTrack","old");fill("#memo-displayTrack","buried-note");
  choose("display","same");checkCount(1,23);
  test(one("#notice").textContent.includes("大字字距"),"skip announcement");
  test(!response().includes("buried-note")&&!one("#index [data-jump=displayTrack]"),"skipped note");
  choose("display","unknown");checkCount(2,25);
  test(one("#notice").textContent.includes("已恢復"),"restored announcement");
  test(response().includes("buried-note"),"restored note");
  choose("display","same");click("#next");test(active()==="headTrack","next visible");
  click("#prev");test(active()==="display","previous visible");
  choose("lead","plain");choose("quote","inside");choose("kicker","none");checkCount(4,20);
  test(one("[data-q-savings]").textContent.includes("省下 5 題"),"savings");
  choose("index","below");fill("#memo-index","quarantined");
  choose("caption","small");checkCount(5,20);
  test(one("[data-q-savings]").textContent.includes("少看 1 個選項"),"option savings");
  test(!response().includes("quarantined"),"quarantine");
  jump("index");
  test(one("#index-below").disabled&&one("#index-below").closest("label").hidden,"option hidden");
  test(!one("#q-index [data-cache]").hidden,"confirmation UI");
  click("#accept-one");test(one("#index-match").checked,"conditional suggestion");
  test(!response().includes("quarantined"),"no silent note reuse");
  jump("index");click("#q-index [data-restore]");
  test(response().includes("quarantined"),"explicit note restored");
  choose("caption","normal");
  test(!one("#index-below").disabled,"option restored");
  choose("kicker","full");choose("kickerTrack","wide");fill("#memo-kickerTrack","letter-specific");
  choose("kicker","number");
  test(one("#kickerTrack-wide").disabled&&!response().includes("letter-specific"),"kicker filtering");
  choose("kicker","full");
  test(!one("#kickerTrack-wide").disabled&&one("#kickerTrack-wide").checked&&!response().includes("letter-specific"),"option restoration");
  jump("kickerTrack");click("#q-kickerTrack [data-drop]");
  choose("kicker","none");choose("caption","small");choose("body","other");
  jump("paragraph");fill("#memo-paragraph","only text　<&>");
  test(response().includes("文字回覆")&&response().includes("only text　<&>"),"note only");
  test(response().includes("另有想法"),"alternate");
  click("[data-adopt='2']");test(response().includes("only text")&&response().includes("另有想法"),"preserve votes");
  click("#undo");test(!response().includes("正文字距"),"undo");
  for(let g=0;g<6;g++)one("[data-adopt='"+g+"']")?.click();
  checkCount(20,20);
  const out=response();
  test(!out.includes("大字行距")&&!out.includes("導言行距")&&!out.includes("題前字距")&&!out.includes("引句行距"),"shortest export");
  test(out.includes("已答 20 題，共 20 題")&&one("#unfinished").hidden,"all relevant");
  size("reply");
  test(one("#response").readOnly,"read-only");
  fill("#overall","global comment");click("#review-all");click("#finish");
  test(response().includes("global comment"),"overall note");
  click("#manual");test(one("#response").selectionEnd===response().length,"manual selection");
  return out;
}
