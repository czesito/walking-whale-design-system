"""Offline, real browser checks. No web server, client system or mail app."""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

HERE = Path(__file__).resolve().parent
SITE = HERE.parent / "ww-cis-home-07.html"
INTERVIEW = HERE.parent / "ww-cis-home-review-07.html"
errors = []
INIT = """for (const key of ["localStorage","sessionStorage"])
 Object.defineProperty(window,key,{get(){throw Error("Unexpected storage")}});
 Object.defineProperty(navigator,"clipboard",{value:{writeText(){throw Error("No clipboard")}},configurable:true});
 window.inks={orb:[],tail:[]};
 const original=CanvasRenderingContext2D.prototype.stroke;
 CanvasRenderingContext2D.prototype.stroke=function(...args){
  const out=window.inks[this.canvas.id];
  if(out&&out.length<4000&&this.canvas.offsetWidth>0){
   const m=this.getTransform();
   out.push(this.lineWidth*Math.hypot(m.a,m.b)*this.canvas.offsetWidth/this.canvas.width);
  }
  return original.apply(this,args);
 };
 """
NOGPU = """const ctx=HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext=function(t,...args){return t==="webgl2"?null:ctx.call(this,t,...args);};"""
CLIP = """Object.defineProperty(navigator,"clipboard",{value:{writeText(t){window.got=t;return Promise.resolve()}},configurable:true});"""

def page(b,w=390,h=844,js=True,moving=False,q=False,gpu=False):
    small=w<700
    p=b.new_page(viewport=dict(width=w,height=h),is_mobile=small,has_touch=small,
        device_scale_factor=1,java_script_enabled=js,reduced_motion="no-preference" if moving else "reduce")
    p.set_default_timeout(9500)
    # This WebKit port rejects file URLs under set_offline. Abort all
    # HTTP(S) and independently assert no such requests in either engine.
    if b.browser_type.name=="chromium":
        p.context.set_offline(True)
    p.route("http**://**",lambda r:r.abort())
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.on("request",lambda r:errors.append(r.url[:90]) if r.url.startswith(("http","mailto:")) else None)
    p.add_init_script(INIT)
    if not gpu:
        p.add_init_script(NOGPU)
    p.goto((INTERVIEW if q else SITE).as_uri())
    if js:
        expect(p.locator("body")).to_have_attribute("data-ready","true")
        assert p.evaluate("[...document.fonts].every(f=>f.status!=='error')")
    assert p.evaluate("""()=>{const ids=Array.from(document.querySelectorAll('[id]'),n=>n.id);
        return ids.length===new Set(ids).size}""")
    assert p.evaluate("""()=>[...document.querySelectorAll('[aria-controls]')].every(
        n=>document.getElementById(n.getAttribute('aria-controls')))""")
    return p


def act(p,s):
    n=p.locator(s)
    n.tap() if p.viewport_size["width"]<700 else n.click()


def fit(p):
    w=p.viewport_size["width"]
    assert p.evaluate("document.documentElement.scrollWidth")<=w+1, w
    issues=p.evaluate("""()=>[...document.querySelectorAll('button:enabled,a,summary')].filter(n=>{
      const r=n.getBoundingClientRect();
      return r.width>0&&!n.closest('[inert]')&&!n.classList.contains("ww-skip-link")
        &&getComputedStyle(n).visibility!=="hidden"&&(r.x<-.91||r.right>innerWidth+.91||r.width<43.8||r.height<43.8);
    }).map(n=>[n.id||n.outerHTML.slice(0,44),n.textContent.slice(0,21),n.offsetWidth,n.offsetHeight])""")
    assert not issues,(w,issues[:8])


def jump(p,id):
    p.evaluate("""id=>{const r=document.getElementById(id).getBoundingClientRect();
        scrollTo(0,r.top+scrollY-document.getElementById('mast').offsetHeight+1)}""",id)
    p.wait_for_timeout(190)


def weight(p,both=True):
    r=p.evaluate("""()=>Object.fromEntries(Object.entries(window.inks).map(([k,a])=>
        [k,[a.length,Math.min(...a),Math.max(...a)]]))""")
    for key in (["orb","tail"] if both else ["tail"]):
        n,lo,hi=r[key]
        assert n>=64 and abs(lo-.8)<.0001 and abs(hi-.8)<.0001,(key,r)
    return r


