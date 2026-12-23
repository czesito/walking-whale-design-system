"""Real offline pages with no browser storage, no server and no services."""
import argparse
import importlib.util
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

HERE=Path(__file__).resolve().parent
sys.dont_write_bytecode=True
spec=importlib.util.spec_from_file_location("controls09",HERE.parent/"actions-09"/"test.py")
previous=importlib.util.module_from_spec(spec)
spec.loader.exec_module(previous)
h=previous.h
h.SITE=HERE.parent/"ww-cis-home-11.html"
h.INTERVIEW=HERE.parent/"ww-cis-review-11.html"
h.GUIDE=HERE.parent/"ww-cis-fieldbook-11.html"
page,act,select,pct=h.page,h.act,h.select,h.pct
ORDER="scope cover summary join toc meter quote notes share list filters inspect select batch whole revise nextStep".split()
PICKS="c1 k1 j1 t1 h1 v1 e1 f1 b1 z1 o1 m1 a2".split()
OTHER="c2 k2 j2 t2 h2 v3 e2 f2 b2 z2 o2 m2 a1".split()


def fit(p):
    p.wait_for_timeout(70)
    w=p.viewport_size["width"]
    overflow=p.evaluate("document.documentElement.scrollWidth")
    if overflow>w+1:
        print(p.evaluate("""()=>[document.querySelector('#versions button[aria-pressed=true]')?.textContent,
            ...Array.from(document.querySelectorAll("body *")).filter(n=>{
                const r=n.getBoundingClientRect();return r.width>1&&r.right>innerWidth+2;
            }).slice(0,7).map(n=>[n.outerHTML.slice(0,81),n.getBoundingClientRect().right])]"""),flush=True)
    assert overflow<=w+1,(w,overflow)
    result=p.evaluate("""()=>{
      const area=document.querySelector("#desk-layer[open]")||document.querySelector("#combined[open]")||document;
      const errors=[];
      for(const n of area.querySelectorAll('button:enabled,a,summary,input,select,textarea')){
        if(n.closest('[inert]')||n.matches(".ww-skip-link,.ww-reference"))continue;
        const el=n.matches("input[type=radio],input[type=checkbox]")?n.closest("label"):n;
        if(!el){errors.push([n.id,"label"]);continue;}
        const r=el.getBoundingClientRect(),s=getComputedStyle(el);
        if(!r.width||s.visibility==="hidden")continue;
        const table=el.closest('[data-list=b3] .ww-register__frame');
        if((!table&&(r.x<-.95||r.right>innerWidth+1))||r.width<43.8||r.height<43.8)
          errors.push([n.id||n.outerHTML.slice(0,46),n.textContent.slice(0,24),r.x,r.width,r.height]);
      }
      if(area.clientWidth&&area.scrollWidth>area.clientWidth+1)errors.push(["overflow",area.scrollWidth,area.clientWidth]);
      return errors;
    }""")
    assert not result,(w,result[:6])


def arrows(p):
    items=p.locator("button.ww-dispatch")
    assert items.count()==2
    assert items.evaluate_all("""nodes=>nodes.every(b=>b.getAttribute("aria-label")==="Send message"&&
      !b.textContent.trim()&&b.querySelectorAll("svg").length===1&&
      getComputedStyle(b.querySelector(".ww-action__lead"),"::before").display==="none"&&
      getComputedStyle(b.querySelector("svg")).transform==="none")&&
      nodes[0].querySelector("svg").outerHTML===nodes[1].querySelector("svg").outerHTML""")


def home(b,w,ht):
    h.talk(b,w,ht)
    h.explore(b,w,ht)
    p=page(b,w,ht)
    l=p.locator
    arrows(p)
    assert l("#meeting[data-style=s1] [role=tab]").count()==3
    assert l("#meeting svg.ww-copper").count()==3
    assert l("#work svg.ww-copper").count()==7 and l("#people .ww-copper").count()==0
    assert l("[data-ww-cycle]").is_hidden()
    assert l(".ww-hm__next.ww-action").count()==13
    assert l("#column [data-ww-plane]").count()==3
    act(p,"#column [data-ww-stack]")
    assert l("#column [data-ww-gap]").input_value()=="0"
    act(p,'[data-station-key="2"]')
    assert l("#column [data-ww-gap]").input_value()=="100"
    expect(l("#column [data-ww-note]")).to_contain_text("At depth")
    act(p,'[data-layer="1"]')
    expect(l("#column [data-ww-note]")).to_contain_text("Inside the team")
    expect(l("#meeting")).to_have_attribute("data-style","s1")
    assert l(".ww-action__lead>span,.ww-action__join").count()==0
    p.close()


