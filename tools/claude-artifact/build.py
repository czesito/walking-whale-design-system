"""Build the files of the claude.ai Design System artifact from this repository (DR-003: the artifact is a channel).

    python3 tools/claude-artifact/build.py <out-dir>

Writes <out-dir>/project/… in the layout the Design System artifact type expects. Local logo previews use the
current SVGs. Only registered uploads are listed in BLOBS. Publish the folder with the Artifact tool
(root = <out-dir>, file_path = <out-dir>/project/design-system.json, files = every other path).
"""
import base64, json, os, re, datetime, shutil, subprocess, sys
from pathlib import Path
HERE = os.path.dirname(os.path.abspath(__file__))
R = os.path.normpath(os.path.join(HERE, "..", ".."))
OUT = os.path.join(sys.argv[1], "project")
# Only pin a commit from this exact checkout. An unpacked source archive
# can be inside a different Git project and must never inherit its ref.
SHA = (subprocess.check_output(["git", "-C", R, "rev-parse", "HEAD"], text=True).strip()
       if (Path(R) / ".git").exists() else "main")
GH = f"https://github.com/czesito/walking-whale-design-system/blob/{SHA}/"
VERSION = json.load(open(os.path.join(R, "package.json"), encoding="utf-8"))["version"]
NOW = datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
FONTS = "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@400;500;600;700&family=Libre+Baskerville:ital,wght@0,400;0,600;1,400&family=Marcellus&family=Noto+Sans+TC:wght@400;500;600;700&family=Noto+Serif+TC:wght@400;500;600;700&display=swap"

# DR-021 and DR-025. Never resolve new artwork through a superseded upload.
LOGOS = (
    "wordmark/walking-whale-wordmark-stacked-abyss.svg",
    "wordmark/walking-whale-wordmark-stacked-pearl.svg",
    "wordmark/walking-whale-wordmark-stacked-black.svg",
    "mark/walking-whale-mark-abyss.svg",
    "mark/walking-whale-mark-pearl.svg",
    "mark/walking-whale-mark-bone.svg",
    "mark/walking-whale-navigation-abyss.svg",
    "mark/walking-whale-navigation-pearl.svg",
    "icon/walking-whale-icon-abyss.svg",
    "icon/walking-whale-icon-pearl.svg",
)
BLOBS = {}

if os.path.isdir(OUT): shutil.rmtree(OUT)
os.makedirs(OUT)
def w(path, text):
    p = os.path.join(OUT, path); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w", encoding="utf-8").write(text)

# ---------------- tokens.json
T = json.load(open(f"{R}/tokens/tokens.json", encoding="utf-8"))
ZH = json.load(open(f"{R}/tokens/lang-zh.json", encoding="utf-8"))
def leaves(o, path=()):
    for k, v in o.items():
        if k.startswith("$"): continue
        if isinstance(v, dict) and "$value" in v: yield path + (k,), v
        elif isinstance(v, dict): yield from leaves(v, path + (k,))
name = lambda p: "ww-" + "-".join(p)
USAGE_FALLBACK = {
 "color.status.success": "Success text and icons on light grounds and on ww-color-status-success-wash.",
 "color.status.warning": "Warning text on light grounds and on ww-color-status-warning-wash.",
 "color.status.danger": "Danger and error text on light grounds and on ww-color-status-danger-wash.",
 "color.status.info": "Info text on light grounds and on ww-color-status-info-wash.",
 "color.status.success-wash": "Background of success badges and callouts.",
 "color.status.warning-wash": "Background of warning badges and callouts.",
 "color.status.danger-wash": "Background of danger badges and callouts.",
 "color.status.info-wash": "Background of info badges and callouts.",
 "color.chart.1": "First chart series.", "color.chart.2": "Second chart series.", "color.chart.3": "Third chart series.", "color.chart.4": "Fourth chart series.",
 "color.background.page": "Page ground (Pearl).", "color.background.card": "Cards, tables and inputs (White).",
 "color.background.wash": "Alternate section wash (ww-section--wash) and code blocks.", "color.background.warm": "Editorial panels, footer and plates (ww-section--warm).",
 "color.background.deep": "Abyss sections (ww-on-dark) and toasts.", "color.background.deep-raised": "Raised surfaces and hover states on Abyss.",
 "color.chart.other": "Remaining chart series grouped as other.", "color.chart.grid": "Chart gridlines.", "color.chart.label": "Chart labels and axis text.",
}
def alias(v):
    m = re.fullmatch(r"\{([^}]+)\}", v)
    return "{" + name(tuple(m.group(1).split("."))) + "}" if m else v.lower()