def talk(b,w,h,keys=True):
    p=page(b,w,h)
    l=p.locator
    print(b.browser_type.name,w,"chat",flush=True)
    assert l("#float").is_hidden() and l("#chat").is_hidden()
    assert l("#opening").is_visible() and l("#rejoin").is_hidden()
    assert l("#dispatch").is_disabled()
    assert not l("form").count()
    note="We don’t know where to start. <example> & 雙向"
    l("#opening").fill(note)
    l("#opening").evaluate("e=>e.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',isComposing:true,bubbles:true}))")
    assert l("#chat").is_hidden() and l("#float").is_hidden()
    if w>700 and keys:
        l("#opening").press("Shift+Enter")
        assert l("#chat").is_hidden()
        l("#opening").press("Enter")
    else:
        act(p,"#dispatch")
    expect(l("#chat")).to_be_visible()
    assert note in l("#thread").inner_text() and not l("#thread example").count()
    assert "brief" in l("#thread").inner_text()
    assert l("#thread [data-by=you]").count()==1
    assert l("#opening-row").is_hidden()
    assert l("#ask-person").is_visible()
    assert l("#chat-foot").bounding_box()["y"] < l("#reply-row").bounding_box()["y"]
    fit(p)
    act(p,"#ask-person")
    assert l("#direct-mail").is_visible() and l("#direct-mail a").get_attribute("href")=="mailto:agiblida@gmail.com"
    act(p,"#direct-mail [data-copy-email]")
    assert p.evaluate("window.getSelection().toString()")=="agiblida@gmail.com"
    act(p,"#close-address")
    l("#reply").fill("We keep calling the coach.")
    if w>700 and keys:
        p.keyboard.press("Escape")
    else:
        act(p,"#minimize")
    assert l("#rejoin").is_visible() and l("#float").is_visible() and l("#chat").is_hidden()
    act(p,"#rejoin")
    assert l("#reply").input_value()=="We keep calling the coach."
    act(p,"#send")
    assert l("#thread [data-by=you]").count()==2
    act(p,"#minimize")
    act(p,"#dive")
    expect(l("#water")).to_have_attribute("data-depth","1.000")
    assert l("#water").get_attribute("data-row")=="78"
    act(p,"#summon")
    assert l("#thread [data-by=you]").count()==2
    act(p,"#minimize")
    weight(p)
    jump(p,"contact")
    p.evaluate(CLIP)
    act(p,"#contact [data-copy-email]")
    assert p.evaluate("window.got")=="agiblida@gmail.com"
    act(p,"#last-chat")
    assert note in l("#thread").inner_text()
    act(p,"#minimize")
    p.reload()
    expect(l("body")).to_have_attribute("data-ready","true")
    assert not l("#thread [data-by]").count() and not l("#opening").input_value()
    p.close()


def check_navigation(p,key,w):
    l=p.locator
    expect(l("#menu")).to_have_attribute("data-design",key)
    expect(l("#menu")).to_have_attribute("data-phase","open")
    assert l("#menu [aria-current]").count()==1
    assert l("#menu nav a:visible").count()==7
    problems=p.evaluate("""()=>[...document.querySelectorAll('#menu button, #menu a, #menu .ww-ix__chapter, #menu .ww-ix__foot, #contents')].flatMap(n=>{
      const r=n.getBoundingClientRect();
      if(!r.width)return [];
      const root=n.closest("#contents");
      if(r.right>innerWidth+.95||r.left<-.95||n.scrollWidth>n.clientWidth+1||
        (n.matches("button,a")&&(r.height<43.8||r.width<43.8))||
        (!root&&(r.bottom>innerHeight+1||r.top<-.5)))return [[n.textContent.trim().slice(0,28),r.x,r.y,r.width,r.height,n.clientWidth,n.scrollWidth]];
      return [];
    })""")
    assert not problems,(key,w,problems)
    assert p.evaluate('document.querySelector("#menu").contains(document.activeElement)')
    assert l("#menu :is(button,a)").all()[0].is_visible()