def motion(b):
    print(b.browser_type.name,"9 s timed story, explicit pause, idle, start and stop",flush=True)
    p=page(b,1180,833,moving=True)
    l=p.locator
    playing=l("#meeting")
    expect(playing).to_have_attribute("data-ww-playback","waiting")
    p.evaluate("document.getElementById('meeting').scrollIntoView({behavior:'instant',block:'center'})")
    expect(playing).to_have_attribute("data-ww-playback","playing")
    before=p.evaluate("scrollY")
    expect(l("#read-studio")).to_have_attribute("aria-selected","true",timeout=12600)
    assert abs(p.evaluate("scrollY")-before)<3
    assert not p.evaluate("!!document.activeElement.closest('#meeting')")
    act(p,"#read-studio")
    expect(playing).to_have_attribute("data-ww-playback","stopped")
    p.evaluate("window.scrollTo({top:0,behavior:'instant'})")
    p.wait_for_timeout(320)
    p.evaluate("document.getElementById('meeting').scrollIntoView({behavior:'instant',block:'center'})")
    p.wait_for_timeout(9370)
    expect(l("#read-studio")).to_have_attribute("aria-selected","true")
    act(p,"[data-ww-cycle]")
    expect(playing).to_have_attribute("data-ww-playback","playing")
    l("#read-studio").focus()
    expect(playing).to_have_attribute("data-ww-playback","stopped")
    l("#read-studio").press("ArrowDown")
    expect(l("#read-restaurant")).to_be_focused()
    act(p,"[data-ww-cycle]")
    p.emulate_media(reduced_motion="reduce")
    expect(l("[data-ww-cycle]")).to_be_hidden()
    p.close()
    p=page(b,390,844,moving=True)
    l=p.locator
    act(p,"#scope-0 a")
    expect(l("#meeting")).to_have_attribute("data-ww-playback","stopped")
    expect(l("#read-restaurant")).to_have_attribute("aria-selected","true")
    p.close()


def article(p):
    l=p.locator
    assert l("#case").is_visible() and l("#essay").is_hidden()
    assert l("#case .ww-text>section").count()==4
    fit(p)
    act(p,'#show-chapters')
    assert l("#book-menu a").count()==4
    act(p,'#book-menu [data-jump-to="1"]')
    expect(l("#case-part-1-title")).to_be_focused()
    expect(l("#case-part-1-title")).to_be_in_viewport()
    act(p,"[data-cite=case]")
    expect(l("#case-note")).to_be_visible()
    act(p,'#case [data-approach=j1] a')
    expect(l("#arrival-name")).to_contain_text("17:00")
    assert l("#open-count").inner_text()=="1" and l("#capacity").inner_text()=="24"
    assert l("#map [data-dot=held]").count()==2
    act(p,"#set-hold")
    assert l("#open-count").inner_text()=="0" and l("#held").inner_text()=="3"
    assert l("#undo-hold").is_visible()
    act(p,"#undo-hold")
    assert l("#open-count").inner_text()=="1" and l("#held").inner_text()=="2"
    act(p,"#return-case")
    expect(l("#case [data-approach=j1] a")).to_be_focused()
    expect(l("#case [data-approach=j1] a")).to_be_in_viewport()
    assert l("#case-note").is_visible()
    act(p,"#case [data-prepare]")
    expect(l("#case [data-manual]")).to_be_visible()
    assert l("#case [data-manual] textarea").evaluate("n=>n.selectionEnd-n.selectionStart===n.value.length")
    p.evaluate(h.CLIP)
    act(p,"#case [data-prepare]")
    assert "Otter Swim Club" in p.evaluate("window.got")
    act(p,"#case .ww-library__item")
    assert l("#essay").is_visible()
    act(p,'#show-chapters')
    act(p,'#book-menu [data-jump-to="2"]')
    expect(l("#essay-part-2-title")).to_be_focused()
    expect(l("#essay-part-2-title")).to_be_in_viewport()
    p.wait_for_timeout(160)
    value=int(l("#percent").inner_text()[:-1])
    assert 20<value<90,value
    assert l(".ww-chapter-strip__progress [data-passed]").count()==round(value*.2)
    position=p.evaluate("scrollY")
    act(p,'.ww-book__nav [data-go=case]')
    act(p,'.ww-book__nav [data-go=essay]')
    assert abs(p.evaluate("scrollY")-position)<4
    act(p,'.ww-book__nav [data-go=desk]')
    expect(l("#desk")).to_be_visible()
    fit(p)


