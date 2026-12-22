"""Validate the extracted release in Chrome and WebKit without a server."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
import base64
import json
from PIL import Image
from playwright.sync_api import sync_playwright

from package import ASSETS, ZIP, NAME, PAGE, ROOT


def check_images():
    spec = json.loads((ASSETS / "manifest.json").read_bytes())["spec"]["icon"]
    icon = ASSETS / "icon"
    with Image.open(ASSETS / spec["ico"]) as ico:
        assert ico.ico.sizes() == {(n, n) for n in spec["favicon_sizes"]}
        for n in spec["favicon_sizes"]:
            with Image.open(icon / f"walking-whale-favicon-{n}.png") as png:
                assert ico.ico.getimage((n, n)).tobytes() == png.tobytes()
    for n in spec["png_sizes"]:
        with Image.open(icon / f"walking-whale-icon-{n}.png") as image:
            assert image.size == (n, n) and image.mode == "RGBA"
            assert image.getchannel("A").getextrema() == (0, 255)
    with Image.open(icon / "walking-whale-icon-1024.png") as regular, \
         Image.open(icon / "walking-whale-icon-pearl-1024.png") as reverse:
        alpha = regular.getchannel("A")
        assert alpha.tobytes() == reverse.getchannel("A").tobytes()
        # Even the outermost antialiased pixels stay inside the actual circle.
        for i, value in enumerate(alpha.getdata()):
            if value:
                assert (i % 1024 - 511.5)**2 + (i // 1024 - 511.5)**2 < 512**2
    palette = json.loads((ROOT / "tokens/tokens.json").read_text(encoding="utf8"))["color"]
    for ground, path in spec["avatars"].items():
        with Image.open(ASSETS / path) as img:
            assert img.size == (1024, 1024)
            assert img.convert("RGBA").getchannel("A").getextrema() == (255, 255)
            assert img.getpixel((0, 0))[:3] == tuple(bytes.fromhex(palette[ground]["$value"][1:]))


def browser_page(browser, width, path, script=True):
    mobile = width < 600
    page = browser.new_page(viewport={"width": width, "height": 852}, is_mobile=mobile, has_touch=mobile,
                            device_scale_factor=2 if width == 390 else 1, java_script_enabled=script,
                            accept_downloads=True, reduced_motion="reduce")
    page.set_default_timeout(6500)
    if browser.browser_type.name == "chromium":
        page.context.set_offline(True)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: errors.append(r.url[:90]) if r.url.startswith("http") else None)
    page.route("http**://**", lambda r: r.abort())
    page.goto(path.as_uri())
    if script:
        page.evaluate("document.fonts.ready.then(()=>true)")
        page.evaluate("Promise.all([...document.images].map(img=>img.decode()))")
    return page


def check_proof(browser):
    p = browser_page(browser, 390, ROOT / "proposals/cis/ww-cis-icons-04.html")
    p.click("#q-pose [data-option=b13]")
    p.click("#advance")
    p.click("#q-detail [data-option=d10]")
    p.click("#advance")
    # Compare the pixels of the actual approved view with those of the shipping
    # SVG in the same rendering engine. Keep every original transform intact.
    source = (ASSETS / "icon/walking-whale-icon-abyss.svg").read_bytes()
    assert p.evaluate("""async data=>{
      const use=document.querySelector('#twins [data-signed]');
      if(use.getAttribute('href')!=='#drawing-b13-d10')return false;
      function expand(node){
        const copy=node.cloneNode(true);
        copy.removeAttribute('id');
        for(const u of copy.querySelectorAll('use')){
          u.replaceWith(expand(document.querySelector(u.getAttribute('href'))));
        }
        return copy;
      }
      const ink=expand(document.querySelector(use.getAttribute('href')));
      // Detached currentColor defaults to black. Retain the proof's actual ink.
      ink.setAttribute("color",getComputedStyle(use).color);
      const raw=new XMLSerializer().serializeToString(ink);
      const svg='<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">'+raw+'</svg>';
      const a=new Image(),b=new Image();
      a.src="data:image/svg+xml,"+encodeURIComponent(svg);
      b.src="data:image/svg+xml;base64,"+data;
      await Promise.all([a.decode(),b.decode()]);
      const c=document.createElement("canvas");
      const ctx=c.getContext("2d",{willReadFrequently:true});
      for(const n of [16,32,64,512]){
        c.width=c.height=n;
        const rgba=im=>{ctx.clearRect(0,0,n,n);ctx.drawImage(im,0,0,n,n);return ctx.getImageData(0,0,n,n).data;};
        const lhs=rgba(a),rhs=rgba(b);
        if(!rhs.some((v,i)=>i%4===3&&v>100))return false;
        for(let i=0;i<rhs.length;i++)if(lhs[i]!==rhs[i])return false;
      }
      return true;
    }""", base64.b64encode(source).decode()), "Proof rendering changed"
    p.close()


def check_page(browser, width, directory, script=True):
    p = browser_page(browser, width, directory / "index.html", script)
    assert p.locator("#square").is_visible() and p.locator("#round").is_hidden()
    assert p.locator("#switch").is_visible() == script
    assert p.locator("a[download]").count() == 18
    assert p.evaluate("document.documentElement.scrollWidth===innerWidth")
    for row in p.locator(".ww-plates__family").all():
        assert row.locator("img,svg").evaluate_all("ns=>ns.map(n=>n.getBoundingClientRect().width)")==[64,32,16]
    if script:
        key = p.locator("[data-val=round]")
        if width < 600:
            key.tap()
        else:
            key.press("Enter")
        assert key.get_attribute("aria-pressed") == "true"
        assert p.locator("#round").is_visible() and p.locator("#square").is_hidden()
        with TemporaryDirectory() as tmp:
            shot = Path(tmp) / "circle.png"
            p.locator("#round").screenshot(path=shot)
            with Image.open(shot) as frame:
                # Margins and clipped corners show stock on both sides, not ink.
                x, y = frame.size
                color = frame.getpixel((x // 2, y // 2))
                assert frame.getpixel((int(.465*x), int(.078*y))) == color
                assert frame.getpixel((int(.535*x), int(.078*y))) == color
                assert frame.getpixel((int(.75*x), int(.17*y))) != color
        p.locator("[data-val=square]").click()
        assert p.locator("#square").is_visible()
        targets = p.locator("a[download]").all()
        for a in targets if width == 1280 else targets[:2]:
            name = a.get_attribute("download")
            # Pace real clicks so Chromium does not throttle a burst of downloads.
            p.wait_for_timeout(210)
            with p.expect_download() as dl:
                a.click()
            result = dl.value
            assert result.suggested_filename == name
            assert result.path().read_bytes() == (directory / "assets/icon" / name).read_bytes()
    p.close()


if __name__ == "__main__":
    check_images()
    errors = []
    with TemporaryDirectory() as tmp, ZipFile(ZIP) as archive, sync_playwright() as pw:
        base = Path(tmp).resolve()
        assert all((base / n).resolve().is_relative_to(base) for n in archive.namelist())
        archive.extractall(base)
        folder = base / NAME
        assert (folder / "index.html").read_bytes() == PAGE.read_bytes()
        for engine in ("chrome", "webkit"):
            b = pw.webkit.launch() if engine == "webkit" else pw.chromium.launch(channel="chrome")
            check_proof(b)
            check_page(b, 320, folder, False)
            for width in (390, 1280):
                check_page(b, width, folder)
            b.close()
            assert not errors, errors
            print(engine, "proof pixels, square and circular crops, native sizes and offline downloads passed")