def explore(b,w,h):
    p=page(b,w,h)
    l=p.locator
    print(b.browser_type.name,w,"navigation, conversations and projects",flush=True)
    fit(p)
    assert p.evaluate("document.documentElement.lang")=="en"
    assert l("#water").get_attribute("data-row")=="78"
    for image in l(".ww-logo").all():
        assert image.evaluate("n=>n.naturalWidth>0&&n.getAttribute('src').startsWith('data:image/svg+xml;base64,')")
    act(p,"#toggle")
    for key in "abcde":
        act(p,f'[data-design-key="{key}"]')
        check_navigation(p,key,w)
        assert l("#menu a[aria-current]").get_attribute("href")=="#top"
    act(p,"#menu a[href='#services']")
    assert l("#menu").is_hidden() and l("#low-toggle").is_visible()
    expect(l("#services")).to_be_in_viewport()
    assert p.evaluate("document.activeElement.id")=="services"
    assert l("#float").is_visible()
    if w<=930:
        expect(l("#low-name")).to_have_text("Services")
    act(p,"#low-toggle")
    check_navigation(p,"e",w)
    assert l("#menu a[aria-current]").get_attribute("href")=="#services"
    act(p,'[data-design-key="b"]')
    act(p,"#shut")
    assert l("#low-toggle").is_hidden()
    assert p.evaluate("document.activeElement.id")=="toggle"
    act(p,"#catalogue summary")
    assert l("#catalogue li").count()==12 and l("#catalogue li").first.is_visible()
    act(p,"#catalogue summary")
    for i,scene in enumerate(["restaurant","studio","archive"]):
        jump(p,"services")
        act(p,f'[data-station-key="{i}"]')
        assert l(f'[data-layer="{i}"]').get_attribute("aria-pressed")=="true"
        assert l(f'#scope-{i}').is_visible() and l("[data-scope]:visible").count()==1
        l(f'[data-station-key="{(i+1)%3}"]').hover()
        assert l("[data-station-key]").evaluate_all("""ns=>{
          const on=ns.find(b=>b.getAttribute("aria-pressed")==="true");
          const selected=getComputedStyle(on).backgroundColor;
          return ns.filter(n=>getComputedStyle(n).backgroundColor===selected).length===1;
        }""")
        p.mouse.move(0,0)
        fit(p)
        act(p,f'#scope-{i} a')
        assert l(f'[data-tale="{scene}"]').is_visible()
        assert l(f'[data-switch="{scene}"]').get_attribute("aria-pressed")=="true"
        assert l("#conversation [data-switch]:visible").count()==3
        act(p,f'[data-tale="{scene}"] [data-step="1"]')
        assert l('[data-say="1"]:visible').count()==3
        assert l('[data-say="0"]:visible').count()==0
        assert "?" in l(".ww-hm__shared:visible").inner_text()
        act(p,f'[data-tale="{scene}"] [data-step="0"]')
        assert l('[data-say="0"]:visible').count()==3
        fit(p)
    for scene in ["archive","studio","restaurant"]:
        assert l('[data-tale]:visible').get_attribute('data-tale')==scene
        act(p,f'[data-tale="{scene}"] [data-step="1"]')
        act(p,f'[data-tale="{scene}"] [data-another]')
    jump(p,"work")
    assert l("[data-group],[data-pair],#cycle").count()==0
    assert l(".ww-hm__case:visible").count()==7
    assert l(".ww-log__tags").count()==7
    for item in l(".ww-hm__case").all():
        old=item.locator("output").inner_text()
        item.locator('[data-state="1"]').click()
        assert item.locator("output").inner_text()!=old
        assert item.get_attribute("data-view")=="1"
    assert l('.ww-hm__case[data-view="1"]').count()==7
    fit(p)
    jump(p,"people")
    for i in range(5):
        item=l(f'[data-person="{i}"]')
        item.locator("summary").click()
        assert item.locator("p").is_visible()
    jump(p,"contact")
    act(p,"#contact a[href='#top'].ww-hm__next")
    expect(l("#water")).to_have_attribute("data-depth","0.000")
    assert p.evaluate("scrollY")<3
    p.close()


