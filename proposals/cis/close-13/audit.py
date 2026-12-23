"""Reproduce the read-only tree audit and build experiments on pinned commits.
Use an empty directory outside the checkout. No checkout, index update or push.
"""
from pathlib import Path
from collections import Counter
import hashlib, json, re, shutil, subprocess, sys, tarfile
from urllib.parse import unquote
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[3]
MAIN = '7e31e31839f31f13d1e1bfff9953ce26f4669d3b'
TIP = 'fe79cccb997dcaed8fff1c85bc839e3eee86b1db'
HISTORY = ['proposals', 'decisions', 'specs', 'CHANGELOG.md']
def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT).decode('utf8').strip()
def tree(ref):
    entries = {}
    for row in git('ls-tree', '-lrz', ref).strip('\0').split('\0'):
        meta, path = row.split('\t', 1)
        mode, kind, sha, size = meta.split()
        assert kind == 'blob'
        entries[path] = [sha, int(size)]
    return entries

def tally(rows):
    return dict(files=len(rows), bytes=sum(v[1] for v in rows.values()))
def total(rows):
    groups = {p.split('/')[0] if '/' in p else '.' for p in rows}
    return {g:tally({k:v for k,v in rows.items() if (k.split('/')[0] if '/' in k else '.')==g}) for g in sorted(groups)}
def compare(a,b):
    return dict(added=len(set(b)-set(a)), removed=len(set(a)-set(b)), changed=sum(a[x]!=b[x] for x in a.keys()&b.keys()))
def snapshot(folder, ref, exclude=()):
    folder.mkdir()
    opts = ['--','.']+[':(exclude)'+p for p in exclude]
    p = subprocess.Popen(['git','archive',ref,*opts],cwd=ROOT,stdout=subprocess.PIPE)
    with tarfile.open(fileobj=p.stdout,mode='r|') as tar:
        tar.extractall(folder, filter='data')
    assert p.wait()==0
