"""Rebuild the offline specimens' glyph sets from pinned upstream files."""
from pathlib import Path
import io, hashlib, subprocess, sys, zipfile
from urllib.request import Request,urlopen
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
HERE=Path(__file__).resolve().parent
# A following proof can supply its rendered page and interaction strings.
EXTRA=Path(sys.argv[2]).resolve() if len(sys.argv)>2 else None
DST=(EXTRA.parent if EXTRA else HERE)/'fonts'
DST.mkdir(exist_ok=True)
CACHE=Path(sys.argv[1]).resolve()
CACHE.mkdir(exist_ok=True)
revision='ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9'
def source(url,p,expected):
    path=CACHE/p
    if not path.exists():
        with urlopen(Request(url,headers={'User-Agent':'Walking-Whale-Typesetting'}),timeout=100) as reply: buf=reply.read()
        assert hashlib.sha256(buf).hexdigest()==expected
        path.write_bytes(buf)
    buf=path.read_bytes()
    assert hashlib.sha256(buf).hexdigest()==expected
    return buf
def license_file(name,raw):
    lines=raw.decode('utf-8-sig').splitlines()
    (DST/(name+'-OFL.txt')).write_text('\n'.join(line.rstrip() for line in lines).strip()+'\n',encoding='utf8',newline='\n')
def noto(name,sha,ofl):
    family='Noto'+name+'TC'
    root='https://raw.githubusercontent.com/google/fonts/'+revision+'/ofl/'+family.lower()+'/'
    license_file(family,source(root+'OFL.txt',family+'-OFL.txt',ofl))
    return source(root+family+'%5Bwght%5D.ttf',family+'-'+family+'wght.ttf',sha)
def tw(name,sha):
    group='Gen'+name+'Min2TW'
    zipname=group+'-otf.zip'
    url='https://github.com/ButTaiwan/gen'+name.lower()+'-font/releases/download/v2.100/'+zipname
    archive=source(url,zipname,sha)
    with zipfile.ZipFile(io.BytesIO(archive)) as z:
        license_file(group,z.read('SIL_Open_Font_License_1.1.txt'))
        return z.read(group+'-M.otf')
# Include generated page copy, controls, alternate options and conditional results.
get_copy="""import {page} from './pages.mjs';
import {template,actions} from './review.mjs';
process.stdout.write(page+'\\n'+template+'\\n'+actions);"""
if EXTRA:
    alltext=subprocess.check_output(['node',str(EXTRA)],cwd=EXTRA.parent).decode('utf8')
else:
    alltext=subprocess.check_output(['node','--input-type=module','-e',get_copy],cwd=HERE).decode('utf8')
    alltext+=''.join((HERE/name).read_text(encoding='utf8') for name in ['operate.js','messages.js','surface.js'])
chars=sorted(set(c for c in alltext+'「」（）《》〈〉，。「」：？！、．…～％；／【】一二三四五六七八九十零' if 0x3000<=ord(c)<0xa000 or 0xff00<=ord(c)<=0xffee or 0x2010<=ord(c)<=0x2035))
(DST/'characters.txt').write_text(''.join(chars)+'\n',encoding='utf8',newline='\n')
def build(raw,label,variable=False):
    t=TTFont(io.BytesIO(raw),recalcTimestamp=False)
    covered=t.getBestCmap()
    missing=''.join(c for c in chars if 0x4e00<=ord(c)<=0x9fff and ord(c) not in covered)
    if missing:raise RuntimeError(label+missing)
    # Keep the genuine body/UI weights for Han, and the original medium face
    # for each of the two TW display candidates. The Latin faces are separate.
    opts=subset.Options()
    opts.recalc_timestamp=False
    opts.name_IDs=['*'];opts.name_legacy=True;opts.name_languages=['*']
    opts.layout_features=['locl','ccmp','palt','kern','mark','mkmk']
    opts.drop_tables+=['DSIG','BASE','vhea','vmtx','VORG']
    pick=subset.Subsetter(options=opts)
    pick.populate(text=''.join(chars));pick.subset(t)
    if variable:t=instantiateVariableFont(t,{'wght':(400,700)},inplace=True)
    # Distinguish a sample subset from a complete typeface in font menus.
    family='WW Text Proof '+label
    for rec in t['name'].names:
        if rec.nameID in (1,3,4,6,16,18,21,25):
            rec.string=(family.replace(' ','') if rec.nameID in (6,25) else family).encode(rec.getEncoding())
    if 'CFF ' in t:
        cff=t['CFF '].cff
        cff.fontNames[0]=family.replace(' ','')
        cff[0].FullName=family
        cff[0].FamilyName=family
    t.flavor='woff2'
    dst=DST/(label+'.woff2')
    t.save(dst)
    verify=TTFont(dst)
    assert all(ord(c) in verify.getBestCmap() for c in chars if 0x4e00<=ord(c)<=0x9fff)
    print(label,len(verify.getBestCmap()),dst.stat().st_size)
build(tw('Ryu','a7b5a531acb30597a7902ef74bd4fd6b606ec47c2c09326eecbaf54875791240'),'GenRyu')
if not EXTRA:build(tw('Wan','ddc324b2f3f804e36b6084b2e773900a8f74455c1fbfa1f38d082344f4ab3264'),'GenWan')
build(noto('Serif','0077e18f57c6908f4a000969880940bdb0dad057c0e8d98b49dc364c3d1b09c6','5e0da210fb04058a8c0087985d2d456b931c2579811a49655721d3cf0c36b6d6'),'NotoSerif',True)
build(noto('Sans','864727d210d54f2537bbe23b3a839436c3992af72de9322af5270897246bd44f','1c05c68c34f9708415aada51f17e1b0092d2cea709bf4a94cd38114f9e73d7d9'),'NotoSans',True)
