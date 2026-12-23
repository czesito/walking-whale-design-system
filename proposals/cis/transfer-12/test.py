"""Real offline English edition, menu and branching review in Chromium and WebKit."""
import argparse
import importlib.util
import sys
import re
from pathlib import Path
from playwright.sync_api import sync_playwright,expect

HERE=Path(__file__).resolve().parent
sys.dont_write_bytecode=True
spec=importlib.util.spec_from_file_location("reading11",HERE.parent/"reading-11"/"test.py")
last=importlib.util.module_from_spec(spec)
spec.loader.exec_module(last)
h=last.h
h.SITE=HERE.parent/"ww-cis-home-12.html"
h.INTERVIEW=HERE.parent/"ww-cis-review-12.html"
h.GUIDE=HERE.parent/"ww-cis-edition-12.html"
MENU=HERE.parent/"ww-cis-menu-12.html"
page,act,pct,select=h.page,h.act,h.pct,h.select
order="scope menu tempo locator emblem habit shelf find trail jacket intro loading empty lost race partial handover lookup recipe snippet migration meeting cover plan estimate header sign whole revise nextStep".split()
picks="all n1 t1 h1 k1 ok i1 f1 r1 c1 d1 l1 e1 z1 x1 p1 j1 g1 u1 s2 m1 a1 v1 w1 q1 b1 y1 tune paper site".split()
assert len(order)==len(picks)==30

def attach(b,w=390,ht=844,doc=None,moving=False):
    p=page(b,w,ht,doc=doc or h.GUIDE,moving=moving)
    p.set_default_timeout(5000)
    expect(p.locator("body")).to_have_attribute("data-ready","true")
    return p


def layout(p,strict=True):
    assert not h.errors,h.errors
    err=p.evaluate("""()=>{
      const issues=[];
      const root=document.querySelector("#desk-layer[open],#nav-room[open]")||document.querySelector("#combined[open]")||document;
      const wide=innerWidth;
      if(document.documentElement.scrollWidth>wide+1)issues.push(["page",wide,document.documentElement.scrollWidth]);
      if(root.clientWidth&&root.scrollWidth>root.clientWidth+1)issues.push(["layer",root.scrollWidth,root.clientWidth]);
      for(const n of root.querySelectorAll("button:enabled,summary,input,textarea,select,a")){
       if(n.closest("[inert]")||n.matches(".ww-skip-link,.ww-reference"))continue;
       const el=n.matches('input[type=checkbox],input[type=radio]')?n.closest('label'):n;
       if(!el){issues.push(['label',n.id]);continue;}
       const r=el.getBoundingClientRect();
       if(r.width<.1||getComputedStyle(el).visibility==="hidden")continue;
       if(r.x<-.9||r.right>wide+1||r.width<43.8||r.height<43.8)
         issues.push([n.id||el.textContent.slice(0,30),r.x,r.width,r.height]);
      }
      return issues;
    }""")
    if strict:assert not err,(p.viewport_size,err[:8])
    return err


def jump(p,k):
    act(p,"#results")
    act(p,f"[data-jump={k}]")
    expect(p.locator("#q-"+k)).to_be_visible()


