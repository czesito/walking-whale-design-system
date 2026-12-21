"""Optional offline PNG and MP4 export for the digital specimen.

Requires Python 3.10+, Playwright with Chromium (or --channel chrome), and
ffmpeg with libx264 for video. No server is started. Rebuild the HTML first.
"""
import argparse
from pathlib import Path
from subprocess import Popen, PIPE
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
MOTION = HERE / "motion"
SITE = HERE.parent / "ww-cis-digital-v1.html"
SIGNATURE = MOTION / "Walking-Whale-Signature.html"
FPS = 30


def local_page(browser, source, width, height, scale=1, animated=False):
    page = browser.new_page(
        viewport=dict(width=width, height=height),
        device_scale_factor=scale,
        is_mobile=width < 768, has_touch=width < 768,
        reduced_motion="no-preference" if animated else "reduce",
    )
    page.route("http**://**", lambda r: r.abort())
    if animated:
        page.clock.install(time=1700000000)
        page.clock.pause_at(1700000002)
    page.goto(source.resolve().as_uri(), wait_until="load")
    page.evaluate("document.fonts.ready")
    page.evaluate("Promise.all(Array.from(document.images, im => im.decode()))")
    return page


def stills(browser, source):
    target = HERE / "sharing"
    target.mkdir(exist_ok=True)
    for proof in sorted(source.glob("*x*.html")):
        width, height = map(int, proof.stem.rsplit("-", 1)[1].split("x"))
        page = local_page(browser, proof, width, height)
        assert page.evaluate("document.fonts.size") == 7
        assert page.evaluate("[...document.fonts].every(f=>f.status==='loaded')")
        page.screenshot(path=target / (proof.stem + ".png"))
        page.close()
        print(proof.stem, flush=True)


def review_stills(browser):
    target = HERE / "review" / "proofs"
    target.mkdir(exist_ok=True, parents=True)

    def photo(element, name):
        element.screenshot(type="jpeg", quality=91, path=target / (name + ".jpg"))

    page = local_page(browser, SITE, 1100, 740)
    bar = page.locator(".ww-waterline").bounding_box()
    crop = dict(x=0, y=0, width=1100, height=int(bar["y"]+bar["height"]))
    page.screenshot(clip=crop,type="jpeg",quality=92,path=target / "open.jpg")
    for i in range(3):
        page.locator("[data-picker] button").nth(i).click()
        photo(page.locator("[data-project]").nth(i).locator(".ww-folio__print"),"print-"+str(i))
    page.locator("[data-picker] button").first.click()
    photo(page.locator("#work"),"collection")
    page.close()
    page = local_page(browser, SITE, 1100, 740, animated=True)
    page.screenshot(clip=crop,type="jpeg",quality=92,path=target / "tide.jpg")
    page.close()
    page=local_page(browser,SIGNATURE,1024,576)
    photo(page,"signature")
    page.close()

    # Render the two sizes as separate thumbnail proofs.
    for source in (HERE / "sharing").glob("*.png"):
        page=browser.new_page(viewport=dict(width=720,height=720))
        page.goto(source.resolve().as_uri())
        page.evaluate("""() => {
          const img = document.querySelector('img');
          img.removeAttribute('style');
          img.style.width = img.naturalWidth === 1080 ? '570px' : '720px';
          img.style.height = 'auto';
          img.style.maxWidth = 'none';
        }""")
        photo(page.locator("img"),source.stem)
        page.close()


def record(browser, name, source, width, height, scale, seconds):
    """Advance the same site clock used by the interactive file at 30 fps."""
    page = local_page(browser, source, width, height, scale, animated=True)
    target = MOTION / ("Walking-Whale-" + name + ".mp4")
    encoder = Popen([
        "ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y",
        "-f", "image2pipe", "-framerate", str(FPS), "-vcodec", "png", "-i", "-",
        "-an", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-c:v", "libx264", "-threads", "4", "-crf", "16", "-preset", "medium",
        "-movflags", "+faststart", str(target)
    ], stdin=PIPE)
    last, index, still = 0, -1, None
    if source == SITE:
        work_y = page.locator("#work").bounding_box()["y"]
    try:
        for n in range(round(seconds*FPS)):
            ms = round(n*1000/FPS)
            if n:
                page.clock.fast_forward(ms-last)
            last = ms
            moving = ms <= (3850 if source == SITE else 1920)
            if source == SITE and ms >= 4750:
                t = min((ms-4750)/820, 1.0)
                if ms < 5650:
                    page.evaluate("y => scrollTo(0,y)", round(work_y*t*t*(3-2*t)))
                    moving = True
                if ms >= 5330:
                    # Turn the actual pages. Pin the CSS line-drawing animation
                    # to video time so a slow machine never skips a frame.
                    requested = min(2, (ms-5330)//2350)
                    if requested != index:
                        index = requested
                        page.locator("[data-picker] button").nth(index).evaluate("button=>button.click()")
                    elapsed = ms - 5330 - 2350*index
                    if elapsed < 1500:
                        page.evaluate("""t => {
                          const sheet=document.querySelector('[data-project][aria-hidden="false"]');
                          for (const a of sheet.getAnimations({subtree:true})) {
                            a.pause();
                            a.currentTime = t;
                          }
                        }""", elapsed)
                        moving = True
            if moving or still is None:
                still = page.screenshot()
            encoder.stdin.write(still)
    finally:
        encoder.stdin.close()
        result = encoder.wait()
        page.close()
    if result:
        raise RuntimeError("Video encoding failed")
    print(target.name, target.stat().st_size, flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--share", type=Path, help="directory passed to build.mjs --share")
    parser.add_argument("--channel", help="installed browser channel")
    parser.add_argument("--review", action="store_true", help="HTML survey thumbnails")
    parser.add_argument("--motion", nargs="+", choices=["Mobile", "Desktop", "Signature"])
    args = parser.parse_args()
    if not (args.motion or args.share or args.review):
        parser.error("Select --motion, --share and/or --review")
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True, channel=args.channel)
        if args.share:
            stills(browser, args.share)
        if args.review:
            review_stills(browser)
        output = {
            "Signature": (SIGNATURE, 1920, 1080, 1, 3.0),
            "Mobile": (SITE, 390, 844, 2, 12.5),
            "Desktop": (SITE, 1440, 810, 1, 12.5),
        }
        for variant in args.motion or []:
            record(browser, variant, *output[variant])
        browser.close()
