"""Render the actual English page as the plates in the separate interview."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess

HERE = Path(__file__).resolve().parent
SITE = HERE.parent / "ww-cis-home-06.html"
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
                         device_scale_factor=2 if w<660 else 1.5,reduced_motion="reduce")
            p.context.set_offline(True)
            p.add_init_script("Math.random=()=>.01")
            p.on("pageerror",lambda e:failures.append(str(e)))
            p.goto(SITE.as_uri())
            p.locator("body[data-ready=true]").wait_for(state="attached")
            return p
        def to(p,id,extra=0):
            p.evaluate("""([id,offset])=>{const r=document.getElementById(id).getBoundingClientRect();
               window.scrollTo(0,scrollY+r.top-document.getElementById("mast").offsetHeight+offset);}""",[id,extra])
            p.wait_for_timeout(230)
        desk=new(1320,885)
        mobile=new(390,844)
        def element(p,id,name,w):
            p.wait_for_timeout(180)
            shot(p.locator(id).screenshot(),name,w)
        def capture_frame(p,name,w):
            p.wait_for_timeout(160)
            shot(p.screenshot(),name,w)
        capture_frame(desk,"surface",1340)
        capture_frame(mobile,"phone",644)
        element(mobile,"#lock","opening",704)
        mobile.locator("#opening").fill("We’re not sure where to start.")
        mobile.locator("#dispatch").click()
        capture_frame(mobile,"window",644)
        mobile.locator("#minimize").click()
        capture_frame(mobile,"resume",644)
        desk.locator("#dive").click()
        desk.wait_for_timeout(280)
        capture_frame(desk,"dive",1210)
        to(desk,"services")
        capture_frame(desk,"column",1260)
        desk.locator('[data-layer="1"]').click()
        element(desk,".ww-hm__layers","inside",1210)
        desk.locator('[data-layer="2"]').click()
        element(desk,".ww-hm__layers","scope",1210)
        to(desk,"conversation")
        element(desk,"#meeting","ask",1130)
        desk.locator('[data-step="1"]').click()
        element(desk,"#meeting","pair",1130)
        to(desk,"work")
        element(desk,"#pair-booking","cases",1230)
        for item in ("records","review"):
            desk.locator(f'[data-group="{item}"]').click()
            desk.locator("#pair-"+item+" [data-state='1']").first.click()
            element(desk,"#pair-"+item,item,1250)
        to(desk,"people")
        element(desk,".ww-hm__why","name",1200)
        desk.locator("[data-person='0'] summary").click()
        element(desk,".ww-hm__portraits","crew",1300)
        to(desk,"contact")
        capture_frame(desk,"contact",1240)
        desk.locator("#last-chat").click()
        desk.locator("#ask-person").click()
        element(desk,"#chat","talk",592)
        b.close()
    assert not failures,failures
    print("Captured",len(list(PRINT.glob('*.webp'))),"plates")


if __name__=="__main__":
    capture()