def quickpages(b,w):
    print(b.browser_type.name,w,"directory, reading, sharing, handover, manual and sheets",flush=True)
    p=attach(b,w)
    l=p.locator
    layout(p)
    assert l("[data-entry]").count()==9
    act(p,"[data-subject=Bookings]")
    assert l("[data-entry]:visible").count()==3
    l("#query-12").fill("table")
    assert l("[data-entry]:visible").count()==1
    act(p,"[data-read=tables]")
    assert p.url.endswith("#tables"),p.url
    act(p,"#short-options button:last-child")
    expect(l("#operation")).to_have_text("Join two tables")
    act(p,"#pass-short")
    expect(l("#card-canvas")).to_have_attribute("data-ready","yes")
    layout(p)
    act(p,"[data-crop=square]")
    expect(l("#card-canvas")).to_have_attribute("width","1080")
    act(p,"[data-copy-kind=intro] button")
    text=l("[data-copy-kind=intro] textarea")
    expect(text).to_be_visible()
    assert "Gam Tong" in text.input_value() and "Continue" not in text.input_value()
    assert text.evaluate("n=>n.selectionEnd===n.value.length")
    act(p,"#return-pass")
    expect(l("#short-note")).to_be_visible()
    act(p,".ww-book__nav [data-page=index]")
    assert l("#query-12").input_value()=="table"
    l("#query-12").fill("UNLISTED")
    act(p,"#reset-search")
    act(p,"[data-read=case]")
    act(p,"#case [data-approach=j1] a")
    expect(l("#arrival-name")).to_contain_text("17:00")
    assert l("#desk-layer").is_visible() and l("#map i").count()==24
    layout(p)
    act(p,"#set-hold")
    expect(l("#open-count")).to_have_text("0")
    act(p,"#undo-hold")
    act(p,"#return-case")
    expect(l("#case [data-approach=j1] a")).to_be_focused()
    act(p,"#case .ww-library__item")
    act(p,"#show-chapters")
    act(p,"#book-menu [data-jump-to='2']")
    p.wait_for_timeout(155)
    position=p.evaluate("scrollY")
    assert 20<int(l("#percent").inner_text()[:-1])<90
    box=l(".ww-book__nav [data-page=index]").bounding_box()
    p.mouse.click(box["x"]+14,box["y"]+20)
    act(p,"[data-old]")
    p.wait_for_timeout(120)
    assert abs(p.evaluate("scrollY")-position)<5
    act(p,".ww-book__nav [data-page=desk]")
    assert l(".ww-register__check input:visible").count()==0
    assert l("#filter-choices").is_hidden() and l("#desk [data-dot]:visible").count()>200
    layout(p)
    act(p,"#filter-open")
    act(p,"[data-only=last]")
    assert l("#sheet-entries tr:visible").count()==3
    act(p,"#select-list")
    act(p,"#select-found")
    act(p,"#examine")
    assert l("#check-list li").count()==3
    act(p,"#mark-rows")
    assert l("[data-stamp]:visible").count()==3
    act(p,"#undo-check")
    act(p,"button[data-page=shift]")
    layout(p)
    act(p,"[data-step=refresh]")
    act(p,"[data-scene=empty]")
    act(p,"[data-step=north]:visible")
    expect(l("#near-list")).to_contain_text("North")
    act(p,"[data-scene=lost]")
    act(p,"[data-step=verify]:visible")
    assert not l("[data-step=renew]").is_visible()
    expect(l("#verified-text")).to_contain_text("already confirmed")
    act(p,"[data-situation=lost] [data-step=retry]")
    act(p,"[data-situation=lost] summary")
    act(p,"[data-step=absent]")
    act(p,"[data-step=renew]")
    expect(l("#verified-text")).to_contain_text("confirmed once")
    act(p,"[data-scene=race]")
    act(p,"[data-step=compare]")
    act(p,"[data-step=refer]")
    act(p,"[data-scene=partial]")
    act(p,"[data-step=review]")
    act(p,"[data-step=finish]")
    act(p,"[data-step=undo]")
    act(p,"[data-scene=handover]")
    expect(l("#shift-memo")).to_contain_text("Review A13")
    expect(l("#shift-memo")).to_contain_text("confirmed once")
    p.evaluate(h.CLIP)
    act(p,"[data-copy-kind=shift] button")
    assert p.evaluate("window.got")==l("#shift-memo").text_content()
    act(p,".ww-book__nav [data-page=manual]")
    layout(p)
    assert l("[data-part]").count()==44
    l("#manual-term").fill("按鈕")
    act(p,"[data-part=button]")
    expect(l("#manual-title")).to_have_text("Button and link")
    act(p,"#before-card summary")
    assert l("#previous").evaluate("async n=>{await n.decode();return n.naturalWidth>0}")
    act(p,"[data-copy-kind=path] button")
    assert p.evaluate("window.got")=="components/button/button.html"
    act(p,"#code-fold summary")
    act(p,"[data-copy-kind=code] button")
    assert "ww-confirm" in p.evaluate("window.got")
    act(p,"#related")
    expect(l("#manual-title")).to_have_text("Form controls")
    l("#manual-term").fill("UNKNOWN")
    act(p,"#manual-all")
    act(p,".ww-book__nav [data-page=papers]")
    layout(p)
    for i,k in enumerate(["profile","meeting","cover","plan","decisions","estimate","agreement","sign"]):
        if i:act(p,"#paper-next")
        assert l("[data-present]").get_attribute("data-sheet")==k
        layout(p)
    act(p,"[data-paper-view=proof]")
    assert l("#black-only").is_disabled()
    assert l("[data-present] img:visible").get_attribute("src").startswith("data:image/svg+xml")
    act(p,"[data-paper-view=read]")
    p.close()


