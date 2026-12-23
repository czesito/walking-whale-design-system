"""Controlled, in-memory copy-fit experiment. No deck sources are changed."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from base64 import b64encode
import sys, json
HERE=Path(__file__).resolve().parent
REPO=HERE.parents[2]
OLD=HERE.parent/'digital-01'/'fonts'
NEW=REPO/'assets/fonts/reading'
MEASURE="""s=>{
 const describe=e=>({width:e.clientWidth,contentWidth:e.scrollWidth,height:e.clientHeight,contentHeight:e.scrollHeight});
 const title=s.querySelector('.ww-slide__title'),body=s.querySelector('.ww-slide__body');
 return {stage:describe(s),title:describe(title),font:getComputedStyle(title).fontFamily,body:describe(body)}
}"""
def face(name,file,weight):
    raw=b64encode(file.read_bytes()).decode()
    fmt='truetype' if file.suffix=='.ttf' else 'woff2'
    return '@font-face{font-family:"%s";font-style:normal;font-weight:%s;src:url(data:font/%s;base64,%s) format("%s")}'%(name,weight,file.suffix[1:],raw,fmt)
common=''.join([face('Inter',OLD/'inter-400.woff2',400),face('Inter',OLD/'inter-600.woff2',600),face('IBM Plex Mono',OLD/'plex-400.woff2',400)])
base=''.join([face('Cormorant Garamond',OLD/'cormorant-500.woff2',500),face('Cormorant Garamond',OLD/'cormorant-600.woff2',600),face('Source Serif 4',OLD/'source-400.woff2',400)])
proposal=face('Marcellus',NEW/'Marcellus.ttf',400)+face('Libre Baskerville',NEW/'Libre.ttf','400 700')
title='--ww-font-family-display:"Marcellus",serif;--ww-font-weight-display:400;'
body='--ww-font-family-body:"Libre Baskerville",serif;'
def run(browser,out):
    engine=browser.browser_type.name
    errors=[]
    p=browser.new_page(viewport={'width':1072,'height':792},reduced_motion='reduce')
    p.route('http://**',lambda r:r.abort())
    p.route('https://**',lambda r:r.abort())
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto((REPO/'dist/deck-en.html').as_uri())
    p.add_style_tag(content=common+base+proposal)
    p.evaluate('''async()=>{wwDeck.mode("read"); await Promise.all([...document.fonts].map(f=>f.load()));await document.fonts.ready;}''')
    screen=p.locator('#screen')
    data={}
    for mode,rules in [('base',''),('titles',title),('text',body),('both',title+body),('fit',title+body)]:
        if mode=='fit':
            screen.locator('.ww-slide__title').evaluate("el=>el.textContent='The back office opens on today’s work'")
        css=p.add_style_tag(content=':root,:lang(en),.ww-slide{'+rules+'}')
        p.evaluate('document.fonts.ready')
        p.wait_for_function("document.fonts.status==='loaded'")
        bad=p.evaluate('wwDeck.check()')
        metrics=screen.evaluate(MEASURE)
        data[mode]=dict(bad=bad,**metrics)
        print(engine,mode,bad,metrics['title']['height'],metrics['body'],flush=True)
        if engine=='chromium' and mode in ('base','both','fit'):
            screen.screenshot(path=out/('slide-'+mode+'.png'))
        css.evaluate('el=>el.remove()')
    assert data['base']['bad']==data['text']['bad']==data['fit']['bad']==[]
    assert data['titles']['bad']==data['both']['bad']==['screen']
    assert not errors,errors
    p.close()
    return data
if __name__=='__main__':
    out=Path(sys.argv[1]).resolve()
    out.mkdir(exist_ok=True)
    with sync_playwright() as pw:
        results={}
        for name in ['chromium','webkit']:
            b=pw.chromium.launch(channel='chrome') if name=='chromium' else pw.webkit.launch()
            results[name]=run(b,out)
            b.close()
    (out/'fit.json').write_text(json.dumps(results,indent=2)+'\n')