def menus(b):
    print(b.browser_type.name,'open, dismiss, switch, gestures, focus, chat',flush=True)
    p=page(b,390,844,moving=True)
    l=p.locator
    jump(p,'work')
    for key in 'abcde':
        original=p.evaluate('scrollY')
        act(p,'#toggle')
        expect(l('#menu')).to_have_attribute('data-phase','open')
        act(p,f'[data-design-key="{key}"]')
        check_navigation(p,key,390)
        assert l("#menu a[aria-current]").get_attribute("href")=="#work"
        if key=='a':
            p.keyboard.press('Escape')
        elif key=='b':
            p.mouse.click(3,183)
        elif key=='c':
            act(p,"#shut")
        else:
            s=p.context.new_cdp_session(p) if b.browser_type.name=='chromium' else None
            vertical=key=='e'
            if s:
                def drag(action,x=0,y=0):
                    s.send("Input.dispatchTouchEvent",{"type":"touch"+action,
                           "touchPoints":[] if action=="End" else [dict(x=x,y=y)]})
                x,y=(125,523) if vertical else (80,286)
                drag('Start',x,y)
                for a in range(1,9):
                    drag("Move",x+(not vertical)*a*24,y+vertical*a*24)
                drag("End")
                s.detach()
            else:
                p.mouse.move(125,525)
                p.mouse.down()
                p.mouse.move(125 if vertical else 322,730 if vertical else 525,steps=10)
                p.mouse.up()
        expect(l('#menu')).to_be_hidden()
        assert abs(p.evaluate('scrollY')-original)<3
        assert p.evaluate('document.activeElement.id')=='toggle'
    expect(l("#low-name")).to_have_text("Projects")
    p.locator('#low-toggle').focus()
    p.keyboard.press('Enter')
    check_navigation(p,'e',390)
    p.keyboard.press('Shift+Tab')
    assert p.evaluate('document.activeElement.dataset.designKey')=='e'
    p.keyboard.press('Tab')
    assert p.evaluate('document.activeElement.id')=='shut'
    act(p,"#menu-motion")
    act(p,'[data-design-key="c"]')
    assert l('#menu').get_attribute('data-phase')=='open'
    act(p,'#menu a[href="#approach"]')
    expect(l("#water")).to_have_attribute("data-depth","1.000")
    act(p,"#summon")
    l("#reply").fill('What can we build?')
    act(p,'#toggle')
    act(p,'#shut')
    assert l('#reply').input_value()=='What can we build?'
    act(p,'#toggle')
    act(p,'#menu a[href="#top"]')
    assert l('#chat').is_hidden()
    assert p.evaluate('scrollY')<2
    p.close()

def widths(b):
    for w,h in [(320,568),(360,740),(430,932),(768,1024),(844,390),(1024,768),(1280,720),(1440,900),(1920,1080)]:
        p=page(b,w,h)
        fit(p)
        assert p.locator("#dive").bounding_box()["y"]<h
        assert p.locator("#dispatch").bounding_box()["y"]<h
        p.locator("#opening").fill("Example "*40)
        fit(p)
        p.locator("#dispatch").click()
        fit(p)
        c=p.locator("#chat").bounding_box()
        assert c["y"]>=0 and c["y"]+c["height"]<=h
        assert p.locator("#thread").evaluate("n=>n.clientHeight")>=60
        p.locator("#minimize").click()
        jump(p,"work")
        act(p,"#toggle")
        for key in "abcde":
            act(p,f'[data-design-key="{key}"]')
            check_navigation(p,key,w)
        act(p,"#shut")
        jump(p,"conversation")
        act(p,'[data-switch="studio"]')
        act(p,'[data-tale=studio] [data-step="1"]')
        fit(p)
        p.close()
    print(b.browser_type.name,"all widths passed",flush=True)


def keyboard(b):
    print(b.browser_type.name,"keyboard and visual viewport",flush=True)
    for w,h in [(320,568),(390,844)]:
        p=page(b,w,h)
        l=p.locator
        l("#opening").fill("Here is the beginning of a story. "*7)
        p.evaluate("""()=>{
          Object.defineProperty(window.visualViewport,'height',{get(){return innerHeight*.46}});
          visualViewport.dispatchEvent(new Event('resize'));
        }""")
        p.wait_for_timeout(140)
        assert p.evaluate("document.querySelector('#dispatch').getBoundingClientRect().bottom<=visualViewport.height")
        l("#dispatch").evaluate("e=>e.click()")
        l("#reply").focus()
        p.evaluate("visualViewport.dispatchEvent(new Event('resize'))")
        l("#reply").fill("The detail is in the old book. "*5)
        p.wait_for_timeout(160)
        assert p.evaluate("document.querySelector('#send').getBoundingClientRect().bottom<=visualViewport.height")
        assert l("#thread").evaluate("n=>n.clientHeight")>=35
        p.close()
    p=page(b,1280,800)
    p.locator("#water").focus()
    p.keyboard.press("ArrowLeft")
    expect(p.locator("#water")).to_have_attribute("aria-valuenow","65")
    p.keyboard.press("Tab")
    assert p.evaluate("document.activeElement.id")=="opening"
    p.close()