def routes(b,w):
    print(b.browser_type.name,w,"sparse, shortest, change, held memos and reload",flush=True)
    p=attach(b,w,doc=h.INTERVIEW)
    l=p.locator
    layout(p)
    assert pct(p)==0
    act(p,"#results")
    assert l("#copy").is_disabled() and l("[data-jump]").count()==30
    act(p,"#unanswered")
    act(p,"#memo-panel-scope summary")
    l("#memo-scope").fill("只留備註")
    act(p,"#results")
    assert "只留備註" in l("#reply").input_value()
    p.reload()
    expect(l("body")).to_have_attribute("data-ready","true")
    assert l("#memo-scope").input_value()==""
    select(p,"scope","adopt")
    assert l("#count").inner_text()=="1 / 2"
    assert pct(p)>50
    act(p,"#advance")
    assert l('#q-nextStep [data-row=revise]').is_hidden()
    select(p,"nextStep","recommend")
    assert pct(p)==100
    act(p,"#advance")
    value=l("#reply").input_value()
    assert "採用建議" in value and "N1" in value and "Y1" in value
    act(p,"[data-jump=scope]")
    select(p,"scope","nav")
    assert "2 / 9"==l("#count").inner_text()
    act(p,"#advance")
    select(p,"menu","n1")
    act(p,"#advance")
    select(p,"tempo","t2")
    act(p,"#memo-panel-tempo summary")
    l("#memo-tempo").fill("old tempo")
    jump(p,"habit")
    select(p,"habit","bone")
    select(p,"habit","numbers")
    act(p,"#memo-panel-habit summary")
    l("#memo-habit").fill("old mark")
    jump(p,"emblem")
    select(p,"emblem","k2")
    jump(p,"habit")
    assert l("#q-habit [data-row=bone]").is_hidden() and l("#q-habit [data-option=numbers] input").is_checked()
    assert l("#q-habit [data-held]").is_visible()
    jump(p,"menu")
    select(p,"menu","n0")
    assert l("#count").inner_text().endswith(" / 6")
    act(p,"#results")
    value=l("#reply").input_value()
    assert "old tempo" not in value and "old mark" not in value and "T2" not in value
    assert not l("[data-jump=tempo]").count()
    act(p,"[data-jump=menu]")
    select(p,"menu","n1")
    act(p,"#advance")
    assert l("#q-tempo [data-held]").is_visible()
    act(p,"#q-tempo [data-use]")
    act(p,"#results")
    assert "old tempo" in l("#reply").input_value()
    act(p,"[data-jump=scope]")
    select(p,"scope","index")
    l("#q-scope input[value=nav]").uncheck()
    jump(p,"whole")
    select(p,"whole","trust")
    act(p,"#results")
    value=l("#reply").input_value()
    assert "old tempo" not in value and "採用建議" in value and "待定" in value
    p.close()


