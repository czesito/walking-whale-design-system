"""Build the single offline handoff. Preview images belong outside its ZIP."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import argparse
import subprocess

ROOT=Path(__file__).resolve().parent
DOC=ROOT.parent/"ww-cis-first-meeting-04.html"
ARCHIVE=DOC.with_suffix(".zip")
NAME="Walking-Whale-First-Meeting-04.html"


def run_node(filename,*args):
    subprocess.run(["node",str(ROOT/filename),*map(str,args)],check=True)


def package(check):
    run_node("build.mjs","--check")
    html=DOC.read_bytes()
    if not check:
        with ZipFile(ARCHIVE,"w") as z:
            item=ZipInfo(NAME,(2026,12,23,0,0,0))
            item.create_system=3
            item.external_attr=0o100644<<16
            z.writestr(item,html,compress_type=ZIP_DEFLATED,compresslevel=9)
    with ZipFile(ARCHIVE) as z:
        assert z.testzip() is None
        assert z.namelist()==[NAME] and z.read(NAME)==html
    print(NAME,len(html),"bytes. ZIP verified",ARCHIVE.stat().st_size,"bytes.")


PRINT=ROOT/"print"


def compressed(img,key):
    data=subprocess.run(["ffmpeg","-v","error","-i","pipe:0","-vcodec","libwebp","-quality","91",
                         "-frames:v","1","-f","webp","pipe:1"],input=img,stdout=subprocess.PIPE,check=True)
    assert len(data.stdout)>2000
    (PRINT/(key+".webp")).write_bytes(data.stdout)


def capture(browser):
    PRINT.mkdir(exist_ok=True)
    errors=[]
    def open_page(w,h,ratio):
        p=browser.new_page(viewport=dict(width=w,height=h),device_scale_factor=ratio,has_touch=w<600,
                           is_mobile=w<600,reduced_motion="reduce")
        p.context.set_offline(True)
        p.on("pageerror",lambda e:errors.append(str(e)))
        p.goto(DOC.as_uri())
        p.wait_for_function('document.body.dataset.ready==="true"')
        return p
    p=open_page(390,824,2)
    l=p.locator
    compressed(l("#theatre").screenshot(),"entry")
    l("#dive").tap()
    p.wait_for_timeout(240)
    compressed(l("#theatre").screenshot(),"approach")
    p.set_viewport_size(dict(width=390,height=1080))
    p.wait_for_timeout(160)
    l("#dock [data-talk]").tap()
    l("#unsure").tap()
    p.wait_for_timeout(190)
    compressed(l("#assistant").screenshot(),"guide")
    p.close()
    p=open_page(1216,1560,1.35)
    l=p.locator
    p.evaluate("""()=>{
       const dock=document.getElementById('dock'),holder=document.createElement('div');
       dock.before(holder);holder.hidden=true;holder.append(dock);
    }""")
    rows=[
     ("service","service","slice"),("objects","service","objects"),("ask","service","question"),
     ("process","process","book"),("pair","process","pair"),("evidence","evidence","file"),
     ("list","evidence","index"),("team","team","plate"),("letters","team","letter"),
     ("note","bench","article"),("desk","bench","desk")
    ]
    for key,id,value in rows:
        variant="day" if id=="bench" else id
        p.evaluate("""([id,v])=>document.querySelector('[data-change="'+id+'"][data-value="'+v+'"]').click()""",[variant,value])
        p.wait_for_timeout(65)
        body=l("#"+id+" .ww-fw__body").first
        r=body.bounding_box()
        clip={"x":0,"y":round(r["y"]+p.evaluate("scrollY"))-12,"width":1216,"height":round(r["height"])+24}
        compressed(p.screenshot(clip=clip,full_page=True),key)
    assert not errors,errors
    p.close()


def prints(browser,temp):
    run_node("boards.mjs",temp)
    for name in ("services","process","people"):
        p=browser.new_page(viewport=dict(width=1256,height=1060),device_scale_factor=1.75,reduced_motion="reduce")
        p.context.set_offline(True)
        p.goto((Path(temp)/(name+".html")).as_uri())
        p.evaluate("document.fonts.ready.then(()=>true)")
        p.locator(".ww-logo").evaluate("n=>n.decode()")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        p.locator("#sheet").screenshot(path=ROOT/(name+".png"))
        p.close()


def preview():
    from playwright.sync_api import sync_playwright
    with TemporaryDirectory() as tmp,sync_playwright() as pw:
        run_node("build.mjs","--draft")
        b=pw.chromium.launch(channel="chrome")
        capture(b)
        prints(b,tmp)
        b.close()
    run_node("build.mjs")


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    opt=parser.add_mutually_exclusive_group()
    opt.add_argument("--preview",action="store_true")
    opt.add_argument("--check",action="store_true")
    args=parser.parse_args()
    if args.preview:preview()
    package(args.check)