def motion(b):
    print(b.browser_type.name,"motion",flush=True)
    p=page(b,390,844,moving=True,gpu=True)
    l=p.locator
    read=lambda:float(l("#water").get_attribute("data-origin"))
    if b.browser_type.name=="chromium":
        c=p.context.new_cdp_session(p)
        def drag(event,x=0,y=0):
            c.send("Input.dispatchTouchEvent",{"type":"touch"+event,
                   "touchPoints":[] if event=="End" else [dict(x=x,y=y)]})
        start=read()
        drag("Start",255,487)
        for i in range(1,8):
            drag("Move",255-22*i,487+i*7)
        drag("End")
        coast=read()
        p.wait_for_timeout(460)
        end=read()
        assert end<start-.13 and end<coast-.01,(start,coast,end)
        assert p.evaluate("scrollY")<3
        drag("Start",94,678)
        for i in range(1,9):
            drag("Move",94,678-i*34)
        drag("End")
        p.wait_for_timeout(320)
        assert p.evaluate("scrollY")>80
        assert abs(read()-end)<.13,(read(),end)
        p.evaluate("scrollTo(0,0)")
        p.wait_for_timeout(180)
    l("#opening").fill("What would it cost?")
    act(p,"#dispatch")
    assert not l("#passage").is_hidden()
    expect(l("#passage")).to_be_hidden()
    assert "scope" in l("#thread").inner_text()
    assert l("#thread [data-by=you]").count()==1
    x=l("#tail").evaluate("n=>n.toDataURL()")
    p.wait_for_timeout(380)
    assert x!=l("#tail").evaluate("n=>n.toDataURL()")
    act(p,"#minimize")
    p.wait_for_timeout(730)
    weight(p)
    act(p,"#dive")
    expect(l("#water")).to_have_attribute("data-depth","1.000")
    p.wait_for_timeout(420)
    assert l("#water").get_attribute("data-row")=="78"
    act(p,"#motion")
    p.wait_for_timeout(180)
    x=l("#orb").evaluate("n=>n.toDataURL()")
    p.wait_for_timeout(180)
    assert x==l("#orb").evaluate("n=>n.toDataURL()")
    p.close()
    p=page(b,1280,800,moving=True)
    l=p.locator
    start=read()
    p.mouse.move(212,544)
    p.wait_for_timeout(650)
    assert read()<start-.25,(read(),start)
    jump(p,"services")
    act(p,"[data-station-key='1']")
    expect(p.locator("#scope-1")).to_be_visible()
    p.close()


def select(p,id,key):
    choice=p.locator(f'[name="{id}"][value="{key}"]')
    choice.check()
    assert choice.is_checked()


def pct(p):
    l=p.locator
    value=int(l("[data-q-meter]").get_attribute("aria-valuenow"))
    assert l("[data-q-percent]").inner_text()==str(value)+"%"
    assert l("[data-q-fill]").get_attribute("width")==str(value)+"%"
    r=l("[data-q-meter]").bounding_box()
    assert r["height"]>=10 and r["width"]>=p.viewport_size["width"]*.84
    assert r["y"]<125
    return value