colors = []
for p, t in leaves(T["color"]):
    key = "color." + ".".join(p)
    colors.append({"name": name(("color",) + p), "value": alias(t["$value"]), "usage": t.get("$description") or USAGE_FALLBACK.get(key, "")})
SPACE_USE = {"1": "Between an icon and its text; the tightest padding.", "2": "Between a label and its field; between list items.", "3": "Between a kicker and its heading; small groups.", "4": "Minimum side gutter on phones; paragraphs inside cards.", "5": "Card padding and grid gaps.", "6": "Large blocks inside a section.", "7": "Between a section opener and its content.", "8": "Maximum side gutter on desktop; between two columns.", "9": "Between large blocks.", "10": "Above the hero."}
spacing = [{"name": name(("space", k)), "value": t["$value"], "usage": SPACE_USE[k]} for (k,), t in leaves(T["space"])]
radius = [{"name": name(("radius",) + p), "value": t["$value"], "usage": t.get("$description", "")} for p, t in leaves(T["radius"])]
def shadow(v): return f'{v["offsetX"]} {v["offsetY"]} {v["blur"]} {v["spread"]} {v["color"].lower()}'
SH_USE = {"sm": "Reserved. Cards have no shadows.", "md": "Toast.", "lg": "Drawer."}
shadows = [{"name": name(("shadow", k)), "value": shadow(t["$value"]), "usage": SH_USE[k]} for (k,), t in leaves(T["shadow"])]
LAYOUT_USE = {"measure-body": "Maximum line length of running text; 34em under Chinese (about 34 characters).", "container": "Maximum width of a page (ww-container).", "container-narrow": "Articles and forms (ww-container--narrow).", "section-gap": "Vertical padding of a section (ww-section)."}
layout = [{"name": name(("layout", k)), "value": t["$value"], "usage": LAYOUT_USE.get(k, t.get("$description", ""))} for (k,), t in leaves(T["layout"])]
durations = [{"name": name(("motion", "duration", k)), "value": t["$value"], "usage": t.get("$description","")} for k,t in T["motion"]["duration"].items() if "$value" in t]
easing = [{"name": "ww-motion-"+key,
           "value": "cubic-bezier("+", ".join(map(str, T["motion"][key]["$value"]))+")",
           "usage": use}
          for key, use in [("settling", "Release the pressed stroke."), ("sheet", "Chapter navigation."), ("ease", "Standard transition curve.")]]
easing.append({"name": "ww-motion-distance-rise", "value": T["motion"]["distance"]["rise"]["$value"], "usage": "How far a section rises as it fades in."})
def stack(v): return ", ".join(f'"{f}"' if " " in f else f for f in v)
fam = {k: stack(t["$value"]) for (k,), t in leaves(T["font"]["family"]) if isinstance(t["$value"], list)}
zfam = {k: stack(t["$value"]) for (k,), t in leaves(ZH["font"]["family"]) if isinstance(t.get("$value"), list)}
families = {"display": fam["display"], "body": fam["body"], "ui": fam["ui"], "mono": fam["mono"],
            "reading-display": stack(T["reading"]["family"]["display"]["$value"]),
            "hant-title": stack(T["hant"]["family"]["title"]["$value"]),
            "reading-body": stack(T["reading"]["family"]["body"]["$value"]),
            "display-zh": zfam.get("display", fam["display"]), "body-zh": zfam.get("body", fam["body"]), "ui-zh": zfam.get("ui", fam["ui"])}
