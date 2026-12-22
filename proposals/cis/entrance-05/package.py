"""Rebuild the three paired plates or package one byte-identical HTML file."""
import argparse
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

HERE = Path(__file__).resolve().parent
DOC = HERE.parent / "ww-cis-entrance-05.html"
NAME = "Walking-Whale-Chat-05.html"
ARCHIVE = DOC.with_suffix(".zip")


def build(*args):
    run(["node", str(HERE / "build.mjs"), *args], check=True)


def archive(check):
    build("--check")
    raw = DOC.read_bytes()
    if not check:
        with ZipFile(ARCHIVE, "w") as out:
            f = ZipInfo(NAME, (2026, 12, 23, 0, 0, 0))
            f.create_system = 3
            f.external_attr = 0o100644 << 16
            out.writestr(f, raw, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(ARCHIVE) as z:
        assert z.namelist() == [NAME] and z.testzip() is None and z.read(NAME) == raw
    print(NAME, len(raw), "bytes, ZIP verified", ARCHIVE.stat().st_size)


def plates():
    from playwright.sync_api import sync_playwright
    files = HERE / "print"
    files.mkdir(exist_ok=True)
    build("--draft")
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        page = browser.new_page(viewport=dict(width=390, height=844), device_scale_factor=2,
                                has_touch=True, is_mobile=True, reduced_motion="reduce")
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.context.set_offline(True)
        # Compare the very same fictitious prompt on all six plates.
        page.add_init_script("Math.random=()=>.01")
        page.goto(DOC.as_uri())
        page.wait_for_function("document.body.dataset.ready==='true'")
        loc = page.locator
        for k in "abc":
            loc('[data-preview="'+k+'"]').click()
            loc("#fresh").click()
            before, after = [str(Path(tmp) / f"{k}-{idx}.png") for idx in (0, 1)]
            loc("#stage").screenshot(path=before)
            loc("#replay").click()
            page.wait_for_timeout(140)
            assert loc("#history [data-by=visitor]").count() == 1
            assert "booking" in loc("#history").inner_text()
            loc("#stage").screenshot(path=after)
            run(["ffmpeg", "-loglevel", "error", "-y", "-i", before, "-i", after,
                 "-filter_complex", "hstack=inputs=2,scale=1100:-2:flags=lanczos",
                 "-frames:v", "1", "-c:v", "libwebp", "-quality", "91", str(files/(k+"-pair.webp"))], check=True)
        browser.close()
        assert not errors, errors
    build()


def overview():
    from playwright.sync_api import sync_playwright
    with TemporaryDirectory() as dest, sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        page = browser.new_page(viewport=dict(width=1250,height=902),reduced_motion="reduce")
        page.context.set_offline(True)
        page.add_init_script("Math.random=()=>.01")
        errors = []
        page.on("pageerror",lambda error:errors.append(str(error)))
        page.goto(DOC.as_uri())
        loc=page.locator
        loc('body[data-ready=true]').wait_for(state="attached")
        for k in "abc":
            loc('[data-preview="'+k+'"]').click()
            loc("#fresh").click()
            loc("#stage").screenshot(path=str(Path(dest)/(k+"0.png")))
            loc("#replay").click()
            loc("#fold").focus()
            page.evaluate("document.activeElement.blur()")
            loc("#stage").screenshot(path=str(Path(dest)/(k+"1.png")))
        run(["node",str(HERE/"overview.mjs"),dest],check=True)
        page.set_viewport_size(dict(width=1480,height=900))
        page.goto((Path(dest)/"overview.html").as_uri())
        page.evaluate("document.fonts.ready.then(()=>true)")
        page.screenshot(path=str(HERE/"overview.png"),full_page=True)
        browser.close()
        assert not errors, errors


if __name__ == "__main__":
    flags = argparse.ArgumentParser()
    flags.add_argument("--preview", action="store_true")
    flags.add_argument("--check", action="store_true")
    flags.add_argument("--overview", action="store_true")
    args = flags.parse_args()
    if args.preview:
        plates()
    if args.overview:
        overview()
    archive(args.check)
