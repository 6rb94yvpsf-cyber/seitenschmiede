import subprocess, time, os, sys
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(D)
srv = subprocess.Popen(['node', os.path.join(D, 'dev_server.js')], env=dict(os.environ, PORT='4100'), cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
time.sleep(1.5)
B = 'http://127.0.0.1:4100/'
ok = True
def opensec(pg, i):
    if 'open' not in (pg.get_attribute(f'#sec-{i}', 'class') or ''):
        pg.click(f'#sec-{i} > button')
    pg.wait_for_timeout(450)
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        for w, h, n in [(1280, 800, 'd'), (390, 844, 'm')]:
            ctx = b.new_context(viewport={'width': w, 'height': h}, accept_downloads=True)
            pg = ctx.new_page(); errs = []; reqs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('request', lambda r: reqs.append(r.url) if '/api/preview' in r.url else None)
            pg.goto(B); pg.wait_for_selector('#gallery .card'); pg.wait_for_timeout(1500)
            first = len(reqs)
            pg.evaluate("document.getElementById('themen').scrollIntoView()"); pg.wait_for_timeout(3000)
            loaded = pg.locator('#gallery .thumb iframe.on').count()
            pg.screenshot(path=f'{D}/th_{n}_gal.png')
            res = {}
            for q in ['bäcker', 'elektrikr', 'yoga', 'xyzqw']:
                pg.fill('#q', q); pg.wait_for_timeout(400)
                names = pg.locator('#gallery .card .meta b').all_inner_texts()[:3]
                res[q] = names or ('NORES: ' + pg.locator('#nores').inner_text()[:90])
            pg.fill('#q', 'bäcker'); pg.wait_for_timeout(400)
            pg.locator('#gallery .card').first.click(); pg.wait_for_timeout(1500)
            assert pg.is_visible('#tmodal'), 'modal'
            pg.screenshot(path=f'{D}/th_{n}_modal.png')
            pg.click('#tmPick'); pg.wait_for_timeout(800)
            if pg.is_visible('#check'): pg.click('#qzHost [data-x=back]'); pg.wait_for_timeout(300)  # Seiten-Check verlassen → Kauf ohne Fragebogen
            picked = pg.inner_text('#picked')
            pg.check('#cAgb'); pg.check('#cWid'); pg.click('#buyBtn')
            pg.wait_for_selector('#app:not([hidden])', timeout=15000); pg.wait_for_timeout(3000)
            theme = pg.evaluate("JSON.parse(localStorage.getItem('ss.config')||'{}').theme")
            head = pg.evaluate("JSON.parse(localStorage.getItem('ss.config')||'{}').hero?.headline")
            pg.screenshot(path=f'{D}/th_{n}_editor.png')
            # edit text then switch theme -> dialog
            opensec(pg, 'hero')
            pg.fill('#f_hero_headline', 'Meine eigene Zeile')
            pg.fill('#f_brand_name', 'Backhaus Test') if pg.is_visible('#f_brand_name') else None
            opensec(pg, 'theme')
            pg.fill('#tq', 'yoga'); pg.wait_for_timeout(300)
            pg.locator('#tlist button').first.click(); pg.wait_for_timeout(500)
            dlg = pg.is_visible('#cmodal')
            pg.screenshot(path=f'{D}/th_{n}_confirm.png')
            pg.click('#cmodal button[data-r=design]'); pg.wait_for_timeout(1500)
            c2 = pg.evaluate("JSON.parse(localStorage.getItem('ss.config')||'{}')")
            # replace texts fully
            pg.fill('#tq', 'elektriker'); pg.wait_for_timeout(300)
            pg.locator('#tlist button').first.click(); pg.wait_for_timeout(500)
            if pg.is_visible('#cmodal'): pg.click('#cmodal button[data-r=all]')
            pg.wait_for_timeout(1500)
            c3 = pg.evaluate("JSON.parse(localStorage.getItem('ss.config')||'{}')")
            pg.click('#fams button[data-f="energy"]'); pg.wait_for_timeout(1500)
            if n == 'm': pg.click('#mtabs button[data-v=preview]'); pg.wait_for_timeout(2000)
            pg.screenshot(path=f'{D}/th_{n}_prev.png')
            if n == 'm': pg.click('#mtabs button[data-v=edit]'); pg.wait_for_timeout(300)
            opensec(pg, 'legal')
            pg.fill('#f_legal_company', 'Test GmbH, Weg 1, 12345 Ort')
            opensec(pg, 'brand'); pg.fill('#f_brand_name', 'Elektro Test')
            try:
                with pg.expect_download(timeout=10000) as dl: pg.click('#exportBtn')
                html = open(dl.value.path()).read()
            except Exception as e:
                print('EXPORT FAIL toasts:', pg.inner_text('#toasts'), '| legal', pg.input_value('#f_legal_company'), '| name', pg.input_value('#f_brand_name')); html = ''
            sw = pg.evaluate('document.documentElement.scrollWidth')
            print(n, 'errs', errs, 'previewReqs@load', first, 'thumbsOn', loaded)
            print('  search', res)
            print('  picked', picked.replace('\n', ' '), '| theme', theme, '| head', head)
            print('  dialog', dlg, '| design-only: theme', c2.get('theme'), 'family', c2.get('family'), 'head kept', c2['hero']['headline'])
            print('  replace: theme', c3.get('theme'), 'head', c3['hero']['headline'], 'brand', c3['brand']['name'])
            print('  export', len(html), 'Elektro Test' in html, 'VORSCHAU' in html, '| scrollW', sw)
            if errs or sw > w or not dlg or c3.get('theme') == c2.get('theme'): ok = False
            ctx.close()
        b.close()
finally:
    srv.terminate()
    err = srv.stderr.read().decode()[-800:]
    if err.strip(): print('SERVER STDERR:', err)
print('OK' if ok else 'FAIL')