EN_HERO = "We work with people before we work on systems"
ZH_HERO = "先與人同行，再著手系統"
def role(key, sample, usage, zh=False):
    # The preview shows the wide size. Usage keeps the exact fluid range.
    size=ZH["font"].get("size",{}).get(key, T["font"]["size"][key])["$value"] if zh else T["font"]["size"][key]["$value"]
    family="ui" if key in ("ui","sm","kicker") else "body" if key in ("lede","body","h4") else "display"
    leading="display" if key=="hero" else "heading" if key in ("h1","h2","h3") else "body" if key=="h4" else "ui" if family=="ui" else key
    space="kicker" if key=="kicker" else "body" if key=="lede" else leading
    weight="semibold" if key=="h4" else "heading" if key=="h3" else "display" if family=="display" else "medium" if key in ("ui","kicker") else "regular"
    def value(group,k):
        data=T
        overlay=ZH if zh else {}
        for part in group.split("."):
            data=data[part]
            overlay=overlay.get(part,{})
        return overlay.get(k,data[k])["$value"]
    fluid=size.startswith("clamp(")
    return {"name": key+("-zh" if zh else ""), "family": family+"-zh" if zh else ("mono" if key=="kicker" else family),
            "fontSize":size.rsplit(",",1)[-1].strip(" )") if fluid else size,
            "fontWeight":value("font.weight",weight), "lineHeight":value("line-height",leading),
            "letterSpacing":value("letter-spacing",space), "sample":sample,
            "usage":usage+(" Fluid size: "+size+"." if fluid else "")}

groups = [
 {"name": "Reading titles", "family": "reading-display", "styles": [
   {"name": "reading-h1", "fontSize": "3rem", "lineHeight": 1.18, "letterSpacing": "0em", "fontWeight": 400, "sample": "What we notice", "usage": T["reading"]["size"]["h1"]["$value"]}]},
 {"name": "Reading text", "family": "reading-body", "styles": [
   {"name": "reading-body", "fontSize": T["font"]["size"]["body"]["$value"], "lineHeight": 1.62, "letterSpacing": "0em", "fontWeight": 400, "sample": "We start with a question.", "usage": "English reading on a 52 ch measure."}]},
 {"name": "Display", "family": "display", "styles": [
   role("hero",EN_HERO,"One opening statement."),
   role("h1","Why we talk about process first","Page titles."),
   role("h2","The face you show","Section headings."),
   role("h3","Meet, understand, shape","Subsections.")]},
 {"name": "Text", "family": "body", "styles": [
   role("h4","The systems you run on","Run-in title in the text face."),
   role("lede","Walking Whale is a selective systems partner.","Opening paragraph."),
   role("body","Show us something you do in seconds that took years to learn.","Running text up to 52 ch.")]},
 {"name": "Interface", "family": "ui", "styles": [
   role("ui","Start a conversation","Buttons, navigation and controls."),
   role("sm","Helper text","Field hints and short labels.")]},
 {"name": "Mono", "family": "mono", "styles": [
   role("kicker","No. 01 WHAT WE DO","General section label."),
   {"name":"mono","fontSize":T["font"]["size"]["sm"]["$value"],"lineHeight":T["line-height"]["ui"]["$value"],"fontWeight":400,"sample":"No. 01 · 2026-10-07 · 03 / 07","usage":"Numbers and dates."}]},
 {"name": "Traditional Chinese web titles", "family": "hant-title", "styles": [
   {"name": "hant-title", "fontSize": T["hant"]["size"]["title"]["$value"].rsplit(",",1)[-1].strip(" )"),
    "lineHeight": T["hant"]["line"]["title"]["$value"], "letterSpacing": T["hant"]["spacing"]["title"]["$value"],
    "fontWeight": 500, "sample": "按下確認之前", "usage": "ww-hant__title with css/hant-fonts.css."}]},
 {"name": "Chinese", "family": "display-zh", "styles": [
   role("hero",ZH_HERO,"Opening statement under :lang(zh).",True),
   role("h2","對外的門面，對內的系統","Section headings under :lang(zh).",True),
   role("h3","相識、理解、成形","Subsections.",True),
   role("body","讓我們陪您看一次，從哪一步開始需要多問一句。","Chinese text up to 34 em.",True),
   role("ui","開始對話","Interface text.",True),
   role("kicker","我們做什麼","Section label.",True)]},
]
tokens = {"name": "Walking Whale", "version": 1,
  "meta": {"source": "github", "repo": "czesito/walking-whale-design-system", "ref": SHA, "paths": {"tokens": ["tokens/tokens.json", "tokens/lang-zh.json"], "assets": ["assets/"], "docs": ["SKILL.md", "content/", "foundations/", "components/", "patterns/", "slides/"]}, "synced": NOW[:10]},
  "color": {"themes": [{"id": "light", "name": "Light"}], "tokens": colors},
  "type": {"fonts": [], "families": families, "groups": groups},
  "spacing": {"tokens": spacing}, "radius": {"tokens": radius},
  "shadow": {"note": "Only floating surfaces cast shadows.", "tokens": shadows},
  "layout": {"tokens": layout}, "duration": {"tokens": durations}, "easing": {"tokens": easing}}