def desk(p):
    l=p.locator
    rows=l("[data-id]:visible")
    assert rows.count()==18
    act(p,"#count-guide summary")
    act(p,"#count-guide [data-ww-stack]")
    assert l("#count-guide input").input_value()=="0"
    act(p,"#count-guide [data-ww-pick]:nth-child(2)")
    expect(l("#count-guide [data-ww-note]")).to_contain_text("Twenty-one")
    assert l("#count-guide input").input_value()=="100"
    act(p,"#count-guide summary")
    l("#lookup").fill("unknown <example>")
    expect(l("#empty-list")).to_be_visible()
    act(p,"#restore-list")
    l("#lookup").fill("FRONT Crawl")
    assert rows.count()==3
    l("#lookup").press("Enter")
    expect(l("[data-id=B08] [data-row-open]")).to_be_focused()
    act(p,"[data-heading=left] button")
    assert rows.first.get_attribute("data-id")=="A15"
    act(p,"#flip")
    assert rows.first.get_attribute("data-id")=="B08"
    act(p,'[data-id=B08] [data-row-open]')
    act(p,"#add")
    assert l("#hold-qty").input_value()=="2"
    for value in ["","0","3.2","4","-1","a","1e0"]:
        l("#hold-qty").fill(value)
        act(p,"#set-hold")
        expect(l("#hold-qty")).to_have_attribute("aria-invalid","true")
        assert l("#open-count").inner_text()=="3"
    l("#hold-qty").fill("2")
    l("#hold-qty").press("Enter")
    assert l("#open-count").inner_text()=="1"
    act(p,"#undo-hold")
    assert l("#open-count").inner_text()=="3"
    act(p,"#close-class")
    act(p,"#clear-search")
    if l("#filter-open").is_visible():
        act(p,"#filter-open")
    l("#course").select_option(label="Front crawl")
    l('input[name=pool-name][value=North]').check()
    assert rows.count()==2
    act(p,'[data-only=last]')
    assert rows.count()==1
    act(p,'[data-id=A13] [data-row-open]')
    act(p,"#set-hold")
    assert l("#outside-filter").is_visible() and rows.count()==1
    act(p,"#close-class")
    expect(l("#empty-list")).to_be_visible()
    act(p,"#restore-list")
    act(p,'[data-id=A13] [data-row-open]')
    act(p,"#undo-hold")
    act(p,"#close-class")
    act(p,"[data-only=last]")
    assert rows.count()==3
    act(p,"#select-found")
    expect(l("#chosen-count")).to_contain_text("3 selected")
    l("#lookup").fill("17:00")
    expect(l("#chosen-count")).to_contain_text("1 selected")
    expect(l("#receipt")).to_contain_text("2 selections cleared")
    act(p,"#examine")
    assert l("#check-list li").count()==1
    assert l("[data-stamp]:visible").count()==0
    act(p,"#mark-rows")
    assert l("[data-stamp]:visible").count()==1
    act(p,"#clear-search")
    act(p,"[data-only=checked]")
    assert rows.count()==1
    act(p,"#undo-check")
    assert rows.count()==0
    act(p,"#reset-desk")
    act(p,"#keep-day")
    assert rows.count()==0
    act(p,"#reset-desk")
    act(p,"#clear-day")
    assert rows.count()==18 and l("#remaining").inner_text()=="35"
    fit(p)


def book(b,w,ht):
    print(b.browser_type.name,w,"reading position, holds, filters, batch review and undo",flush=True)
    p=page(b,w,ht,doc=h.GUIDE)
    article(p)
    desk(p)
    p.close()


