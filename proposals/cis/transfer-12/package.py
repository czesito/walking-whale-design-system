"""Assemble the exact local HTMLs and print the same sheets on A4."""
import argparse
import base64
from hashlib import sha256
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED

HERE=Path(__file__).resolve().parent
CIS=HERE.parent
PDF=HERE/"papers.pdf"
CORE=CIS/"ww-cis-transfer-12.zip"
ONE=CIS/"ww-cis-review-12.zip"
LAB=CIS/"ww-cis-menu-12.zip"
SITE=CIS/"ww-cis-home-12.html"
BOOK=CIS/"ww-cis-edition-12.html"
DOCS={"Review":"review","Menus":"menu","Homepage":"home","Edition":"edition"}
PREFIX="Walking-Whale-12-"


def zip_or_check(path,items,check):
    if not check:
        with ZipFile(path,"w") as archive:
            for name,source in items.items():
                assert Path(name).name==name and name.startswith(PREFIX)
                file=ZipInfo(name,(2026,12,23,0,0,0))
                file.create_system=3
                file.external_attr=0o100644<<16
                archive.writestr(file,source.read_bytes(),compress_type=ZIP_DEFLATED,compresslevel=9)
    with ZipFile(path) as archive:
        assert archive.testzip() is None and archive.namelist()==list(items)
        for name,source in items.items():
            assert archive.read(name)==source.read_bytes(),name
    print(path.name,len(items),"items",path.stat().st_size,"bytes",sha256(path.read_bytes()).hexdigest()[:12])


def print_check():
    from pypdf import PdfReader
    import fitz
    file=PdfReader(PDF)
    assert len(file.pages)==8
    pieces=["Bespoke AI systems","One place left","Who can offer","Follow a promise","At the next shift","Scope and estimate","Project record","Signatures"]
    with fitz.open(PDF) as document:
        for i,p in enumerate(file.pages):
            text=" ".join(p.extract_text().split())
            assert pieces[i] in text and f"0{i+1} / 08" in text,(i,text[:130])
            assert abs(float(p.mediabox.width)-595)<2 and abs(float(p.mediabox.height)-842)<2
            if i==5:
                assert "24 units" in text and "3 units per cycle" in text
            if i==7:assert "Do not sign" in text
            page=document[i]
            for x,y,r,b,*_ in page.get_text("words"):
                assert x>22 and r<575 and y>20 and b<823,(i,x,y,r,b)
            pix=page.get_pixmap(colorspace=fitz.csRGB)
            rgb=pix.samples
            assert rgb[0::3]==rgb[1::3]==rgb[2::3],("Unexpected colour",i+1)
    print("8 monochrome, searchable A4 sheets with matched page numbers.")


def visuals():
    from playwright.sync_api import sync_playwright,expect
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        target=Path(tmp)
        b=pw.chromium.launch(channel="chrome")
        errors=[]
        def page(w,h,path,dsf=1,live=False):
            p=b.new_page(viewport=dict(width=w,height=h),is_mobile=w<600,has_touch=w<600,device_scale_factor=dsf,
                reduced_motion="no-preference" if live else "reduce")
            p.set_default_timeout(7500)
            p.on("pageerror",lambda err:errors.append(str(err)))
            p.context.set_offline(True)
            p.add_init_script("Math.random=()=>.18")
            p.goto(path.resolve().as_uri())
            p.evaluate("document.fonts.ready.then(()=>true)")
            if path in (SITE,BOOK):expect(p.locator("body")).to_have_attribute("data-ready","true")
            return p
        p=page(1280,840,BOOK,1.3)
        p.locator(".ww-book__nav [data-page=papers]").click()
        p.emulate_media(media="print")
        p.wait_for_timeout(130)
        sizes=p.locator(".ww-proof12").evaluate_all("all=>all.map(n=>[n.clientWidth,n.clientHeight,n.scrollWidth,n.scrollHeight])")
        assert len(sizes)==8 and all(791<=a<=796 and 1110<=h<=1122 and r<=a+1 and b<=h+1 for a,h,r,b in sizes),sizes
        p.pdf(path=str(PDF),format="A4",prefer_css_page_size=True,print_background=True,display_header_footer=False)
        p.close()
        print_check()
        subprocess.run(["pdftoppm","-scale-to","870","-png",str(PDF),str(target/"paper")],check=True)
        p=page(1150,950,BOOK,1.4)
        p.locator('[data-entry=case] [data-pass12]').click()
        for key,name in [("wide","one-place-left"),("square","one-place-left-square")]:
            p.locator(f'[data-crop="{key}"]').click()
            expect(p.locator("#card-canvas")).to_have_attribute("data-ready","yes")
            picture=p.locator("#card-canvas").evaluate("n=>n.toDataURL('image/png')")
            raw=base64.b64decode(picture.split(",")[1])
            assert int.from_bytes(raw[16:20],"big")== (1200 if key=="wide" else 1080)
            assert int.from_bytes(raw[20:24],"big")== (630 if key=="wide" else 1080)
            (target/(name+".png")).write_bytes(raw)
            (HERE/(name+".png")).write_bytes(raw)
        p.locator(".ww-book__nav [data-page=desk]").click()
        p.locator("button[data-page=shift]").click()
        p.locator("[data-scene=race]").click()
        p.locator("[data-situation=race]").screenshot(path=target/"state.png")
        p.locator(".ww-book__nav [data-page=manual]").click()
        p.locator("[data-part=button]").click()
        p.locator(".ww-recipe12__main").screenshot(path=target/"part.png")
        p.close()
        for n in range(1,5):
            p=page(390,750,SITE,1.5,True)
            p.evaluate("n=>document.getElementById('mast').dataset.wwCut='n'+n",n)
            p.locator("#open-menu").tap()
            expect(p.locator("#menu")).to_have_attribute("data-phase","open")
            p.mouse.move(3,3)
            p.wait_for_timeout(90)
            p.screenshot(path=str(target/f"n{n}.png"))
            p.close()
        subprocess.run(["node",str(HERE/"boards.mjs"),tmp],check=True)
        for name,w in [("menus",1820),("transfer",1530)]:
            p=page(w,860,target/(name+".html"))
            p.evaluate("Promise.all(Array.from(document.images,i=>i.decode())).then(()=>true)")
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
            p.screenshot(path=HERE/(name+".png"),full_page=True)
            p.close()
        b.close()
        assert not errors,errors


if __name__=="__main__":
    cli=argparse.ArgumentParser()
    cli.add_argument("--check",action="store_true")
    cli.add_argument("--visuals",action="store_true")
    args=cli.parse_args()
    if args.visuals:visuals()
    if args.check:print_check()
    files={PREFIX+name+".html":CIS/f"ww-cis-{src}-12.html" for name,src in DOCS.items()}
    zip_or_check(ONE,{n:p for n,p in files.items() if "Review" in n},args.check)
    zip_or_check(LAB,{n:p for n,p in files.items() if "Menus" in n},args.check)
    files.update({PREFIX+"Papers.pdf":PDF,PREFIX+"Wide.png":HERE/"one-place-left.png",PREFIX+"Square.png":HERE/"one-place-left-square.png"})
    zip_or_check(CORE,files,args.check)