w("tokens.json", json.dumps(tokens, ensure_ascii=False, indent=2) + "\n")

# ---------------- bundle.css: the system's own stylesheet, verbatim
w("components/bundle.css", open(f"{R}/dist/ww.css", encoding="utf-8").read())

# ---------------- components and patterns
NAMES = {"chapter-nav": "ChapterNav", "story-switch": "StorySwitch", "project-meta": "ProjectMeta",
 "layout": "Layout", "type": "Type", "logo": "Logo", "kicker": "Kicker", "rule-accent": "RuleAccent", "motion": "Motion", "layers": "Layers",
 "button": "Button", "card": "Card", "chip": "Chip", "status-badge": "StatusBadge", "pull-quote": "PullQuote", "callout": "Callout", "tldr": "Tldr",
 "stat": "Stat", "table": "Table", "code": "Code", "figure": "Figure", "prose": "Prose", "toc": "Toc", "article-list": "ArticleList", "filter": "Filter",
 "form": "Form", "loading": "Loading", "empty": "EmptyState", "error": "ErrorState", "toast": "Toast", "topbar": "Topbar", "drawer": "Drawer", "footer": "Footer",
 "hero": "Hero", "waterline": "Waterline", "folio": "Folio", "plate": "Plate", "section-opener": "SectionOpener", "services": "Services", "steps": "Steps", "case-list": "CaseList", "team": "Team", "cta": "Cta", "contact": "Contact"}
GROUP = {"chapter-nav": "Page frame", "story-switch": "Article", "project-meta": "Content",
 **{k: "Foundations" for k in ["layout", "type", "motion"]}, **{k: "Brand" for k in ["logo", "kicker", "rule-accent", "layers"]}, "button": "Actions",
 **{k: "Content" for k in ["card", "chip", "status-badge", "pull-quote", "callout", "tldr", "stat", "table", "code", "figure"]},
 **{k: "Article" for k in ["prose", "toc", "article-list", "filter"]}, "form": "Forms", **{k: "Feedback" for k in ["loading", "empty", "error", "toast"]},
 **{k: "Page frame" for k in ["topbar", "drawer", "footer"]}}
HEIGHT = {"chapter-nav": 310, "story-switch": 480, "project-meta": 160,
 "layout": 520, "type": 520, "logo": 360, "kicker": 220, "rule-accent": 200, "motion": 420, "layers": 520, "button": 360, "card": 300, "chip": 140,
 "status-badge": 100, "pull-quote": 260, "callout": 360, "tldr": 240, "stat": 220, "table": 320, "code": 260, "figure": 900, "prose": 640, "toc": 260,
 "article-list": 480, "filter": 120, "form": 980, "loading": 220, "empty": 260, "error": 260, "toast": 160, "topbar": 120, "drawer": 560, "footer": 320,
 "hero": 560, "waterline": 600, "folio": 480, "plate": 480, "section-opener": 420, "services": 420, "steps": 360, "case-list": 560, "team": 520, "cta": 300, "contact": 560}

def blobify(html):
    def rep(m):
        rel = m.group(1)
        if rel in LOGOS:
            svg = (Path(R) / "assets" / rel).read_bytes()
            return "data:image/svg+xml;base64," + base64.b64encode(svg).decode("ascii")
        if rel not in BLOBS:
            raise SystemExit(f"no upload for {rel}")
        return f"/_blob/{BLOBS[rel][0]}"
    return re.sub(r"\.\./\.\./assets/([\w./-]+\.svg)", rep, html)

def hant_title_font():
    # Traditional Chinese samples embed the shared title range and
    # its OFL notice without changing the shared bundle or any uploaded asset.
    base = Path(R) / "assets/fonts/hant"
    css = (Path(R) / "css/hant-fonts.css").read_text(encoding="utf8").split("}",1)[0]+"}"
    name = "GenRyuMin2TW-M-primary.woff2"
    src = "../assets/fonts/hant/"+name
    assert src in css
    data = base64.b64encode((base / name).read_bytes()).decode("ascii")
    css = css.replace(src,"data:font/woff2;base64,"+data)
    css += "\n/* "+(base/"GenRyuMin2TW-OFL.txt").read_text(encoding="utf8")+" */"
    return '<link rel="stylesheet" href="data:text/css;base64,'+base64.b64encode(css.encode()).decode()+'">\n'