def review(b,w):
    print(b.browser_type.name,w,"59 live options and complete reply",flush=True)
    p=attach(b,w,doc=h.INTERVIEW)
    l=p.locator
    assert pct(p)==0
    act(p,"#entry-points [data-full]")
    expect(l("#combined")).to_be_visible()
    assert l("#combined #fieldbook").count()==1
    layout(p)
    act(p,"[data-read=case]")
    expect(l("#case")).to_be_visible()
    act(p,"#case [data-approach=j1] a")
    expect(l("#desk-layer")).to_be_visible()
    act(p,"#set-hold")
    act(p,"#undo-hold")
    act(p,"#return-case")
    expect(l("#case [data-approach=j1] a")).to_be_focused()
    expect(l("#combined")).to_be_visible()
    act(p,"#close-room")
    expect(l("#combined")).to_be_hidden()
    assert pct(p)==0
    choices=0
    for i,(k,answer) in enumerate(zip(order,picks)):
        expect(l("#q-"+k)).to_be_visible()
        before=pct(p)
        if k in ("scope","habit","whole","revise","nextStep"):
            if k=="whole":
                assert l("[data-origin=chosen]").count()==25
                act(p,"#memo-panel-whole summary")
                l("#memo-whole").fill("試 <literal-tag> & 聊天")
                assert pct(p)==before
            select(p,k,answer)
        else:
            for key in l("#versions [data-try]").evaluate_all("array=>array.map(n=>n.dataset.try)"):
                choices+=1
                act(p,"[data-try="+key+"]")
                assert l("[data-try="+key+"]").get_attribute("aria-pressed")=="true"
                if k=="jacket":expect(l("#card-canvas")).to_have_attribute("data-ready","yes")
                if k=="find" and key=="f2":
                    act(p,"#tags-toggle")
                    expect(l("#tag-list")).to_be_visible()
                if k=="lookup":l("#manual-term").fill("button")
                if k=="migration" and key=="m2":
                    expect(l("#previous")).to_be_visible()
                if k=="lost" and key=="z2":
                    act(p,"[data-step=verify]:visible")
                    expect(l("#verified-text")).to_contain_text("already confirmed")
                if k=="sign":act(p,"[data-paper-view=proof]")
                layout(p)
                assert pct(p)==before and not l("#q-"+k+" [data-option] input:checked").count()
            act(p,"[data-try="+answer+"]")
            if k in ["shelf","jacket","partial","lookup","cover"]:
                act(p,"#larger")
                expect(l("#combined")).to_be_visible()
                layout(p)
                if k=="shelf":
                    l("#query-12").fill("DO NOT INCLUDE")
                    act(p,"#reset-search")
                act(p,"#close-room")
                expect(l("#combined")).to_be_hidden()
                assert pct(p)==before
            act(p,"#take")
        assert pct(p)>before,(k,before,pct(p))
        act(p,"#advance")
    assert choices==59 and pct(p)==100
    value=l("#reply").input_value()
    assert "已答 30 題，共 30 題" in value and "試 <literal-tag> & 聊天" in value
    assert "DO NOT INCLUDE" not in value and "待定" not in value and not l("literal-tag").count()
    act(p,"#copy")
    expect(l("#copied")).to_contain_text("已全選")
    assert l("#reply").evaluate("n=>n.selectionEnd-n.selectionStart===n.value.length")
    p.evaluate(h.CLIP)
    act(p,"#quick-copy")
    assert p.evaluate("window.got")==value
    act(p,"#result details summary")
    act(p,"#cancel")
    assert l("#reply").input_value()==value
    act(p,"#result details summary")
    act(p,"#reset")
    assert pct(p)==0 and not l("[data-option] input:checked").count()
    assert l("#memo-whole").input_value()=="" and l("#manual-term").input_value()==""
    p.close()


