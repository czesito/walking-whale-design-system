"""Produce a flat, current-only source tree. No Git ref or checkout is changed."""
from pathlib import Path, PurePosixPath
from hashlib import sha256
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import argparse
import json
import re
import subprocess
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
BASE = "7e31e31839f31f13d1e1bfff9953ce26f4669d3b"
HISTORY = ("decisions/", "specs/", "proposals/")
ARCHIVE = {
    "CHANGELOG.md",
    "assets/downloads/Walking-Whale-Components-08.zip",
    "assets/downloads/Walking-Whale-Logo-v1.zip",
    "css/guide.css",
    "tools/logo/approval_icon.py",
    "tools/logo/approval_v2.py",
    "tools/logo/download_v2.html",
    "tools/logo/print_sheet_v2.py",
    "tools/logo/release_v2.py",
    "tools/logo/usage_v2.txt",
}
OUTPUT = "ww-cis-source-16.zip"


def live(path):
    return not path.startswith(HISTORY) and path not in ARCHIVE


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT)


def files(ref):
    out = {}
    if ref == ":index":
        raw = git("ls-files", "--stage", "-z")
    else:
        raw = git("ls-tree", "-r", "-z", ref)
    for entry in raw.split(b"\0"):
        if not entry:
            continue
        meta, name = entry.decode().split("\t", 1)
        mode, kind, value = meta.split(" ")
        if ref == ":index":
            assert value == "0", "Resolve unmerged paths first"
            value = kind
        path = PurePosixPath(name)
        assert not path.is_absolute() and not set(path.parts) & {"..", ".git"}
        if live(name):
            assert mode == "100644", (mode, name)
        out[name] = value
    return out


def export_tree(source, dest):
    assert not dest.is_relative_to(ROOT) and not dest.exists(), "Choose a fresh external directory."
    dest.mkdir(parents=True)
    with subprocess.Popen(["git", "cat-file", "--batch"], cwd=ROOT,
                          stdin=subprocess.PIPE, stdout=subprocess.PIPE) as proc:
        for name, oid in sorted(source.items()):
            if not live(name):
                continue
            proc.stdin.write((oid+"\n").encode())
            proc.stdin.flush()
            got, kind, size = proc.stdout.readline().split()
            assert kind == b"blob" and got.decode() == oid
            data = proc.stdout.read(int(size))
            assert proc.stdout.read(1) == b"\n"
            output = dest / name
            output.parent.mkdir(exist_ok=True, parents=True)
            output.write_bytes(data)
        proc.stdin.close()
        assert proc.wait() == 0


def clean_styles(dest):
    # The branch keeps the study CSS so the signed historical proofs still
    # rebuild. Publish only the folio, its shared ink, and the working examples.
    f = dest / "patterns/folio/folio.css"
    assert sha256(f.read_bytes()).hexdigest() == "5ae7ff8aa138a1bbc685649e1fa46a416a27ca0d40c650ac6f62b444c8074253", \
        "Re-check rule boundaries and compare both renderings when the source changes."
    src = f.read_text(encoding="utf8").splitlines()

    def section(start, end):
        css = "\n".join(src[start-1:end]).strip()
        assert css.count("{") == css.count("}"), (start, end)
        return css

    keep = [
        section(1, 454),
        "/* Shared ink and fieldwork typography. */",
        section(456, 469), section(472, 503), section(556, 558),
        section(606, 608), section(707, 707), section(3041, 3048),
        "/* Articles and desk. */", section(3730, 3806),
        section(3890, 4158)
    ]
    f.write_text("\n\n".join(keep)+"\n", encoding="utf8", newline="\n")
    # A published build accepts the opt-in web sheet only. A missing proof
    # stylesheet must not be accepted as empty or cause a file access.
    f = dest / "scripts/validate-output.mjs"
    s = f.read_text(encoding="utf8")
    s = s.replace("The opt-in web and web-guide sheets\n// are exact concatenations of the same core and their registered CSS files.",
                  "The web sheet is the exact\n// concatenation of the core and its registered CSS file.")
    s = s.replace("// Keep web page compositions and review controls out of the shared UI and slide bundles.",
                  "// Web compositions are separate from the shared UI and slide bundles.")
    s = s.replace("these two trusted extensions", "the trusted web extension")
    s = s.replace(' && variant !== "web-guide"', '').replace("(web|web-guide)", "(web)")
    s = re.sub(r'^  if \(variant === "web-guide"\).+\n', '', s, flags=re.M)
    assert "web-guide" not in s and "guide.css" not in s
    f.write_text(s, encoding="utf8", newline="\n")


def run(dest, *args):
    subprocess.run(args, cwd=dest, check=True)


def build(dest):
    commands = ["scripts/build.mjs", "tools/graphics/build.mjs", "tools/icon/build.mjs"]
    for check in ([], ["--check"]):
        for cmd in commands:
            run(dest, "node", cmd, *check)
        for tool in ("graphics","icon","reading","illustrations","web"):
            run(dest, sys.executable, "-B", f"tools/{tool}/package.py", *check)
    run(dest, "node", "scripts/site.mjs")


def pack(dest, rows):
    path = dest.parent / OUTPUT
    with ZipFile(path, "w") as archive:
        for name in sorted(rows):
            info = ZipInfo(name)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, (dest/name).read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(path) as archive:
        assert archive.namelist() == sorted(rows)
        for name, digest in rows.items():
            assert sha256(archive.read(name)).hexdigest() == digest, name
    return {"name":path.name, "sha256":sha256(path.read_bytes()).hexdigest(), "bytes":path.stat().st_size}


def summarize(dest, source):
    baseline = files(BASE)
    names = sorted(p for p in source if live(p))
    rows = {p:sha256((dest/p).read_bytes()).hexdigest() for p in names}
    omitted = sorted(set(baseline)-set(rows))
    assert all(p.startswith(("decisions/","specs/")) or p == "CHANGELOG.md" for p in omitted), omitted
    for p in baseline:
        if p.startswith(".github/"):
            assert git("show",f"{BASE}:{p}") == (dest/p).read_bytes()
    previous = json.loads(git("show", f"{BASE}:package.json"))["exports"]
    package = json.loads((dest/"package.json").read_bytes())
    assert all(package["exports"].get(k) == v for k,v in previous.items())
    assert len({p.casefold() for p in names}) == len(names)
    info = {"base":BASE, "files":len(rows), "retained":len(baseline)-len(omitted),
            "omitted":omitted, "added":len(rows)-len(baseline)+len(omitted),
            "exports":len(package["exports"]), "previousExports":len(previous),
            "archive":pack(dest, rows),
            "payload":sha256(json.dumps(rows,sort_keys=True,separators=(",",":")).encode()).hexdigest()}
    print(json.dumps({**info, "omitted":len(omitted)},indent=2))
    for name,value in [("candidate", info),("inventory", rows)]:
        (dest.parent/(name+".json")).write_text(json.dumps(value,indent=2)+"\n", encoding="utf8", newline="\n")


if __name__=="__main__":
    arg=argparse.ArgumentParser()
    arg.add_argument("directory",type=Path,help="fresh external folder for the unmerged sources")
    arg.add_argument("--ref",default="HEAD",help="committed tree or :index for a staged review")
    options=arg.parse_args()
    target=options.directory.resolve()
    source=files(options.ref)
    export_tree(source,target)
    clean_styles(target)
    build(target)
    summarize(target,source)