def samples(b):
    """Test the opt-in components outside of the proposal shell."""
    p=b.new_page(viewport=dict(width=390,height=820),has_touch=True,reduced_motion="reduce")
    if b.browser_type.name!="webkit":
        p.context.set_offline(True)
    p.route("http**://**",lambda r:r.abort())
    p.on("pageerror",lambda err:h.errors.append(str(err)))
    p.set_default_timeout(4500)
    def show(name):
        root=HERE.parents[2]/"components"/name
        p.goto((root/(name+".html")).resolve().as_uri())
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),name
    show("form")
    p.locator("[name=ink-demo]").last.check()
    p.locator("[name=shift-location]").last.check()
    p.locator("#choice-type").select_option(label="Family swim")
    amount=p.locator("#example-count")
    minus,plus=p.locator("[data-ww-step-by]").all()
    plus.tap()
    expect(amount).to_have_value("3")
    plus.press("Enter")
    expect(plus).to_be_disabled()
    expect(amount).to_have_value("4")
    amount.fill("1")
    expect(minus).to_be_disabled()
    amount.fill("2")
    amount.evaluate("el=>el.dataset.wwMax='2'")
    expect(plus).to_be_disabled()
    minus.tap()
    expect(amount).to_have_value("1")
    expect(plus).to_be_enabled()
    show("figure")
    p.locator("[data-ww-stack]").tap()
    expect(p.locator("[data-ww-gap]")).to_have_value("0")
    p.locator("[data-ww-pick]").last.tap()
    expect(p.locator("[data-ww-gap]")).to_have_value("100")
    expect(p.locator("[data-ww-note]")).to_contain_text("Three swimmers")
    p.locator("[data-ww-gap]").press("ArrowLeft")
    expect(p.locator("[data-ww-gap]")).to_have_value("99")
    show("article-list")
    items=p.locator(".ww-library__item")
    assert items.count()==2 and items.first.locator(".ww-library__thumb svg").count()==1
    assert items.last.locator(".ww-library__thumb").count()==0
    for row in items.all():
        assert p.locator(row.get_attribute("href")).count()==1
    show("story-switch")
    tabbar=p.locator("[data-ww-index] .ww-stories__tabs")
    expect(tabbar).to_have_attribute("aria-orientation","horizontal")
    p.locator("#shift-tab-0").press("ArrowRight")
    expect(p.locator("#shift-part-1")).to_be_visible()
    p.set_viewport_size(dict(width=1280,height=820))
    expect(tabbar).to_have_attribute("aria-orientation","vertical")
    p.locator("#shift-tab-1").press("ArrowDown")
    expect(p.locator("#shift-part-2")).to_be_visible()
    p.locator(".ww-fold summary").first.tap()
    expect(p.locator(".ww-fold details[open]")).to_have_count(1)
    p.context.close()
    print(b.browser_type.name,"standalone plates, fields, search entries and story switches",flush=True)


def touch(b):
    if b.browser_type.name!="chromium":return
    p=page(b,390,844,doc=h.GUIDE)
    act(p,'.ww-book__nav [data-go=desk]')
    act(p,"#count-guide summary")
    c=p.context.new_cdp_session(p)
    def sweep(dx,dy):
        p.evaluate("document.querySelector('.ww-sheets').scrollIntoView({behavior:'instant',block:'center'})")
        p.wait_for_timeout(130)
        rect=p.locator(".ww-sheets__art").bounding_box()
        x,y=rect["x"]+rect["width"]*.74,rect["y"]+rect["height"]*.55
        def send(kind,ratio):
            point=dict(x=x+dx*ratio,y=y+dy*ratio,id=1)
            c.send("Input.dispatchTouchEvent",dict(type=kind,touchPoints=[] if kind=="touchEnd" else [point]))
        start=p.evaluate("window.scrollY")
        send("touchStart",0)
        for i in range(1,11):
            send("touchMove",i/10)
            p.wait_for_timeout(16)
        send("touchEnd",1)
        p.wait_for_timeout(350)
        return p.evaluate("window.scrollY")-start,int(p.locator("[data-ww-gap]").input_value())
    vertical,value=sweep(0,-100)
    assert vertical>45 and value==100,(vertical,value)
    vertical,value=sweep(-155,10)
    assert abs(vertical)<2 and value<25,(vertical,value)
    p.close()


def static(b):
    print(b.browser_type.name,"without JavaScript",flush=True)
    p=page(b,390,js=False,doc=h.GUIDE)
    assert p.locator("#case p:visible").count()>15
    assert p.locator("#essay p:visible").count()>20
    assert p.locator("#sheet-entries [data-id]:visible").count()==18
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    p.close()
    p=page(b,390,js=False,q=True)
    assert p.locator("noscript h2").count()==17 and '靜態閱讀版' in p.locator('body').inner_text()
    p.close()
    p=page(b,390,js=False)
    assert p.locator(".ww-stories__panel:visible").count()==3
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    p.close()


