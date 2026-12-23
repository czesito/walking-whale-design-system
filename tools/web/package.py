"""Package the web component library, examples and declared local dependencies."""
from pathlib import Path, PurePosixPath
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from urllib.parse import urlsplit,unquote
import argparse, json, posixpath, re

ROOT=Path(__file__).resolve().parents[2]
ZIP=ROOT/'assets/downloads/Walking-Whale-Web.zip'
TEXT={'.html','.css','.js','.ts','.md','.json','.svg','.txt'}
def content(file):
    data=file.read_bytes()
    return data.replace(b'\r\n',b'\n') if file.suffix in TEXT or not file.suffix else data

def library():
    members={}
    def add(file):
        members[file.relative_to(ROOT).as_posix()]=content(file)
    for key in ('LICENSE','TRADEMARKS.md','css/fonts.css','css/reading-fonts.css','css/hant-fonts.css',
                'dist/ww.css','dist/ww.js','dist/tokens.css','dist/tokens.ts',
                'tokens/tokens.json','tokens/lang-zh.json','tokens/contrast-pairs.json'):
        add(ROOT/key)
    for path,glob in [('assets/wordmark','walking-whale-wordmark-stacked*.svg'),
                      ('assets/mark','walking-whale-*.svg'),('assets/icon','walking-whale-*'),
                      ('assets/graphics','**/*'),('assets/fonts/reading','*'),('assets/fonts/hant','*')]:
        for file in (ROOT/path).glob(glob):
            if file.is_file() and file.suffix in {'.svg','.png','.ico','.woff2','.ttf','.txt','.json'}:
                add(file)
    sections=[]
    for name,label in [('components','元件'),('patterns','頁面模式')]:
        index=ROOT/name/'index.json'
        add(index)
        items=json.loads(members[name+'/index.json'])['items']
        lines=[f'## {label} · {len(items)}','']
        for item in items:
            slug=item['name']
            path=f'{name}/{slug}/{slug}.html'
            add(ROOT/path)
            lines.append(f'- [{item["zh"]} · {item["en"]}]({path})')
        sections.append('\n'.join(lines))
    guide=(ROOT/'tools/web/guide.md').read_text(encoding='utf8').strip().replace('](../../','](')
    index=guide+'\n\n'+'\n\n'.join(sections)+'\n'
    for link in re.findall(r'\]\(([^ )]+)\)',index):
        parts=urlsplit(link)
        if not parts.scheme and parts.path and unquote(parts.path) not in members:
            raise ValueError(f'Guide needs {link}')
    members['README.md']=index.encode('utf8')
    for path,data in members.items():
        if PurePosixPath(path).suffix not in {'.html','.css'}:continue
        text=data.decode('utf8')
        for ref in re.findall(r'''(?:(?:src|href)=["']|url\(["']?)([^"' )\r\n]+)''',text):
            parts=urlsplit(ref)
            if parts.scheme or not parts.path:continue
            target=posixpath.normpath(posixpath.join(posixpath.dirname(path),unquote(parts.path)))
            if target not in members:raise ValueError(f'{path} needs {target}')
    return members

def emit(check=False):
    items=library()
    if not check:
        with ZipFile(ZIP,'w') as z:
            for name,data in sorted(items.items()):
                info=ZipInfo(name,(2026,12,24,0,0,0))
                info.create_system=3
                info.external_attr=0o100644<<16
                z.writestr(info,data,compress_type=ZIP_DEFLATED,compresslevel=9)
    with ZipFile(ZIP) as z:
        if z.namelist()!=sorted(items) or z.testzip():raise ValueError(f'{ZIP.name} inventory mismatch')
        for name,data in items.items():
            if z.read(name)!=data:raise ValueError(f'{ZIP.name} has stale {name}')
    print(f'{ZIP.name}: {len(items)} files and all local dependencies verified.')

if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('--check',action='store_true')
    emit(cli.parse_args().check)
