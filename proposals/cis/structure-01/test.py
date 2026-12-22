"""Run with Playwright, Chrome and WebKit. Optional argument is the unzipped HTML."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys

here = Path(__file__).resolve().parent
pagefile = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else here.parent/"ww-cis-structure-01.html"
problems = []
fixtures = """()=>{
  const get=id=>document.getElementById(id), qs=s=>document.querySelector(s), many=s=>Array.from(document.querySelectorAll(s));
  const click=s=>qs(s).click(), check=(ok,msg)=>{if(!ok)throw Error(msg)};
  const hit=(k,v,within='')=>click(within+' [data-set="'+k+'"][data-value="'+v+'"]');
  const show=n=>{
    for(let el=n;el;el=el.parentElement)if(getComputedStyle(el).display==="none")return false;
    return n.getClientRects().length>0&&getComputedStyle(n).visibility==="visible";
  };
  const near=(a,b)=>Math.abs(a-b)<.125;
  const rect=n=>n.getBoundingClientRect();
  const width=()=>check(document.documentElement.scrollWidth<=innerWidth+1,'page overflow');
  width();
  check(document.fonts.size===5&&Array.from(document.fonts).every(f=>f.status==='loaded'),'fonts');
  check(!many('[id]').some((n,i,list)=>list.findIndex(x=>x.id===n.id)!==i),'duplicate ids');
  check(many('[data-chapter]').length===7&&many('.ww-layers i').length===7,'chapters');
  const logo=qs('.ww-logo'),mast=rect(qs('.ww-plates__mast')),box=rect(logo);
  const clearance=box.width*371.349668/1736.358849/2;
  check(box.width>=160&&box.top-mast.top>=clearance&&mast.bottom-box.bottom>=clearance,'logo clearance');
  const wrap=get('test-frame'),row=get('test-columns');
  for(const w of [288,358,639,639.75,640,720,895,959,959.75,960,1084]){
    wrap.style.width=w+'px';
    const n=w<640?4:w<960?8:12,gutter=w<640?16:22;
    for(const [mode,medium,wide] of [['text',5,7],['plate',3,5],['pair',4,6]]){
      hit('arrange',mode);
      const a=rect(row.children[0]),b=rect(row.children[1]),d=(w+gutter)/n;
      const count=n===4?4:n===8?medium:wide;
      check(near(a.width,d*count-gutter)&&near(b.width,d*(n===4?4:n-count)-gutter),mode+' at '+w);
      check(n===4?near(b.top-a.bottom,28):near(b.left-a.right,22),'spacing at '+w);
      check(get('dimensions').textContent.includes(n+' 欄'),'column report');
      width();
    }
  }
  wrap.style.removeProperty('width');
  hit('arrange','text');
  for(const [size,w] of [['narrow',358],['mid',720],['wide',1084],['auto',0]]){
    const input=get('size');input.value=size;input.dispatchEvent(new Event('change'));
    if(w)check(near(rect(wrap).width,w),'preset '+size);
    check(wrap.clientWidth<=get('viewport').clientWidth+1||get('viewport').tabIndex===0,'scroll focus');
    width();
  }
  click('#grid');
  check(getComputedStyle(row,'::after').pointerEvents==='none'&&getComputedStyle(row,'::after').content!=='none','grid');
  click('#grid');
  const nodes=many('#measure-demo h1,#measure-demo .ww-prose > *');
  for(let i=1;i<nodes.length;i++){
    const distance=rect(nodes[i]).top-rect(nodes[i-1]).bottom;
    check(near(distance,[0,20,36,12,17][i]),'real gaps '+i+' '+distance);
    const n=getComputedStyle(nodes[i],'::after');
    check(near(n.height.replace("px","")*1,distance),'measured gap '+distance);
  }
  click('#measure');check(getComputedStyle(nodes[1],'::before').content==='none','hide gaps');click('#measure');
  const viewport=get('illustrations');
  for(const id of ['book','bowl','circuit']){
    hit("subject",id);
    check(many('[data-art]:not([hidden])').every(n=>n.dataset.art===id),'subject sync');
    check(many('[data-set=subject][aria-pressed=true]').length===3,'topic switches');
    const plate=qs('#illustrations [data-art="'+id+'"]'),art=plate.querySelector('.ww-illustration__drawing');
    const thin=rect(art).width<640;
    check(plate.querySelectorAll('.ww-annot__item').length===2,'callouts');
    const marker=plate.querySelector('.ww-annot__marker'),key=plate.querySelector('.ww-annot__legend');
    check(show(marker)===thin&&show(key)===thin,'label breakpoint '+rect(art).width);
    for(const mode of ['outline','structure','all']){
      hit('pass',mode);
      check(show(plate.querySelector('[data-pass="shade"]'))===(mode==='all'),'hatching '+mode);
      check(show(plate.querySelector('[data-pass="structure"]'))===(mode!=='outline'),'interior '+mode);
      check(show(plate.querySelector('[data-leaders]'))===(mode!=='outline'),'follow structure '+mode);
      width();
    }
    click('#leaders');check(!show(marker)&&!show(key)&&!show(plate.querySelector('[data-leaders]')),'leaders off');click('#leaders');
    for(const color of ['dark','single','two']){
      hit('ink',color);
      const part=plate.querySelector('.ww-engraving');
      const stroke=getComputedStyle(part).color;
      check(stroke===(color==='dark'?'rgb(251, 250, 246)':'rgb(13, 31, 60)'),'color '+stroke);
      check((getComputedStyle(part.querySelector('.ww-engraving__hatch')).stroke===stroke)===(color==='single'),'mono '+color);
    }
    for(const n of [16,24,32]){
      hit('nominal',n);
      const icon=qs('#actual [data-art="'+id+'"] [data-cell="'+n+'"] svg');
      check(near(rect(icon).width,n)&&near(rect(icon).height,n),'native size '+n);
      check(qs('#construction [data-art="'+id+'"] [data-study]:not([hidden])').dataset.study===String(n),'grid size');
    }
    const rec=qs('#records [data-art="'+id+'"]');
    click('[data-review="'+id+'"]');
    check(rec.dataset.done==='true'&&rec.textContent.includes('Reviewed'),'review');
    click('#mono');check(getComputedStyle(rec).filter!=='none','gray');click('#mono');
    width();
  }
  click('#guides');check(!show(qs('#construction [data-art=circuit] .ww-plates__guides')),'keylines hidden');click('#guides');
  for(const id of ['book','bowl','circuit']){
    hit('subject',id,'#component');
    const rec=qs('#records [data-art="'+id+'"]');
    check(rec.dataset.done==='true','persist by subject');
    click('[data-review="'+id+'"]');
    check(rec.dataset.done==='false'&&rec.textContent.includes('To review'),'restore state');
  }
  check(many('#family .ww-plates__native svg').length===9,'family');
  return 'passed';
}"""


def run(b,w,js=True):
    p=b.new_page(viewport={"width":w,"height":840},device_scale_factor=2 if w==390 else 1,
                 is_mobile=w<640,has_touch=w<640,java_script_enabled=js,reduced_motion="reduce")
    p.set_default_timeout(4000)
    if b.browser_type.name=="chromium":
        p.context.set_offline(True)
    p.route("http**://**",lambda r:r.abort())
    p.on("request",lambda q:problems.append(q.url[:90]) if q.url.startswith("http") else None)
    p.on("pageerror",lambda err:problems.append(str(err)))
    p.add_init_script("""Object.defineProperty(navigator,'clipboard',{value:{writeText(){throw Error('denied')}}});
    for (const k of ['localStorage','sessionStorage'])Object.defineProperty(window,k,{get(){throw Error()}});""")
    p.goto(pagefile.as_uri())
    if not js:
        assert p.locator("#rail").is_hidden()
        assert p.locator("#illustrations figure:visible").count()==3
        assert p.locator("#family svg:visible").count()==12
        p.close()
        return
    p.evaluate("""Promise.race([document.fonts.ready.then(()=>true),
                 new Promise((_,fail)=>setTimeout(()=>fail(Error('Font timeout')),5000))])""")
    p.wait_for_timeout(140)
    assert p.evaluate(fixtures)=='passed'
    sm=p.locator
    sm("#toggle-menu").click()
    assert sm("#menu").is_visible()
    p.keyboard.press("Escape")
    assert sm("#menu").is_hidden()
    sm("#toggle-menu").click()
    sm('[href="#columns"]').click()
    assert sm("#position").inner_text()=="02 / 07"
    sm("#next").focus()
    p.keyboard.press('Enter')
    assert sm("#position").inner_text()=="03 / 07"
    if w<640:
        sm("#next").tap()
        assert sm("#position").inner_text()=="04 / 07"
    sm("#toggle-menu").click()
    sm('a[href="#rules"]').click()
    assert sm("#position").inner_text()=="07 / 07"
    sm("#copy").click()
    assert sm("#plain").is_visible()
    assert sm("#plain").evaluate("n=>n.selectionStart===0&&n.selectionEnd===n.value.length")
    p.evaluate("navigator.clipboard.writeText=async s=>{window.copied=s}")
    sm("#copy").click()
    assert p.evaluate("window.copied") == sm("#plain").input_value()
    sm("#next").click()
    assert sm("#position").inner_text()=="01 / 07"
    if w in (320,390,768,1280):
        p.evaluate("document.documentElement.style.fontSize='200%'")
        p.wait_for_timeout(175)
        assert p.evaluate("""()=>{
          const el=document.documentElement, q=s=>document.querySelector(s);
          const real=[...document.querySelectorAll('#measure-demo .ww-prose > *')];
          return el.scrollWidth<=innerWidth+1 && innerWidth<=screen.width+1
            && q('#next').getBoundingClientRect().right<=innerWidth
            && real.every((n,i)=>Number(n.dataset.gap)===[40,36,12,34][i]
              && getComputedStyle(n,'::after').content.includes(n.dataset.gap));
        }"""), "text resize and annotations at "+str(w)
        sm('#next').click()
        assert sm('#position').inner_text()=="02 / 07"
    assert not problems,problems
    p.close()


with sync_playwright() as pw:
    for k in ["chrome","webkit"]:
        b=pw.chromium.launch(channel=k) if k=="chrome" else pw.webkit.launch()
        for w in [320,390,695,696,768,1024,1280]:
            run(b,w)
            print(k,w,"layout and controls OK",flush=True)
        run(b,390,False)
        b.close()
assert not problems,problems