def lab(b,w):
    print(b.browser_type.name,w,"iframe, chapter placements, return and explicit acceptance",flush=True)
    p=attach(b,w,doc=h.INTERVIEW)
    l=p.locator
    act(p,"#entry-points [data-try-menu]")
    expect(l("#lab")).to_have_attribute("data-ready","true")
    expect(l("#carry")).to_be_visible()
    act(p,"#replay-menu")
    fr=p.frame_locator("#trial-site")
    expect(fr.locator("#menu")).to_have_attribute("data-phase","open")
    expect(fr.locator("#shut")).to_be_focused()
    layout(p)
    act(p,"#close-nav")
    select(p,"scope","nav")
    act(p,"#advance")
    act(p,"#mini")
    act(p,"[data-preset=n3]")
    expect(fr.locator("#mast")).to_have_attribute("data-ww-cut","n3")
    act(p,"#lab-more")
    for preset in ["t2","h2","k2"]:
        act(p,f"[data-preset={preset}]")
    act(p,"#lab-done")
    act(p,"#carry")
    expect(l("#carry-words")).to_contain_text("N3")
    act(p,"#not-now")
    act(p,"#close-nav")
    assert not l("#q-menu [data-option] input:checked").count()
    act(p,"#touch-menu")
    act(p,"[data-preset=n4]")
    act(p,"#lab-more")
    act(p,"[data-preset=k2]")
    act(p,"#lab-done")
    act(p,"#carry")
    act(p,"#confirm-nav")
    expect(l("#count")).to_have_text("5 / 9")
    assert l("#q-menu input[value=n4]").is_checked()
    assert l("#q-emblem input[value=k2]").is_checked()
    jump(p,"locator")
    act(p,"#touch-menu")
    act(p,"[data-preset=n0]")
    act(p,"#carry")
    act(p,"#confirm-nav")
    expect(l("#count")).to_have_text("2 / 6")
    expect(l("#q-menu")).to_be_visible()
    act(p,"#results")
    assert "N0" in l("#reply").input_value() and "K2" not in l("#reply").input_value()
    p.close()


def menus(b,w):
    print(b.browser_type.name,w,"live menu comparison and repeated chapter jumps",flush=True)
    p=attach(b,w,doc=MENU,moving=True)
    fr=p.frame_locator("#trial-site")
    for n in ["n1","n2","n3","n4","n0"]:
        act(p,"[data-preset="+n+"]")
        expect(fr.locator("#menu")).to_have_attribute("data-phase","open")
        expect(fr.locator("#shut")).to_be_focused()
        assert fr.locator("#desktop a:visible").count()==7
        assert fr.locator(".ww-chapters__shore").is_visible()==(n=="n0")
        assert fr.locator("#menu").evaluate("n=>n.scrollWidth<=n.clientWidth+1")
        fr.locator('#desktop a[href="#work"]').click()
        expect(fr.locator("#menu")).to_be_hidden()
        expect(fr.locator("#work")).to_be_focused()
        fr.locator("#open-menu").click()
        expect(fr.locator("#menu")).to_have_attribute("data-phase","open")
        expect(fr.locator('#desktop [href="#work"]')).to_have_attribute("aria-current","location")
        fr.locator('#desktop a[href="#top"]').click()
        expect(fr.locator("#menu")).to_be_hidden()
        assert fr.locator("body").evaluate("()=>scrollY")<2
    act(p,"#lab-more")
    if w>1024:
        p.locator("#lab-width").select_option("tablet")
        expect(fr.locator("#mast")).to_have_attribute("data-mode","compact")
        p.locator("#lab-width").select_option("page")
        expect(fr.locator("#mast")).to_have_attribute("data-mode","wide")
        assert fr.locator("#desktop a:visible").count()==6
        p.locator("#lab-width").select_option("phone")
    act(p,"#lab-restore")
    for key in ["t2","t3","t4"]:
        act(p,"[data-preset="+key+"]")
        act(p,"#lab-done")
        act(p,"#replay-menu")
        expect(fr.locator("#menu")).to_have_attribute("data-phase","open")
        fr.locator("#shut").press("Escape")
        expect(fr.locator("#menu")).to_be_hidden()
        act(p,"#lab-more")
    p.close()


