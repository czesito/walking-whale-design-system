"""Offline, real browser checks. No web server, client system or mail app."""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

HERE = Path(__file__).resolve().parent
SITE = HERE.parent / "ww-cis-home-08.html"
INTERVIEW = HERE.parent / "ww-cis-illustrations-08.html"
GUIDE = HERE.parent / "ww-cis-components-08.html"
KIT = HERE.parents[2]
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

def page(b,w=390,h=844,js=True,moving=False,q=False,gpu=False,doc=None,touch=None):
    small=w<700
    p=b.new_page(viewport=dict(width=w,height=h),is_mobile=small,has_touch=small if touch is None else touch,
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
    p.goto((doc or (INTERVIEW if q else SITE)).as_uri())
    if js and (doc is None or doc == GUIDE):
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


def check_navigation(p,w,mode=None):
    l=p.locator
    mode=mode or ("wide" if w>1024 else "compact")
    expect(l("#mast")).to_have_attribute("data-mode",mode)
    assert l("#desktop").count()==1 and not l("#low-toggle,[data-design-key],#toggle").count()
    assert l("#desktop a").count()==7
    if mode=="wide":
        assert l("#open-menu").is_hidden()
        assert l("#desktop a:visible").count()==6
        assert l("#desktop [data-ww-surface]").is_hidden()
        assert l("#desktop").evaluate("n=>n.scrollWidth<=n.offsetWidth+1")
    else:
        assert l("#open-menu").is_visible()
        if l("#menu").is_hidden():
            assert l("#desktop").is_hidden()
            pos=l("#open-menu").bounding_box()
            assert pos['x']>w*.54 and pos['y']<60,pos
        else:
            assert l("#menu #desktop a:visible").count()==7
            assert l("#menu .ww-chapters__shore path").count()==23
            assert l("#open-menu").get_attribute("aria-expanded")=="true"


def explore(b,w,h):
    p=page(b,w,h)
    l=p.locator
    print(b.browser_type.name,w,"navigation, conversations and projects",flush=True)
    fit(p)
    assert p.evaluate("document.documentElement.lang")=="en"
    assert not l('[data-ink],#instruments,[data-compose],#spread').count()
    assert l("#water").get_attribute("data-row")=="78"
    for image in l(".ww-logo").all():
        assert image.evaluate("n=>n.naturalWidth>0&&n.getAttribute('src').startsWith('data:image/svg+xml;base64,')")
    check_navigation(p,w)
    if w<=1024:
        act(p,"#open-menu")
        check_navigation(p,w)
        assert l("#menu a[aria-current]").get_attribute("href")=="#top"
    act(p,"#desktop a[href='#services']")
    expect(l("#menu")).to_be_hidden()
    expect(l("#services")).to_be_in_viewport()
    assert p.evaluate("document.activeElement.id")=="services"
    expect(l("#float")).to_be_visible()
    if w<=1024:
        act(p,"#open-menu")
        assert l("#menu a[aria-current]").get_attribute("href")=="#services"
        act(p,"#shut")
        assert p.evaluate("document.activeElement.id")=="open-menu"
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
        assert l(f'#play-{scene}').is_visible()
        assert l(f'#read-{scene}').get_attribute("aria-selected")=="true"
        assert l("#conversation [role=tab]:visible").count()==3
        act(p,f'#play-{scene} [data-ww-show="1"]')
        assert l('[data-ww-frame="1"]:visible').count()==3
        assert l('[data-ww-frame="0"]:visible').count()==0
        assert "?" in l(".ww-hm__shared:visible").inner_text()
        act(p,f'#play-{scene} [data-ww-show="0"]')
        assert l('[data-ww-frame="0"]:visible').count()==3
        fit(p)
    for scene in ["archive","studio","restaurant"]:
        assert l('.ww-stories__panel:visible').get_attribute('id')=='play-'+scene
        act(p,f'#play-{scene} [data-ww-show="1"]')
        act(p,f'#play-{scene} [data-ww-go]')
    l("#read-archive").focus()
    for key,idx in [('ArrowRight',1),('End',2),('ArrowRight',0),('ArrowLeft',2),('Home',0)]:
        p.keyboard.press(key)
        item=l(".ww-stories__tab").nth(idx)
        expect(item).to_be_focused()
        expect(item).to_have_attribute("aria-selected","true")
        assert l(".ww-stories__panel:visible").count()==1
    jump(p,"work")
    assert l("[data-group],[data-pair],#cycle").count()==0
    assert l(".ww-hm__case:visible").count()==7
    assert l("ul.ww-project-meta").count()==7
    assert l(".ww-project-meta li").count()==21 and not l(".ww-project-meta :is(a,button)").count()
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
    print(b.browser_type.name,'chapter drawer, swipe, focus and resize',flush=True)
    p=page(b,390,844,moving=True)
    l=p.locator
    jump(p,'work')
    for key in 'abcd':
        original=p.evaluate('scrollY')
        act(p,'#open-menu')
        expect(l('#menu')).to_have_attribute('data-phase','open')
        check_navigation(p,390)
        assert l("#menu a[aria-current]").get_attribute("href")=="#work"
        if key=='a':
            p.keyboard.press('Escape')
        elif key=='b':
            p.mouse.click(3,183)
        elif key=='c':
            act(p,"#shut")
        else:
            s=p.context.new_cdp_session(p) if b.browser_type.name=='chromium' else None
            if s:
                def drag(action,x=0,y=0):
                    s.send("Input.dispatchTouchEvent",{"type":"touch"+action,
                           "touchPoints":[] if action=="End" else [dict(x=x,y=y)]})
                x,y=80,286
                drag('Start',x,y)
                for a in range(1,9):
                    drag("Move",x+a*24,y)
                drag("End")
                s.detach()
            else:
                p.mouse.move(125,525)
                p.mouse.down()
                p.mouse.move(322,525,steps=10)
                p.mouse.up()
        expect(l('#menu')).to_be_hidden()
        assert abs(p.evaluate('scrollY')-original)<3
        assert p.evaluate('document.activeElement.id')=='open-menu'
    l('#open-menu').focus()
    p.keyboard.press('Enter')
    expect(l('#menu')).to_have_attribute('data-phase','open')
    p.keyboard.press('Shift+Tab')
    expect(l('#menu-motion')).to_be_focused()
    p.keyboard.press('Tab')
    expect(l('#shut')).to_be_focused()
    act(p,"#menu-motion")
    act(p,'#menu a[href="#approach"]')
    expect(l("#water")).to_have_attribute("data-depth","1.000")
    act(p,"#summon")
    l("#reply").fill('What can we build?')
    act(p,'#open-menu')
    act(p,'#shut')
    assert l('#reply').input_value()=='What can we build?'
    act(p,'#open-menu')
    act(p,'#menu a[href="#top"]')
    assert l('#chat').is_hidden()
    assert p.evaluate('scrollY')<2
    p.close()
    p=page(b,1024,770,touch=False)
    l=p.locator
    act(p,'#open-menu')
    p.set_viewport_size(dict(width=1280,height=780))
    expect(l('#menu')).to_be_hidden()
    check_navigation(p,1280)
    # A very long chapter can exceed a full-size desktop bar.
    wideLink=l('#desktop a[href="#work"] .ww-chapters__label')
    old=wideLink.text_content()
    wideLink.evaluate("n=>n.textContent='Project name '.repeat(18)")
    expect(l("#mast")).to_have_attribute('data-mode','compact')
    wideLink.evaluate("(n,v)=>n.textContent=v",old)
    expect(l("#mast")).to_have_attribute('data-mode','wide')
    l('#desktop a[href="#work"]').focus()
    p.set_viewport_size(dict(width=900,height=810))
    check_navigation(p,900)
    expect(l('#open-menu')).to_be_focused()
    p.close()
    # A vertical gesture must scroll a cramped list instead of dismissing
    # the drawer or scrolling the original page.
    if b.browser_type.name=="chromium":
        p=page(b,812,375,touch=True)
        l=p.locator
        act(p,"#open-menu")
        slot=l(".ww-chapters__slot")
        assert slot.evaluate("n=>n.clientHeight<n.scrollHeight")
        handle=p.context.new_cdp_session(p)
        bounds=slot.bounding_box()
        x,y=bounds["x"]+bounds["width"]*.51,bounds["y"]+bounds["height"]*.81
        for i in range(11):
            action="Start" if i==0 else "End" if i==10 else "Move"
            handle.send("Input.dispatchTouchEvent",{"type":"touch"+action,
                 "touchPoints":[] if i==10 else [dict(x=x+i,y=y-14*i)]})
        p.wait_for_timeout(270)
        assert slot.evaluate('n=>n.scrollTop')>36
        assert l('#menu').is_visible() and p.evaluate('scrollY')<1
        handle.detach()
        p.close()
    p=page(b,1366,1024,touch=True)
    if p.evaluate("matchMedia('(pointer:coarse)').matches"):
        check_navigation(p,1366,"compact")
    p.close()


def widths(b):
    for w,h in [(320,568),(360,740),(430,932),(768,1024),(844,390),(1024,768),(1025,768),(1280,720),(1440,900),(1920,1080)]:
        p=page(b,w,h)
        fit(p)
        assert p.locator("#motion").bounding_box()["x"]<w*.1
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
        check_navigation(p,w)
        if w<=1024:
            act(p,"#open-menu")
            check_navigation(p,w)
            act(p,'#menu a[href="#contact"]')
            expect(p.locator("#contact")).to_be_in_viewport()
        jump(p,"conversation")
        act(p,'#read-studio')
        act(p,'#play-studio [data-ww-show="1"]')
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
    print(b.browser_type.name,w,"trial colours, comparison, routes, copy and reset",flush=True)
    p=page(b,w=w,h=844,q=True)
    l=p.locator
    def move(id):
        act(p,'#advance')
        expect(l('#q-'+id)).to_be_visible()
        assert p.evaluate('scrollY')<2
    assert pct(p)==0 and l('#count').inner_text()=='0 / 10'
    assert not l('input:checked').count() and not l('form').count()
    fit(p)
    for i in (0,1,2,4,3):
        act(p,f'[data-try=p{i}]')
        assert l('#after-ink .ww-pigment').get_attribute('data-ink')==f'p{i}'
        assert l('#slidebar').is_hidden()==(i==0)
    act(p,'#half')
    assert l('#amount').input_value()=='50'
    l('#amount').press('ArrowRight')
    assert l('#amount').input_value()=='51'
    assert l('#divide circle').get_attribute('cx')=='51%'
    box=l('#press').bounding_box()
    x,y=box['x'],box['y']+box['height']*.5
    p.mouse.move(x+box['width']*.25,y)
    p.mouse.down()
    p.mouse.move(x+box['width']*.73,y,steps=10)
    p.mouse.up()
    assert abs(int(l('#amount').input_value())-73)<2
    act(p,'#subjects [data-subject="sea"]')
    act(p,'#big')
    expect(l('#large')).to_be_visible()
    act(p,'[data-scale="3"]')
    assert l('#viewport').evaluate('e=>e.scrollWidth>e.clientWidth*2.5')
    if w>700:
        # The comparison split stays put while a mouse pans the enlarged plate.
        rc=l('#viewport').bounding_box()
        xy=(rc['x']+rc['width']/2,rc['y']+rc['height']/2)
        left=l('#viewport').evaluate("n=>n.scrollLeft")
        p.mouse.move(*xy)
        p.mouse.down()
        p.mouse.move(xy[0]-70,xy[1]-10,steps=5)
        p.mouse.up()
        assert l('#viewport').evaluate("n=>n.scrollLeft")>left+55
        assert abs(int(l('#amount').input_value())-73)<2
    act(p,'[data-scale="1"]')
    p.keyboard.press('Escape')
    expect(l('#large')).to_be_hidden()
    expect(l('#q-base #big')).to_be_focused()
    for subject,count in [('fauna',5),('scene',0),('work',7)]:
        act(p,f'#subjects [data-subject="{subject}"]')
        assert l('#objects button').count()==count
        for button in l('#objects button').all():
            button.click()
            expect(button).to_have_attribute('aria-pressed','true')
            if subject=='work':
                before=l('#outcome').inner_text()
                l('#actions button').last.click()
                assert l('#outcome').inner_text()!=before
        if subject=='scene':
            for i in [1,2,0]:
                l('#actions button').nth(i).click()
                assert l('#after-ink .ww-pigment').get_attribute('data-view')==str(i)
        fit(p)
    assert pct(p)==0 and not l('input:checked').count()
    act(p,'#apply')
    assert l('[name=base][value=p3]').is_checked() and pct(p)>10
    move('places')
    select(p,'places','sea')
    select(p,'places','fauna')
    select(p,'places','all')
    assert l('[name=places]:checked').count()==1
    chosen=[('sea','p2'),('fauna','p3'),('scene','p2'),('work','p3')]
    for id,key in chosen:
        move(id)
        act(p,'[data-try='+key+']')
        act(p,'#apply')
        assert l(f'[name={id}][value={key}]').is_checked()
        if id=='sea':
            act(p,'#memo-panel-sea summary')
            l('#memo-sea').fill('Test <private> & ink')
        fit(p)
    move('meaning')
    assert l('#apply').is_hidden()
    select(p,'meaning','focus')
    move('whole')
    for id,key in chosen:
        expect(l(f'#q-whole [data-check={id}] .ww-pigment').first).to_have_attribute("data-ink",key)
    select(p,'whole','adopt')
    move('shared')
    select(p,'shared','ok')
    move('next')
    select(p,'next','plate')
    assert pct(p)==100
    act(p,'#advance')
    expect(l('#result')).to_be_visible()
    r=l('#reply').input_value()
    assert '已答 10 題，共 10 題' in r and 'Test <private> & ink' in r and 'P2　銅橘' in r
    assert not l('private').count()
    act(p,'#quick-copy')
    expect(l('#copied')).to_contain_text("已全選")
    assert l('#reply').evaluate("t=>t.selectionEnd-t.selectionStart===t.value.length")
    p.evaluate(CLIP)
    act(p,'#copy')
    assert p.evaluate('window.got')==r
    fit(p)
    act(p,'[data-jump=base]')
    select(p,'base','none')
    assert pct(p)==100
    act(p,'#results')
    r=l('#reply').input_value()
    assert '已答 3 題，共 3 題' in r and 'private' not in r and '銅橘' not in r
    assert l('[data-jump]').count()==3
    act(p,'[data-jump=base]')
    select(p,'base','p3')
    act(p,'#results')
    assert 'private' not in l('#reply').input_value()
    act(p,'[data-jump=sea]')
    act(p,'#q-sea [data-use]')
    act(p,'#results')
    assert 'Test <private> & ink' in l('#reply').input_value()
    act(p,'#result details summary')
    act(p,'#reset')
    assert pct(p)==0 and not l('input:checked').count() and not l('#memo-sea').input_value()
    assert l('#after-ink .ww-pigment').get_attribute('data-ink')=='p3'
    select(p,'base','p1')
    move('places')
    select(p,'places','same')
    move('whole')
    assert l('#q-whole [data-check] .ww-pigment:not([data-ink=p1])').count()==0
    assert l('#count').inner_text()=='2 / 5'
    p.reload()
    expect(l("body")).to_have_attribute("data-ready","true")
    assert pct(p)==0 and not l('input:checked').count()
    act(p,'#results')
    assert l('#quick-copy').is_disabled()
    act(p,'#unanswered')
    assert l('#q-base').is_visible()
    act(p,'#q-base [data-compose]')
    expect(l('#spread')).to_be_visible()
    assert l('#spread .ww-pigment').count()==10
    assert l('#spread').evaluate("n=>n.scrollWidth<=n.clientWidth+1")
    l('#spread').evaluate('n=>n.scrollTop=n.scrollHeight/2')
    before=l('#spread').evaluate('n=>n.scrollTop')
    for key,mode in [('p0','p0'),('mine','p3'),('mix',None)]:
        act(p,f'[data-sheet="{key}"]')
        assert abs(before-l('#spread').evaluate('n=>n.scrollTop'))<2
        if mode:
            assert not l(f'#spread .ww-pigment:not([data-ink={mode}])').count()
    assert pct(p)==0 and not l("input:checked").count()
    act(p,'#use-palette')
    expect(l('#spread')).to_be_hidden()
    assert l('[name=base][value=mix]').is_checked()
    act(p,'#subjects [data-subject=work]')
    assert l('#after-ink .ww-pigment').get_attribute('data-ink')=='p1'
    move('places')
    select(p,'places','same')
    move('whole')
    assert l('#count').inner_text()=='2 / 5'
    act(p,'#q-whole [data-compose]')
    for area,key in [('scene','p2'),('sea','p2'),('fauna','p3'),('work','p1')]:
        assert not l(f'#spread [data-plate={area}]:not([data-ink={key}])').count()
    act(p,'#fold')
    assert l('[name=base][value=mix]').is_checked()
    p.reload()
    expect(l("body")).to_have_attribute("data-ready","true")
    select(p,'base','none')
    move('shared')
    select(p,'shared','later')
    move('next')
    select(p,'next','actions')
    act(p,'#advance')
    assert '已答 3 題，共 3 題' in l('#reply').input_value()
    assert pct(p)==100
    p.close()


def guide(b,w):
    print(b.browser_type.name,w,'manual, live component states, snippets',flush=True)
    p=page(b,w=w,doc=GUIDE)
    l=p.locator
    fit(p)
    expect(l('.ww-chapters')).to_have_attribute('data-mode','wide' if w>1024 else 'compact')
    if w>1024:
        act(p,'[data-set-width=narrow]')
        expect(l('.ww-chapters')).to_have_attribute('data-mode','compact')
    for i in [3,4,6]:
        act(p,'.ww-chapters__trigger')
        act(p,f'.ww-chapters a[href="#route-en-{i}"]')
        expect(l('#route-en-'+str(i))).to_be_focused()
        assert l('[data-diagram]:visible').count()==1
        assert l('[data-diagram]:visible').get_attribute('data-diagram')==str(i)
    act(p,'.ww-chapters__brand')
    assert l('[data-diagram]:visible').get_attribute('data-diagram')=='0'
    if w>1024:
        act(p,'[data-set-width=full]')
        expect(l('.ww-chapters')).to_have_attribute('data-mode','wide')
        act(p,'a[href="#route-en-1"]')
        assert l('[data-diagram]:visible').get_attribute('data-diagram')=='1'
    act(p,'#sample-en-tab1')
    act(p,'#sample-en-story1 [data-ww-show="1"]')
    assert l('#sample-en-story1 [data-ww-show="0"]').is_visible()
    assert l('.ww-project-meta').count()==3
    assert l('details').count()==4
    for n,d in enumerate(l('details').all()):
        d.locator('summary').click()
        button=d.locator('button[data-take]')
        code=d.locator("code").text_content()
        key=button.get_attribute("data-take")
        if key!="setup":
            origin=(KIT/"components"/key/(key+".html")).read_text(encoding="utf8")
            assert code.strip()==origin.split("<!-- sample-en -->")[1].split("<!-- end-sample -->")[0].strip()
        if n==1:
            p.evaluate(CLIP)
        button.click()
        if not n:
            assert p.evaluate('getSelection().toString().trim()')==code.strip()
        else:
            assert p.evaluate('window.got')==code
        d.locator('summary').click()
    fit(p)
    p.close()


def kit(b):
    print(b.browser_type.name,"independent bilingual components",flush=True)
    if (KIT/"index.html").is_file() and KIT!=HERE.parents[2]:
        linked=page(b,390,844,doc=KIT/"index.html")
        expect(linked.locator("body")).to_have_attribute("data-ready","true")
        assert linked.evaluate("Array.from(document.images).every(i=>i.naturalWidth)")
        assert linked.locator('a[href^="components/"]').count()==3
        act(linked,'.ww-chapters__trigger')
        act(linked,'a[href="#route-en-3"]')
        act(linked,'#sample-en-tab2')
        assert linked.locator("#sample-en-story2").is_visible()
        fit(linked)
        linked.close()
    for k in ['chapter-nav','story-switch','project-meta']:
        path=KIT/"components"/k/(k+".html")
        for js in [True,False]:
            p=page(b,390,844,js=js,doc=path)
            l=p.locator
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),k
            assert p.evaluate("[...document.images].every(x=>x.complete&&x.naturalWidth)")
            assert p.evaluate("[...document.styleSheets].length>=2")
            if k=='chapter-nav':
                if js:
                    for i,name in enumerate(['en','zh']):
                        l(".ww-chapters__trigger").nth(i).click()
                        assert l("dialog[open]").count()==1
                        act(p,f'nav a[href="#route-{name}-4"]')
                        expect(l(f"#route-{name}-4")).to_be_focused()
                        assert l(f'a[href="#route-{name}-4"]').get_attribute("aria-current")=="location"
                else:
                    assert l('nav a:visible').count()==12
            if k=='story-switch':
                if js:
                    act(p,'#sample-en-tab1')
                    act(p,'#sample-en-story1 [data-ww-show="1"]')
                    assert l("#sample-en-story1 [data-ww-show='0']").is_visible()
                    assert l("#sample-zh-story0").is_visible()
                    assert l("[role=tabpanel]:visible").count()==2
                else:
                    assert l('.ww-stories__panel:visible').count()==6
                    assert not l('button:visible').count()
            if k=='project-meta':
                assert l('.ww-project-meta li:visible').count()==6 and not l('a,button').count()
            p.close()


