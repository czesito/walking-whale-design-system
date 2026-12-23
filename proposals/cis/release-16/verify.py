"""Check the unmerged candidate, public files, and internal documentation graph."""
from pathlib import Path
from hashlib import sha256
from urllib.parse import urlsplit, unquote
from zipfile import ZipFile
from html.parser import HTMLParser
import json
import re
import sys

root = Path(sys.argv[1]).resolve()
meta = json.loads((root.parent/"candidate.json").read_bytes())
archive = root.parent/meta["archive"]["name"]
assert sha256(archive.read_bytes()).hexdigest()==meta["archive"]["sha256"]
with ZipFile(archive) as z:
    files = z.namelist()
    assert all((root/n).read_bytes()==z.read(n) for n in files)
assert len(files)==meta["files"]
assert all(not re.search(r"^(proposals/|specs/|decisions/|CHANGELOG|_site/|node_modules/|\.git/)|__pycache__|\.pyc$",n) for n in files)
errors=[]
refs=0


def scrub(value):
    return re.sub(r"```[\s\S]*?```","",value)


def anchors(target):
    body = target.read_text(encoding="utf8")
    if target.suffix==".md":
        for header in re.findall(r"^#+[ \t]+(.+)$",scrub(body),flags=re.M):
            yield re.sub(r"[^\w\- ]","",header.lower()).strip().replace(" ","-")
    else:
        yield from re.findall(r'\bid="([^"]+)"',body)


def ref(origin, value, base=None):
    global refs
    url=urlsplit(value)
    if url.scheme or url.netloc:
        return
    p=unquote(url.path)
    base=base or origin.parent
    dest=((base/p) if p else origin).resolve()
    refs+=1
    if not dest.is_relative_to(root) or not dest.exists():
        errors.append((str(origin.relative_to(root)),value,"missing"))
        return
    if dest.is_file() and not dest.is_relative_to(root/"_site") and dest.relative_to(root).as_posix() not in files:
        errors.append((str(origin.relative_to(root)),value,"case"))
    if url.fragment and dest.suffix in {".md",".html"} and unquote(url.fragment) not in set(anchors(dest)):
        errors.append((str(origin.relative_to(root)),value,"anchor"))


class Links(HTMLParser):
    def __init__(self,source):
        super().__init__()
        self.file=source

    def handle_starttag(self, tag, attrs):
        for k,v in attrs:
            if k not in {"href","src"} or v is None or v.startswith('data:') or tag=="use":continue
            if v.startswith("#") and self.file.name.startswith("deck-"):continue
            ref(self.file,v)


for path in files:
    f=root/path
    if f.suffix==".md":
        contents=f.read_text(encoding="utf8")
        if re.search(r"proposals/|decisions/|specs/|CHANGELOG|DR-[0-9]{3}|ww-cis-|第 [0-9]+ 輪|合樣 0[0-9]",contents):
            errors.append((path,"check historical context"))
        for link in re.findall(r"\]\(([^ )\n]+)\)",scrub(contents)):ref(f,link)
    if f.suffix==".zip":
        with ZipFile(f) as kit:
            assert kit.testzip() is None and len(kit.namelist())==len(set(kit.namelist()))
            for name in kit.namelist():
                assert not name.startswith(('/', '\\')) and ".." not in Path(name).parts
                if name.endswith(".md"):
                    assert not re.search(rb'proposals/|decisions/|ww-cis-|CHANGELOG',kit.read(name)),(path,name)
    if f.suffix==".html" and not path.startswith(("site/","tools/","specimens/src/")):
        Links(f).feed(f.read_text(encoding="utf8"))

for f in (root/"_site").rglob("*.html"):
    Links(f).feed(f.read_text(encoding="utf8"))
for p in [root/"assets/fonts/reading",root/"assets/fonts/hant"]:
    assert any(p.glob("*OFL*.txt"))
for p in [root/"css/reading-fonts.css",root/"css/hant-fonts.css"]:
    for u in re.findall(r'url\("([^"]+)"\)',p.read_text(encoding="utf8")): ref(p,u)
print(f"{len(files)} sources, {refs} local references, {len(set(errors))} distinct issues")
if errors:
    for problem in sorted(set(errors))[:28]:print(problem)
    sys.exit(1)