def zh_part(html):
    if "<!-- sample-zh -->" in html:
        return html.split("<!-- sample-zh -->", 1)[1].split("<!-- end-sample -->", 1)[0].strip()
    a = html.index('<p class="ww-lang-label">zh-Hant</p>') + len('<p class="ww-lang-label">zh-Hant</p>')
    # Keep the language-specific wrappers when a sample opts in to type
    # or control styles. Other sections in the same example can be nested.
    lang_section = re.compile(r'<section class="ww-stack(?P<extras>[^"]*)" lang="(?P<lang>zh-Hant|en)">')
    first = next(m for m in lang_section.finditer(html, 0, a) if m["lang"] == "zh-Hant")
    b = next(m.start() for m in lang_section.finditer(html, a) if m["lang"] == "en")
    part = html[a:b].rstrip()
    assert part.endswith("</section>")
    part = part.removesuffix("</section>").strip()
    opt_in = first["extras"].strip()
    return f'<div class="{opt_in}">\n{part}\n</div>' if opt_in else part

def relink(md, src_path):
    base = os.path.dirname(src_path)
    def rep(m):
        text, href = m.group(1), m.group(2)
        if re.match(r"^(https?:|mailto:|#)", href): return m.group(0)
        path, _, frag = href.partition("#")
        target = Path(os.path.normpath(os.path.join(base, path))).as_posix() if path else src_path
        return f"[{text}]({GH}{target}{('#' + frag) if frag else ''})"
    return re.sub(r"\[([^\]]*)\]\(([^)\s]+)\)", rep, md)

for dir_ in ["components", "patterns"]:
    for item in json.load(open(f"{R}/{dir_}/index.json", encoding="utf-8"))["items"]:
        n = item["name"]; comp = NAMES[n]
        src = open(f"{R}/{dir_}/{n}/{n}.html", encoding="utf-8").read()
        # The plate is the single-language DR-023 example. Its article sets lang="en".
        if n == "plate":
            body = src.split('<main class="ww-container ww-section">', 1)[1].split("</main>", 1)[0].strip()
        else:
            body = zh_part(src)
        body = blobify(body)
        group = "Patterns" if dir_ == "patterns" else GROUP[n]
        preview = (f'<!-- @dsCard group="{group}" height={HEIGHT[n]} subtitle="{item["zh"]}" -->\n'
                   f'<link rel="stylesheet" href="{FONTS}">\n'
                   f'<main class="ww-container ww-section ww-stack ww-stack--lg" lang="zh-Hant">\n{body}\n</main>\n')
        if "ww-hant" in body:
            preview = preview.replace("<main ",hant_title_font()+"<main ",1)
        w(f"components/{comp}/preview.html", preview)
        prompt = open(f"{R}/{dir_}/{n}/{n}.prompt.md", encoding="utf-8").read().split("\n", 1)[1].lstrip()
        readme = (f"# {comp}\n\n{item['use']}。\n\n"
                  f"英文範例與完整的中英對照見 repo 的 `{dir_}/{n}/{n}.html`；樣式在 `components/bundle.css`（即 repo 的 `dist/ww.css`）。\n\n{prompt}")
        w(f"components/{comp}/README.md", relink(readme, f"{dir_}/{n}/{n}.prompt.md"))

# ---------------- brand book sections from the repo docs, links pointed at GitHub
SECTIONS = [("01-brand.md", "content/brand.md"), ("02-services.md", "content/services.md"), ("03-voice.md", "content/voice.md"),
  ("04-writing-zh-tw.md", "content/zh-tw.md"), ("05-writing-en.md", "content/en.md"), ("06-color.md", "foundations/color.md"),
  ("07-color-contrast.md", "foundations/color-contrast.md"), ("08-typography.md", "foundations/typography.md"), ("09-space.md", "foundations/space.md"),
  ("10-motion.md", "foundations/motion.md"), ("11-accessibility.md", "foundations/accessibility.md"), ("12-logo.md", "foundations/logo.md"),
  ("13-applications.md", "foundations/applications.md"), ("15-visual-language.md", "foundations/visual-language.md"),
  ("16-graphics.md", "foundations/graphics.md")]
for dst, src in SECTIONS:
    md = open(f"{R}/{src}", encoding="utf-8").read()
    md = re.sub(r"^<!--.*?-->\s*", "", md, flags=re.S)
    if src == "foundations/logo.md":
        md = md.replace('"../assets/wordmark/', '"assets/Logos/')
        md = md.replace('"../assets/icon/', '"assets/Logos/')
    w(dst, relink(md, src))

