"""Render the actual English page as the plates in the separate interview."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess

HERE = Path(__file__).resolve().parent
SITE = HERE.parent / "ww-cis-home-07.html"
PRINT = HERE / "print"


def shot(data, name, limit):
    result = subprocess.run(["ffmpeg","-loglevel","error","-i","pipe:0",
        "-vf",f"scale={limit}:-2:flags=lanczos","-vcodec","libwebp","-quality","90","-frames:v","1","-f","webp","pipe:1"],
        input=data,stdout=subprocess.PIPE,check=True)
    assert len(result.stdout)>1000
    (PRINT/(name+".webp")).write_bytes(result.stdout)


def capture():
    PRINT.mkdir(exist_ok=True)
    failures=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel="chrome")
        def new(w,h):
            p=b.new_page(viewport=dict(width=w,height=h),is_mobile=w<660,has_touch=w<660,
                         device_scale_factor=2 if w<660 else 1.5,reduced_motion="no-preference")
            p.context.set_offline(True)
            p.add_init_script("Math.random=()=>.01")
            p.on("pageerror",lambda e:failures.append(str(e)))
            p.goto(SITE.as_uri())
            p.locator("body[data-ready=true]").wait_for(state="attached")
            p.locator("#motion").click()
            return p
        def to(p,id,extra=0):
            p.evaluate("""([id,offset])=>{const r=(document.getElementById(id)||document.querySelector(id)).getBoundingClientRect();
               window.scrollTo(0,scrollY+r.top-document.getElementById("mast").offsetHeight+offset);}""",[id,extra])
            p.wait_for_timeout(230)
        desk=new(1360,928)
        mobile=new(390,844)

        def element(p,id,name,w):
            p.wait_for_timeout(230)
            shot(p.locator(id).screenshot(),name,w)
        def frame(p,name,w):
            p.wait_for_timeout(220)
            shot(p.screenshot(),name,w)
        # Each view comes from the single English document. Motion is paused
        # at the same pose on all five views. No fetched assets or partner UI.
        for p,prefix,width in [(desk,"desk",1300),(mobile,"cell",660)]:
            frame(p,prefix+"-top",width)
            p.locator("#dive").click()
            frame(p,prefix+"-approach",width)
            for k in ("services","conversation","work","people","contact"):
                to(p,k)
                frame(p,prefix+"-"+k,width)
            to(p,"services")
            p.locator("#toggle").click()
            for key in "abcde":
                p.locator('[data-design-key="'+key+'"]').click()
                p.locator('[data-design="'+key+'"][data-phase="open"]').wait_for()
                p.mouse.move(0,0)
                frame(p,prefix+"-"+key,width)
            p.locator("#shut").click()
            p.mouse.move(0,0)
            if prefix=="cell":
                frame(p,"entry",width)
            p.locator("#low-toggle").click()
            p.locator('[data-design-key="b"]').click()
            p.locator("#shut").click()
        for i in [1,2]:
            to(desk,"services")
            desk.locator(f'[data-layer="{i}"]').click()
            frame(desk,"depth"+str(i),1300)
        to(desk,"conversation")
        for name in ("archive","studio","restaurant"):
            desk.locator('[data-switch="'+name+'"]').click()
            element(desk,"#meeting","story-"+name,1130)
            desk.locator('[data-tale="'+name+'"] [data-step="1"]').click()
            element(desk,"#meeting","end-"+name,1130)
        to(desk,"work")
        # Each row contains different aspect ratios. Clip by the actual bounds
        # of all its members, with the sticky header above the source area.
        for first,last in [(1,2),(3,5),(6,7)]:
            to(desk,f".ww-log article:nth-child({first})",-30)
            for j in range(first,last+1):
                desk.locator(f'.ww-log article:nth-child({j}) [data-state="1"]').click()
            desk.mouse.move(0,0)
            desk.wait_for_timeout(270)
            rects=[desk.locator(f".ww-log article:nth-child({j})").bounding_box() for j in range(first,last+1)]
            x=rects[0]['x']
            y=rects[0]['y']
            assert y>=83,y
            area=dict(x=x-1,y=y-2,width=rects[-1]['x']+rects[-1]['width']-x+2,height=max(r['height'] for r in rects)+5)
            shot(desk.screenshot(clip=area),"row"+str(first),1180)
        b.close()
    assert not failures,failures
    print("Captured",len(list(PRINT.glob('*.webp'))),"plates")


if __name__=="__main__":
    capture()