def run(folder, *args, success=True, reason=None):
    result = subprocess.run([shutil.which(args[0]),*args[1:]], cwd=folder, stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
    output = result.stdout.decode('utf8',errors='replace').replace('\r','')
    if bool(result.returncode)==success or reason and reason not in output: raise AssertionError(output[:1300])
    return output
def jsonfile(root,name):
    return json.loads((root/name).read_text(encoding='utf8'))
def sizes(path):
    return tally({f:(None,f.stat().st_size) for f in path.rglob('*') if f.is_file() and '_site' not in f.relative_to(path).parts})
def library(src):
    return {key:{i['name']:i.get('kind',key) for i in jsonfile(src,key+'/index.json')['items']} for key in ('components','patterns','slides')}
def flattened(obj,prefix=''):
    if '$value' in obj:return {prefix:obj['$value']}
    return {name:val for k,v in obj.items() if not k.startswith('$') for name,val in flattened(v,(prefix+'.'+k).strip('.')).items()}
def contracts(folder):
    t1=flattened(jsonfile(folder,'tokens/tokens.json'))
    t2=flattened(jsonfile(folder,'tokens/lang-zh.json'))
    pairs=sum(len(p['bg']) for p in jsonfile(folder,'tokens/contrast-pairs.json')['pairs'])
    return dict(tokens=len(t1),zh=len(t2),pairs=pairs,css=(folder/'dist/ww.css').stat().st_size,js=(folder/'dist/ww.js').stat().st_size)
def links(root):
    """Relative links in retained source, including Markdown. No external requests."""
    missing={}
    for file in sorted(root.rglob('*')):
        rel=file.relative_to(root).as_posix()
        if file.suffix not in ('.md','.html','.css') or rel.startswith(('_site/','site/','specimens/src/','slides/src/')): continue
        txt=file.read_text(encoding='utf8')
        if file.suffix=='.md':
            expr=r'!?\[[^\]\n]*\]\(([^()\s]+)\)'
        elif file.suffix=='.css':
            expr=r'url\(["\x27]?([^"\x27()\s]+)'
        else:
            expr=r'<(?:a|img|link|script|source)\b[^>]*?(?:href|src)="([^"]*)"'
        for match in re.finditer(expr,txt,re.I):
            dest=unquote(re.split('[?#]',match[1])[0])
            if not dest or ':' in dest or dest.startswith(('/', '{','<')):continue
            to=(file.parent/dest).resolve()
            if to.is_relative_to(root) and not to.exists():
                missing.setdefault(rel,[]).append(to.relative_to(root).as_posix())
    return missing

def inspect(base,design,thinned,a,b):
    libs1,libs2=library(base),library(design)
    items=[]
    for k in ('components','patterns','slides'):
        for name,kind in libs2[k].items():
            parent=k+'/'+name+'/'
            aa={p:v for p,v in a.items() if p.startswith(parent)}
            bb={p:v for p,v in b.items() if p.startswith(parent)}
            files=[p.split('/')[-1] for p in bb if bb[p]!=aa.get(p)]
            items.append(dict(group=k,name=name,kind=kind,status='new' if name not in libs1[k] else 'modified' if files else 'same',files=files))
            if k!='slides':
                for ext in ('.prompt.md','.html'): assert parent+name+ext in b
                # Typography is global and services composes existing primitives.
                if name not in ('type','services'): assert parent+name+'.css' in b
    assert all(set(libs1[k])<=set(libs2[k]) for k in libs1)
    before,after=[flattened(jsonfile(p,'tokens/tokens.json')) for p in (base,design)]
    delta={k:sorted(v) for k,v in {'added':after.keys()-before.keys(),'removed':before.keys()-after.keys(),'changed':[k for k in before.keys()&after.keys() if before[k]!=after[k]]}.items()}
    flatChanges={k:sorted(p for p in a if p.startswith(k+'/') and p in b and b[p]==a[p]) for k in ('content','foundations','css','js','tokens','scripts')}
    return dict(inventory=items,tokenDiff=delta,unchanged=flatChanges,base=contracts(base),design=contracts(design),subset=sizes(thinned))

def audit(out):
    assert git('merge-base',MAIN,TIP)==MAIN
    root=out.resolve()
    assert not root.is_relative_to(ROOT)
    root.mkdir(exist_ok=False)
    a,b=tree(MAIN),tree(TIP)
    base,design,thin,fixed=[root/p for p in ('main','design','thin','probe')]
    snapshot(base,MAIN)
    # The full proposals directory is never needed to perform these checks.
    snapshot(design,TIP,['proposals'])
    snapshot(thin,TIP,HISTORY)
    for folder in (base,design):
        run(folder,'npm','run','check')
        run(folder,'npm','run','site')
    run(thin,'npm','run','check',success=False,reason='CHANGELOG.md')
    run(thin,'npm','run','site',success=False,reason='decisions')
    details=inspect(base,design,thin,a,b)
    references=links(thin)
    gone=[(f,x) for f,r in references.items() for x in r if x.split('/')[0] in HISTORY]
    (root/'broken-links.json').write_text(json.dumps(references,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    # Two mechanical dependency repairs, without rewriting the rest of the system.
    snapshot(fixed,TIP,HISTORY)
    def edit(src,changes):
        file=fixed/src
        txt=file.read_text(encoding='utf8')
        for needle,repl in changes:
            assert needle in txt
            txt=txt.replace(needle,repl)
        file.write_bytes(txt.encode())
    edit('scripts/build.mjs',[(', "decisions", "specs"',''),(', at("CHANGELOG.md")','')])
    edit('scripts/site.mjs', [('  decisions: readdirSync(at("decisions")).filter((f) => /^DR-\\d+/.test(f)).length,','')])
    for f in ['site/en.html','site/index.html']: edit(f,[('{{decisions}}','0')])
    # Prove only that both scripts can run. Deliberately leave old copy/links for detection.
    run(fixed,'npm','run','build')
    run(fixed,'npm','run','check')
    run(fixed,'npm','run','site')
    pack=json.loads(run(design,'npm','pack','--dry-run','--json','--ignore-scripts'))[0]
    paths={f['path'] for f in pack['files']}
    packed={'entries':len(paths),'size':pack['size'],'unpacked':pack['unpackedSize'],'omitted':[k for k in ['SKILL.md','scripts/','content/','foundations/','proposals/','assets/manifest.json','assets/source/','tools/'] if not any(f.startswith(k) for f in paths)]}
    static=design/'_site'
    catalogued=sorted(f.name for f in (design/'specimens').glob('*.html') if not (static/'specimens'/f.name).exists())
    download={}
    for p in sorted((design/'assets/downloads').glob('*.zip')):
        with ZipFile(p) as z:
            assert not z.testzip()
            download[p.name]=len(z.namelist())
    outData=dict(main=MAIN,tip=TIP,ahead=int(git('rev-list','--count',MAIN+'..'+TIP)),behind=int(git('rev-list','--count',TIP+'..'+MAIN)),
        trees={'main':tally(a),'design':tally(b)},folders={'main':total(a),'design':total(b)},diff=compare(a,b),
        **details,links={'hits':len(gone),'sources':len(set(f for f,x in gone)),'targets':len(set(x for f,x in gone)),'byTargetGroup':dict(Counter(x.split('/')[0] for f,x in gone))},
        experiments={'main':'check+site','withoutProposals':'check+site','withoutHistory':'check fails on CHANGELOG.md, site fails on decisions/','patchedProbe':'build+check+site'},
        package=packed,notInPages=catalogued,downloads=download)
    for k in ('inventory','tokenDiff','unchanged','downloads','folders'): assert k in outData
    (root/'evidence.json').write_bytes((json.dumps(outData,ensure_ascii=False,indent=2)+'\n').encode())
    print('Main, design, two removal experiments and dry package checked.')
    print('Mechanical rehearsal only. Files in probe/ are NOT a release.')
    print(outData['trees'],outData['diff'],outData['links'])
    print({k:v for k,v in outData.items() if k in ('base','design','subset','package','notInPages')})
if __name__=='__main__':
    audit(Path(sys.argv[1]))