def layouts(b,w):
    print(b.browser_type.name,w,"responsive sweep",flush=True)
    p=attach(b,w,725,doc=h.INTERVIEW)
    for width,ht in [(320,620),(360,780),(430,913),(640,420),(768,1024),(1024,768),(1440,900)]:
        p.set_viewport_size(dict(width=width,height=ht))
        if p.locator("#result").is_visible():act(p,"[data-jump=scope]")
        problems=[]
        for k in order:
            expect(p.locator("#q-"+k)).to_be_visible()
            for item in p.locator("[data-try]").evaluate_all("a=>a.map(n=>n.dataset.try)") or [None]:
                if item:
                    p.eval_on_selector("[data-try="+item+"]","b=>b.click()")
                if k=="lookup":p.locator("#manual-term").fill("badge")
                if k=="find":p.locator("#query-12").fill("table")
                check=layout(p,strict=False)
                if check:problems.append((k,item,check[:3]))
            p.eval_on_selector("#advance","b=>b.click()")
        print(width,"overflow or small targets",len(problems),problems[:6],flush=True)
        assert not problems,problems[:8]
    p.close()


def facets(b,w):
    print(b.browser_type.name,w,"9 entries, 54 image exports, 44 manual components",flush=True)
    p=attach(b,w)
    l=p.locator
    keys=l("[data-entry]").evaluate_all("a=>a.map(n=>n.dataset.entry)")
    for k in keys:
        act(p,"[data-read="+k+"]")
        layout(p)
        if k not in ("case","essay"):
            expect(l("#short-note")).to_be_visible()
            if k!="note":
                act(p,"#short-options button:last-child")
                assert l("#operation").text_content()
        act(p,".ww-book__nav [data-page=index]")
    act(p,'[data-entry=case] [data-pass12]')
    imgs=p.evaluate("""async()=>{
      const root=document.getElementById("fieldbook"),sel=document.getElementById("send-record"),canvas=document.getElementById("card-canvas"),shots=[];
      const type=CanvasRenderingContext2D.prototype.fillText;
      let messages=[];
      CanvasRenderingContext2D.prototype.fillText=function(str,x,y,...rest){
        const metrics=this.measureText(str);
        if(x+(this.textAlign==="right"?0:metrics.width)>this.canvas.width-39||this.textAlign==="right"&&x-metrics.width<39)messages.push(str);
        return type.call(this,str,x,y,...rest);
      };
      for(const key of ["c1","c2","c3"]){
        root.dataset.jacket=key;
        for(const crop of ["wide","square"]){
          document.querySelector('[data-crop='+crop+']').click();
          for(const option of sel.options){
            sel.value=option.value;sel.dispatchEvent(new Event("change"));
            for(let i=0;i<150&&canvas.dataset.ready==="pending";i++)await new Promise(r=>setTimeout(r,10));
            const ok=canvas.dataset.ready==="yes"&&canvas.toDataURL("image/png").length>30000;
            shots.push([key,crop,option.value,canvas.width,canvas.height,ok,[...messages]]);
            messages=[];
          }
        }
      }
      return shots;
    }""")
    assert len(imgs)==54
    for key,crop,name,width,height,ok,long in imgs:
        assert ok and not long,(key,crop,name,ok,long)
        assert (width,height)==((1200,630) if crop=="wide" else (1080,1080))
    act(p,".ww-book__nav [data-page=manual]")
    total=0
    for item in l("[data-part]").all():
        item.click()
        if not l("#before-card").is_hidden():
            act(p,"#before-card summary")
            assert l("#previous").evaluate("async n=>{await n.decode();return n.naturalWidth>0}")
            total+=1
        assert l("#manual-code").text_content()
        assert l("#manual-title").inner_text()
        layout(p)
    assert total==41
    for k in keys:
        p.goto(h.GUIDE.as_uri()+"#"+k)
        expect(l("#fieldbook")).to_have_attribute("data-page",k if k in ("case","essay") else "short-note")
        if k not in ("case","essay"):
            assert l("#short-note h1").text_content()==l("[data-read="+k+"]").text_content()
    p.reload()
    expect(l("#short-note h1")).to_have_text("A record of care")
    act(p,"#pass-short")
    expect(l("#card-canvas")).to_have_attribute("data-ready","yes")
    p.reload()
    expect(l("#send-record")).to_have_value("care")
    p.close()