def static(b):
    p=page(b,390,js=False)
    assert p.locator("[data-view]").count()==7
    assert p.locator("#scope-2").is_visible()
    assert p.locator("#contact a[href^='mailto']").is_visible()
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
    assert p.locator(".ww-stories__panel:visible").count()==3
    assert p.locator("#desktop a:visible").count()==6
    p.close()
    p=page(b,390,js=False,q=True)
    assert "靜態閱讀版" in p.locator("body").inner_text()
    assert p.locator("noscript h2").count()>=10
    p.close()


if __name__=="__main__":
    args=argparse.ArgumentParser()
    args.add_argument("--site",type=Path,default=SITE)
    args.add_argument("--review",type=Path,default=INTERVIEW)
    args.add_argument("--guide",type=Path,default=GUIDE)
    args.add_argument("--kit",type=Path,default=KIT)
    args.add_argument("--engine",default="both",choices=["both","webkit","chromium"])
    args.add_argument("--only",choices=["talk","explore","menus","keyboard","motion","widths","review","static","guide","kit"])
    args.add_argument("--quick",action="store_true")
    opts=args.parse_args()
    SITE=opts.site.resolve()
    INTERVIEW=opts.review.resolve()
    GUIDE=opts.guide.resolve()
    KIT=opts.kit.resolve()
    with sync_playwright() as pw:
        for engine in ["chromium","webkit"]:
            if opts.engine not in ("both",engine):
                continue
            b=pw.chromium.launch(channel="chrome") if engine=="chromium" else pw.webkit.launch()
            for case in [talk,explore,menus,keyboard,motion,widths,questionnaire,guide,kit,static]:
                if opts.only and opts.only!=("review" if case==questionnaire else case.__name__):
                    continue
                if opts.quick and case in (menus,keyboard,motion,widths):
                    continue
                if case in (talk,explore):
                    case(b,390,844)
                    if not opts.quick:
                        case(b,1280,800)
                elif case in (questionnaire,guide):
                    case(b,390)
                    if not opts.quick:
                        case(b,1280)
                else:
                    case(b)
                assert not errors,errors
            b.close()
    print("Requested offline tests passed.")