def next_page(p,key):
    act(p,"#advance")
    expect(p.locator("#q-"+key)).to_be_visible()
    assert p.evaluate("scrollY")<2


def review(b,w,ht):
    print(b.browser_type.name,w,"all 34 alternatives, live previews, copy and reset",flush=True)
    p=page(b,w,ht,q=True)
    l=p.locator
    assert pct(p)==0 and l("#count").inner_text()=="0 / 17"
    assert not l("[data-option] input:checked").count()
    assert p.evaluate("document.documentElement.lang")=="zh-Hant"
    fit(p)
    act(p,"#q-scope [data-full]:visible")
    expect(l("#combined")).to_be_visible()
    assert l("#combined #fieldbook").count()==1
    fit(p)
    act(p,"#case [data-approach=j1] a")
    expect(l("#combined")).to_be_visible()
    expect(l("#arrival-name")).to_contain_text("17:00")
    act(p,"#set-hold")
    assert l("#open-count").inner_text()=="0"
    act(p,"#undo-hold")
    act(p,"#return-case")
    expect(l("#case [data-approach=j1] a")).to_be_focused()
    expect(l("#case [data-approach=j1] a")).to_be_in_viewport()
    act(p,".ww-book__nav [data-go=essay]")
    expect(l("#combined")).to_be_visible()
    expect(l("#essay")).to_be_visible()
    act(p,"#show-chapters")
    act(p,'#book-menu [data-jump-to="2"]')
    expect(l("#essay-part-2-title")).to_be_in_viewport()
    assert l("#essay-part-2-title").bounding_box()["y"]>=l("#show-chapters").bounding_box()["y"]+35
    act(p,".ww-book__nav [data-go=desk]")
    l("#lookup").fill("PRIVATE SEARCH")
    expect(l("#empty-list")).to_be_visible()
    act(p,"#fresh")
    assert l("#lookup").input_value()==""
    act(p,"#close-room")
    expect(l("#q-scope #specimen")).to_have_count(1)
    assert pct(p)==0
    select(p,"scope","all")
    last=pct(p)
    assert 25<last<30
    count=0
    for name,choice in zip(ORDER[1:14],OTHER):
        next_page(p,name)
        fit(p)
        for bttn in l("#versions [data-try]").all():
            value=bttn.get_attribute("data-try")
            act(p,f"[data-try={value}]")
            expect(bttn).to_have_attribute("aria-pressed","true")
            assert pct(p)==last and not l(f"input[name={name}]:checked").count()
            count+=1
            if value=="j1":
                act(p,'[data-approach=j1] a')
                expect(l("#combined")).to_be_visible()
                expect(l("#class-card")).to_be_visible()
                act(p,"#return-case")
                expect(l("#case")).to_be_visible()
                act(p,"#close-room")
                expect(l("#q-join #specimen")).to_have_count(1)
            if value=="t1":
                act(p,"#show-chapters")
                act(p,'#book-menu [data-jump-to="2"]')
                expect(l("#combined")).to_be_visible()
                expect(l("#essay-part-2-title")).to_be_in_viewport()
                act(p,"#close-room")
                expect(l("#q-toc #specimen")).to_have_count(1)
            if value=="t2":
                assert l("#essay .ww-pages__index a:visible").count()==5
            if value=="h1":
                act(p,"#middle")
                p.wait_for_timeout(100)
                value_=int(l("#percent").inner_text()[:-1])
                assert 20<value_<90,value_
            if value=="e1":
                act(p,"[data-cite=essay]")
                assert l("#essay-note").is_visible()
            if value=="e2":
                act(p,"#essay [data-endref]")
                expect(l("#combined")).to_be_visible()
                expect(l("#essay-endnote")).to_be_in_viewport()
                act(p,"#essay [data-backref]")
                expect(l("#essay [data-endref]")).to_be_focused()
                act(p,"#close-room")
                expect(l("#q-notes #specimen")).to_have_count(1)
            if value=="f1":
                act(p,"#essay [data-prepare]")
                expect(l("#essay [data-manual]")).to_be_visible()
            if value=="f3":
                assert l("#essay [data-prepare]").is_hidden()
            if value=="b3":
                n=l(".ww-register__frame")
                n.evaluate("el=>el.scrollLeft=130")
                if w<500:
                    assert n.evaluate("el=>el.scrollLeft")>0
                n.evaluate("el=>el.scrollLeft=0")
            if value=="z2":
                assert not l("#filter-choices").is_visible()
                act(p,"#filter-open")
                act(p,"[data-only=last]")
                assert l("[data-id]:visible").count()==3
            if value=="o2":
                act(p,"#open-sample")
                expect(l("#desk-layer")).to_be_visible()
                fit(p)
                act(p,"#set-hold")
                expect(l("#open-count")).to_have_text("0")
                act(p,"#undo-hold")
                p.keyboard.press("Escape")
                expect(l("#desk-layer")).to_be_hidden()
            if value=="m2":
                assert l("#select-found").is_hidden()
                act(p,"#select-list")
                assert l("#select-found").is_visible()
            if value=="m0":
                assert not l("#select-found").is_visible() and l("#select-list").is_hidden()
            if value=="a2":
                act(p,"#examine")
                assert l("#check-list li").count()==2
                act(p,"#mark-rows")
                expect(l("#receipt")).to_contain_text("Checked 2")
                act(p,"#undo-check")
            fit(p)
        act(p,f"[data-try={choice}]")
        act(p,"#take")
        assert l(f"input[name={name}]:checked").input_value()==choice
        assert pct(p)>last
        last=pct(p)
    assert count==34,count
    next_page(p,"whole")
    assert l('#selection [data-origin=chosen]').count()==13
    act(p,"#larger")
    expect(l("#fieldbook")).to_have_attribute("data-cover","c2")
    expect(l("#desk")).to_have_attribute("data-list","b2")
    expect(l("#desk")).to_have_attribute("data-select","m2")
    act(p,".ww-book__nav [data-go=desk]")
    l("#lookup").fill("17:00")
    act(p,"[data-id=A13] [data-row-open]")
    expect(l("#desk-layer")).to_be_visible()
    p.keyboard.press("Escape")
    expect(l("#desk-layer")).to_be_hidden()
    expect(l("#combined")).to_be_visible()
    l("#lookup").fill("PRIVATEVALUE")
    act(p,"#close-room")
    expect(l("#q-whole #specimen")).to_have_count(1)
    select(p,"whole","tune")
    act(p,"#memo-panel-whole summary")
    l("#memo-whole").fill("想改 <testtag> & 案例")
    next_page(p,"revise")
    select(p,"revise","home")
    select(p,"revise","many")
    next_page(p,"nextStep")
    select(p,"nextStep","index")
    assert pct(p)==100
    act(p,"#advance")
    assert l("#result").is_visible() and l("[data-jump]").count()==17
    value=l("#reply").input_value()
    assert "已答 17 題，共 17 題" in value and "想改 <testtag> & 案例" in value
    assert "PRIVATE" not in value and "待定" not in value and l("testtag").count()==0
    assert l("#reply").get_attribute("readonly") is not None
    act(p,"#copy")
    expect(l("#copied")).to_contain_text("已全選")
    assert l("#reply").evaluate("t=>t.selectionEnd-t.selectionStart===t.value.length")
    p.evaluate(h.CLIP)
    act(p,"#quick-copy")
    assert p.evaluate("window.got")==value
    act(p,"#select")
    l("#result details summary").click()
    act(p,"#cancel")
    assert l("#reply").input_value()==value
    l("#result details summary").click()
    act(p,"#reset")
    assert pct(p)==0 and not l("[data-option] input:checked").count()
    assert not l("#memo-whole").input_value()
    assert not l("#lookup").input_value()
    p.close()