def questionnaire(b,w):
    print(b.browser_type.name,w,"review, live index, copy and reset",flush=True)
    p=page(b,w,844,q=True)
    l=p.locator
    assert pct(p)==0
    act(p,"#results")
    assert l("#copy").is_disabled()
    act(p,"#unanswered")
    act(p,"#q-keep [data-live=b]")
    check_navigation(p,"b",w)
    assert l("#behind img").evaluate("i=>i.naturalWidth>0")
    assert l("#menu a[aria-current]").get_attribute("href")=="#services"
    act(p,"#menu [data-jump-to=work]")
    assert "Projects" in l("#q-keep [data-landed]").inner_text()
    act(p,"#q-keep [data-live=d]")
    check_navigation(p,"d",w)
    assert l("#menu a[aria-current]").get_attribute("href")=="#work"
    p.keyboard.press("Escape")
    expect(l("#menu")).to_be_hidden()
    assert pct(p)==0 and l('[data-option] input:checked').count()==0
    choices=dict(keep="unsure",reason="art",phone="b",wide="c",move="fine",borrow="scale",
        entry="top",focus="all",copy="s1",gap="local",detail="flow",switch="clear",
        opening="archive",list="all",tone="as",next="index")
    percents=[]
    for id,key in choices.items():
        assert l("#q-"+id).is_visible()
        fit(p)
        if id=="wide":
            act(p,"#q-wide [data-preview=desk-d]")
            act(p,"#q-wide [data-zoom]")
            assert l("#enlarged").evaluate("n=>n.naturalWidth")>1000
            act(p,"#large")
            assert l("#enlarge").get_attribute("data-full") is not None
            act(p,"#dismiss")
        if id=="copy":
            for code in ["S2","S3","S1"]:
                act(p,f"[data-lettering={code}]")
                assert l(f"#copy-{code}").is_visible()
            assert not l("#q-copy input:checked").count()
        select(p,id,key)
        if id=="phone":
            act(p,"#memo-panel-phone summary")
            l("#memo-phone").fill("等確認 note B")
        if id=="switch":
            act(p,"#memo-panel-switch summary")
            l("#memo-switch").fill("初談 note 07")
        percents.append(pct(p))
        act(p,"#advance")
    assert len(percents)==16 and percents[-1]==100 and all(x<y for x,y in zip(percents,percents[1:]))
    report=l("#reply").input_value()
    assert "已答 16 題" in report and "初談 note" in report and "等確認 note" in report
    assert "agiblida@" not in report and "Services" not in report
    act(p,"#copy")
    assert "全選" in l("#copied").inner_text()
    assert l("#reply").evaluate("n=>n.selectionStart===0&&n.selectionEnd===n.value.length")
    p.evaluate(CLIP)
    act(p,"#quick-copy")
    assert p.evaluate("window.got")==report
    act(p,"[data-jump=focus]")
    select(p,"focus","keep")
    assert "省下 7 題" in l("[data-q-savings]").inner_text()
    act(p,"#results")
    assert "初談 note" not in l("#reply").input_value() and l("[data-jump=switch]").count()==0
    act(p,"[data-jump=focus]")
    select(p,"focus","all")
    assert "恢復" in l("#notice").inner_text()
    act(p,"#results")
    assert "初談 note" not in l("#reply").input_value()
    act(p,"[data-jump=switch]")
    assert not l("#memo-switch").is_editable()
    act(p,"#q-switch [data-use]")
    act(p,"#results")
    assert l("#reply").input_value()==report
    act(p,"[data-jump=keep]")
    select(p,"keep","c")
    assert "少看 8 個選項" in l("[data-q-savings]").inner_text()
    act(p,"#advance")
    assert l('[name=phone][value=b]').is_disabled()
    assert l("#memo-phone").get_attribute("readonly") is not None
    act(p,"#results")
    assert "等確認 note" not in l("#reply").input_value()
    act(p,"#result details summary")
    act(p,"#cancel")
    assert pct(p)<100
    act(p,"#result details summary")
    act(p,"#reset")
    assert pct(p)==0
    for key,val in [("keep","later"),("focus","keep"),("next","index")]:
        select(p,key,val)
        act(p,"#advance")
    assert pct(p)==100 and "已答 3 題" in l("#reply").input_value()
    p.reload()
    expect(l("body")).to_have_attribute("data-ready","true")
    assert pct(p)==0
    p.close()


def static(b):
    p=page(b,390,js=False)
    assert p.locator("[data-view]").count()==7
    assert p.locator("#scope-2").is_visible()
    assert p.locator("#contact a[href^='mailto']").is_visible()
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
    p.close()
    p=page(b,390,js=False,q=True)
    assert "靜態閱讀版" in p.locator("body").inner_text()
    assert p.locator("noscript h2").count()>=15
    p.close()


if __name__=="__main__":
    args=argparse.ArgumentParser()
    args.add_argument("--site",type=Path,default=SITE)
    args.add_argument("--review",type=Path,default=INTERVIEW)
    args.add_argument("--engine",default="both",choices=["both","webkit","chromium"])
    args.add_argument("--only",choices=["talk","explore","menus","keyboard","motion","widths","review","static"])
    args.add_argument("--quick",action="store_true")
    opts=args.parse_args()
    SITE=opts.site.resolve()
    INTERVIEW=opts.review.resolve()
    with sync_playwright() as pw:
        for engine in ["chromium","webkit"]:
            if opts.engine not in ("both",engine):
                continue
            b=pw.chromium.launch(channel="chrome") if engine=="chromium" else pw.webkit.launch()
            for case in [talk,explore,menus,keyboard,motion,widths,questionnaire,static]:
                if opts.only and opts.only!=("review" if case==questionnaire else case.__name__):
                    continue
                if opts.quick and case in (menus,keyboard,motion,widths):
                    continue
                if case in (talk,explore):
                    case(b,390,844)
                    if not opts.quick:
                        case(b,1280,800)
                elif case==questionnaire:
                    case(b,390)
                    if not opts.quick:
                        case(b,1280)
                else:
                    case(b)
                assert not errors,errors
            b.close()
    print("Requested offline tests passed.")
