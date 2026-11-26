import sys,glob
from playwright.sync_api import sync_playwright
from PIL import Image
files=sys.argv[1:] or sorted(glob.glob('test/*.html'))
with sync_playwright() as p:
    b=p.chromium.launch()
    for f in files:
        for w,h in [(1280,800),(390,844),(360,740)]:
            pg=b.new_page(viewport={'width':w,'height':h}); errs=[];dlg=[]
            pg.on('pageerror',lambda e:errs.append(str(e)[:120])); pg.on('dialog',lambda d:(dlg.append(d.message),d.dismiss()))
            pg.goto('file:///home/claude/sitebuilder/'+f); pg.wait_for_timeout(300)
            H=pg.evaluate('document.body.scrollHeight')
            for y in range(0,H,500): pg.evaluate(f'scrollTo(0,{y})'); pg.wait_for_timeout(60)
            pg.wait_for_timeout(900); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(300)
            sw=pg.evaluate('document.documentElement.scrollWidth')
            hidden=pg.evaluate("[...document.querySelectorAll('.reveal')].filter(e=>getComputedStyle(e).opacity<0.9).length")
            wide=pg.evaluate("[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+1&&!e.closest('.waves,.media,svg')}).slice(0,3).map(e=>e.className||e.tagName)")
            print(f,w,'err',errs,'dlg',dlg,'sw',sw,'H',H,'hidden',hidden,'wide',wide)
            if w!=360: pg.screenshot(path=f.replace('.html',f'_{w}.png'),full_page=True)
            pg.close()
    b.close()