def routes(b):
    for width in [390,1280]:
        print(b.browser_type.name,width,"empty, short, hidden choices, held notes and reload",flush=True)
        p=page(b,width,844,q=True)
        l=p.locator
        def jump(key):
            act(p,"#results")
            act(p,f"[data-jump={key}]")
        act(p,"#results")
        assert l("#quick-copy").is_disabled() and l("[data-jump]").count()==17
        act(p,"#unanswered")
        act(p,"#memo-panel-scope summary")
        l("#memo-scope").fill("只留備註")
        assert pct(p)==0
        act(p,"#results")
        assert "只留備註" in l("#reply").input_value()
        p.reload()
        expect(l("body")).to_have_attribute("data-ready","true")
        assert pct(p)==0 and not l("#memo-scope").input_value()
        select(p,"scope","adopt")
        assert l("#count").inner_text()=="1 / 2"
        assert "15" in l("[data-q-savings]").inner_text()
        assert pct(p)==80
        act(p,"#advance")
        assert l("#q-nextStep [data-row=tune]").is_hidden()
        select(p,"nextStep","index")
        act(p,"#advance")
        assert pct(p)==100 and "已答 2 題，共 2 題" in l("#reply").input_value()
        assert "案例開場 C1" in l("#reply").input_value() and "沿用建議" in l("#reply").input_value()
        act(p,"[data-jump=scope]")
        select(p,"scope","desk")
        assert "恢復" in l("#notice").inner_text()
        jump("batch")
        select(p,"batch","a2")
        act(p,"#memo-panel-batch summary")
        l("#memo-batch").fill("HIDDEN-ANSWER")
        jump("revise")
        select(p,"revise","many")
        act(p,"#memo-panel-revise summary")
        l("#memo-revise").fill("HIDDEN-OPTION")
        jump("select")
        select(p,"select","m0")
        assert l("#q-batch").is_hidden() and l("#q-revise [data-row=many] input").is_disabled()
        assert "HIDDEN-" not in l("#reply").input_value()
        assert "省下" in l("[data-q-savings]").inner_text()
        next_page(p,"whole")
        assert l("#selection [data-change-trial=batch]").count()==0
        act(p,"#larger")
        act(p,".ww-book__nav [data-go=desk]")
        assert l("#select-list").is_hidden() and l("#select-found").is_hidden()
        act(p,"#close-room")
        expect(l("#q-whole #specimen")).to_have_count(1)
        select(p,"whole","use")
        assert "批次確認" not in l("#reply").input_value()
        jump("select")
        select(p,"select","m1")
        next_page(p,"batch")
        assert l("#memo-batch").is_visible() and not l("#memo-batch").is_editable()
        assert l("[name=batch][value=a2]").is_checked()
        assert "HIDDEN-ANSWER" not in l("#reply").input_value()
        act(p,"#q-batch [data-use]")
        assert "HIDDEN-ANSWER" in l("#reply").input_value()
        select(p,"batch","a1")
        assert "HIDDEN-ANSWER" not in l("#reply").input_value()
        act(p,"#q-batch [data-drop]")
        assert not l("#memo-batch").input_value()
        act(p,"#q-batch [data-clear]")
        act(p,"#results")
        act(p,"#unanswered")
        assert l("#q-list").is_visible()
        p.close()


