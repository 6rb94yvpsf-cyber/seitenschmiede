import sys
from playwright.sync_api import sync_playwright
fams=sys.argv[1:] or ['tech','trust','craft','organic','calm','energy','editorial','friendly']
with sync_playwright() as p:
    b=p.chromium.launch()
    for f in fams:
        for kind in ['f','t']:
            for w,h in [(1280,800),(390,844)]:
                pg=b.new_page(viewport={'width':w,'height':h}); errs=[]
                pg.on('pageerror',lambda e:errs.append(str(e)[:100])); pg.on('dialog',lambda d:(errs.append('DIALOG'),d.dismiss()))
                pg.goto(f'file:///home/claude/sitebuilder/test/{kind}_{f}.html'); pg.wait_for_timeout(400)
                H=pg.evaluate('document.documentElement.scrollHeight')
                if kind=='f':
                    for y in range(0,H,700): pg.evaluate(f'scrollTo(0,{y})'); pg.wait_for_timeout(40)
                    pg.wait_for_timeout(900); pg.evaluate('scrollTo(0,0)')
                pg.wait_for_timeout(1800)
                sw=pg.evaluate('document.documentElement.scrollWidth')
                fonts=pg.evaluate("[...document.fonts].filter(x=>x.status=='loaded').map(x=>x.family+x.weight).join(',')")
                print(kind,f,w,'err',errs,'sw',sw,'H',H,'fonts',fonts,flush=True)
                pg.screenshot(path=f'test/s_{kind}_{f}_{w}.png',full_page=(kind=='f'))
                pg.close()
    b.close()