def home(b,w):
    print(b.browser_type.name,w,"retained chapter navigation and first contact",flush=True)
    p=attach(b,w,ht=830,doc=h.SITE)
    l=p.locator
    h.check_navigation(p,w)
    if w<=1024:
        for n in range(3):
            l("#open-menu").press("Enter")
            expect(l("#shut")).to_be_focused()
            l("#shut").press("Escape")
            expect(l("#menu")).to_be_hidden(timeout=1000)
            expect(l("#open-menu")).to_be_focused()
        act(p,"#open-menu")
        act(p,'#desktop [href="#conversation"]')
        expect(l("#conversation")).to_be_focused()
        act(p,"#open-menu")
        expect(l('#desktop [href="#conversation"]')).to_have_attribute("aria-current","location")
        p.keyboard.press("Escape")
        # WebKit posts the native dialog cancel after keydown has returned.
        # Check both observable outcomes before continuing to the next task.
        expect(l("#menu")).to_be_hidden(timeout=1000)
        expect(l("#open-menu")).to_be_focused()
    assert l("#meeting[data-ww-rotate='9000']").count()==1
    assert l("#work .ww-hm__case").count()==7
    assert l("#menu").is_hidden()
    p.close()


def extra(b,w):
    print(b.browser_type.name,"fallback, motion and unmodified controls",flush=True)
    p=page(b,390,js=False,doc=h.GUIDE)
    assert p.locator("#case p:visible").count()>15
    assert p.locator("#essay p:visible").count()>20
    assert p.locator("#sheet-entries [data-id]:visible").count()==18
    assert p.locator("[data-sheet]:visible").count()==8
    assert p.locator(".ww-backpages12 article:visible").count()==7
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
    p.close()
    p=page(b,390,js=False,q=True)
    assert p.locator("#main>noscript h2").count()==30
    p.close()
    last.samples(b)
    last.motion(b)


if __name__=="__main__":
    cli=argparse.ArgumentParser()
    for flag,default in [("edition",h.GUIDE),("menu",MENU),("site",h.SITE),("review",h.INTERVIEW)]:
        cli.add_argument("--"+flag,type=Path,default=default)
    cli.add_argument("--only")
    cli.add_argument("--engine",choices=["both","chromium","webkit"],default="both")
    cli.add_argument("--quick",action="store_true")
    args=cli.parse_args()
    h.SITE,h.INTERVIEW,h.GUIDE,MENU=(path.resolve() for path in [args.site,args.review,args.edition,args.menu])
    with sync_playwright() as pw:
        for name in ["chromium","webkit"]:
            if args.engine not in ["both",name]:continue
            b=pw.chromium.launch(channel="chrome") if name=="chromium" else pw.webkit.launch()
            for case in [quickpages,home,lab,review,routes,menus,facets,layouts,extra]:
                if args.only and case.__name__ not in args.only.split(","):continue
                if args.quick and case in (layouts,extra,facets):continue
                for w in ([390] if args.quick or case in (layouts,extra,facets) else [390,1280]):
                    case(b,w)
                    assert not h.errors,h.errors
            b.close()
    print("Requested offline checks passed.",flush=True)