def layouts(b):
    for w,ht in [(320,568),(360,740),(430,932),(640,492),(768,1024),(844,390),(1024,768),(1440,900)]:
        print(b.browser_type.name,w,"document layouts",flush=True)
        p=page(b,w,ht,q=True)
        fit(p)
        act(p,"#q-scope [data-full]:visible")
        fit(p)
        for part in ["essay","desk"]:
            act(p,f".ww-book__nav [data-go={part}]")
            fit(p)
        act(p,"#close-room")
        expect(p.locator("#q-scope #specimen")).to_have_count(1)
        select(p,"scope","all")
        for name in ORDER[1:]:
            next_page(p,name)
            fit(p)
        p.close()
        p=page(b,w,ht,doc=h.GUIDE)
        fit(p)
        act(p,'.ww-book__nav [data-go=desk]')
        fit(p)
        p.close()


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--site",type=Path,default=h.SITE)
    parser.add_argument("--review",type=Path,default=h.INTERVIEW)
    parser.add_argument("--book",type=Path,default=h.GUIDE)
    parser.add_argument("--engine",choices=["both","chromium","webkit"],default="both")
    parser.add_argument("--only")
    parser.add_argument("--quick",action="store_true")
    opts=parser.parse_args()
    h.SITE,h.INTERVIEW,h.GUIDE=opts.site.resolve(),opts.review.resolve(),opts.book.resolve()
    with sync_playwright() as pw:
        for engine in ["chromium","webkit"]:
            if opts.engine not in ("both",engine):
                continue
            b=pw.chromium.launch(channel="chrome") if engine=="chromium" else pw.webkit.launch()
            for case in [home,motion,book,touch,static,review,routes,layouts,samples]:
                if opts.only and case.__name__ not in opts.only.split(","):
                    continue
                if opts.quick and case in (motion,layouts):
                    continue
                if case in (home,book,review):
                    case(b,390,844)
                    if not opts.quick:
                        case(b,1280,840)
                else:
                    case(b)
                assert not h.errors,h.errors
            b.close()
    print("Requested browser checks passed.")