# Slides (DR-019): not in bundle.css. The section points at the self-contained sample decks in the repo.
RAW = f"https://raw.githubusercontent.com/czesito/walking-whale-design-system/{SHA}/"
deck_doc = open(f"{R}/slides/deck/deck.prompt.md", encoding="utf-8").read().split("\n", 1)[1].lstrip()
rows = "\n".join(f"| `{i['name']}` | {i['zh']} {i['en']} | {i['use']} |" for i in json.load(open(f"{R}/slides/index.json", encoding="utf-8"))["items"])
w("14-slides.md", relink(f"""# 簡報

3:2 簡報是另一套版型與執行時（[簡報規範]({GH}slides/deck/deck.prompt.md)），樣式在 repo 的 `dist/ww-deck.css`，不在 `components/bundle.css` 裡。

做簡報時，從範例簡報複製：[中文]({RAW}dist/deck-zh.html)、[英文]({RAW}dist/deck-en.html)。樣式、程式與標誌都已內嵌，只換 `slides:start` 與 `slides:end` 之間的頁面。

| 名稱 | 版型 | 何時用 |
|---|---|---|
{rows}

## 引擎

{deck_doc}""", "slides/deck/deck.prompt.md"))

# ---------------- assets README
w("assets/Logos/README.md", """# Logos

每個檔案都是單色的 SVG，顏色寫在檔名裡；`<img>` 不會繼承文字顏色，所以要依底色選檔。

| 檔案 | 墨色 | 用在哪裡 |
|---|---|---|
| walking-whale-wordmark-stacked-abyss.svg | Abyss | 頁首、頁尾、封面與提案，淺色底 |
| walking-whale-wordmark-stacked-pearl.svg | Pearl | 深藍底 |
| walking-whale-wordmark-stacked-black.svg | 純黑 | 報價單與合約 |
| walking-whale-navigation-abyss.svg | Abyss | 已完整署名時用於重複導覽的回頂連結 |
| walking-whale-navigation-pearl.svg | Pearl | 深色底的回頂連結 |
| walking-whale-mark-abyss.svg | Abyss | 舊文件引用 |
| walking-whale-mark-pearl.svg | Pearl | 舊文件引用 |
| walking-whale-mark-bone.svg | Bone（ww-color-bone） | 舊文件引用 |
| walking-whale-icon-abyss.svg | Abyss | B13 × D10 頭像和分頁小圖，淺色底 |
| walking-whale-icon-pearl.svg | Pearl | B13 × D10 頭像和分頁小圖，深藍底 |

- 完整英文標誌最小寬 160 px，四周各留半個骨架高。
- 頭像與 16 px 分頁共用同一款小圖，請等比例保留整張方形畫布與捲尾留白。
""")

for rel in LOGOS:
    shutil.copyfile(Path(R) / "assets" / rel, Path(OUT) / "assets" / "Logos" / Path(rel).name)

# ---------------- README (brand book)
readme = open(os.path.join(HERE, "readme.template.md"), encoding="utf-8").read()
w("README.md", readme.replace("{{SHA}}", SHA))

# ---------------- cover
w("components/Cover/preview.html", open(os.path.join(HERE, "cover.html"), encoding="utf-8").read())

# ---------------- index (assets recorded)
files = {}
order = []
for rel, (bid, size) in BLOBS.items():
    fn = rel.split("/")[-1]
    files[fn] = {"name": fn, "blob": bid, "size": size, "type": "image/svg+xml"}
    order.append(fn)
index = {"v": 3, "layout": "files", "createdOnFiles": {"v": 1, "at": NOW}, "title": "Walking Whale", "namespace": "WW", "libraries": [],
  "sections": {}, "groups": ["Logos"], "assetGroups": {"Logos": {"name": "Logos", "tile": "l", "order": order, "files": files}},
  "blobs": {}, "docs": {"sections": []},
  "lastChange": {"by": "Czesio", "at": NOW, "via": f"GitHub · czesito/walking-whale-design-system@{SHA}", "note": f"v{VERSION} synced from the repository"}}
w("design-system.json", json.dumps(index, ensure_ascii=False, indent=2) + "\n")
print("ds files:", sum(len(f) for _, _, f in os.walk(OUT)), "sha", SHA)
