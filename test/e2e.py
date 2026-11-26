import subprocess, time, sys, os
from playwright.sync_api import sync_playwright
from PIL import Image
D = os.path.dirname(__file__)
srv = subprocess.Popen([sys.executable, os.path.join(D, 'mock_server.py'), '8765'])
time.sleep(1)
png = os.path.join(D, 'logo.png')
im = Image.new('RGBA', (400, 120), (0, 0, 0, 0))
for x in range(300, 380):
    for y in range(20, 100): im.putpixel((x, y), (229, 0, 0, 255))
for x in range(20, 260):
    for y in range(50, 70): im.putpixel((x, y), (20, 20, 20, 255))
im.save(png)
ok = True
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        for w, h, n in [(1280, 800, 'd'), (390, 844, 'm')]:
            ctx = b.new_context(viewport={'width': w, 'height': h}, accept_downloads=True)
            pg = ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto('http://127.0.0.1:8765/'); pg.wait_for_timeout(800)
            assert pg.is_visible('#locked'), 'locked hidden'
            assert pg.is_disabled('#buyBtn')
            pg.screenshot(path=f'{D}/s_{n}_locked.png', full_page=True)
            demo = pg.frame_locator('#demoFrame').locator('#h').inner_text()
            assert demo == 'Beispielseite', demo
            pg.check('#cAgb'); pg.check('#cWid')
            assert not pg.is_disabled('#buyBtn')
            pg.click('#buyBtn'); pg.wait_for_url('**/'); pg.wait_for_timeout(1200)
            assert pg.is_visible('#app') or pg.is_visible('#mtabs'), 'not unlocked'
            assert 'session_id' not in pg.url, pg.url
            if n == 'm': pass
            pg.fill('#f_brand_name', 'Test GmbH')
            pg.fill('#f_hero_headline', 'Hallo Welt')
            pg.set_input_files('#logoIn', png); pg.wait_for_timeout(300)
            pg.click("#logoColor"); pg.wait_for_timeout(800)
            acc = pg.evaluate("JSON.parse(localStorage.getItem('ss.config')||'{}').colors?.accent")
            pg.wait_for_timeout(900)
            if n == 'm':
                pg.click('#mtabs button[data-v=preview]'); pg.wait_for_timeout(1000)
            fr = pg.frame_locator('#frame')
            assert fr.locator('#h').inner_text() == 'Hallo Welt'
            assert fr.locator('#lg').count() == 1, 'logo missing'
            assert fr.locator('#wm').count() == 0, 'watermark with token'
            pg.screenshot(path=f'{D}/s_{n}_preview.png')
            if n == 'm':
                pg.click('#mtabs button[data-v=edit]'); pg.wait_for_timeout(300)
            # services add + colors
            pg.click('#sec-services > button'); pg.wait_for_timeout(400)
            pg.click('text=+ Leistung hinzufügen'); pg.wait_for_timeout(200)
            cnt = pg.locator('#sec-services .item').count()
            pg.click('#sec-colors > button'); pg.wait_for_timeout(400)
            pg.click('.sw[data-i="1"]'); pg.wait_for_timeout(200)
            hints = pg.locator('.hint').first.inner_text()
            pg.screenshot(path=f'{D}/s_{n}_editor.png')
            # legal + export
            pg.click('#sec-legal > button'); pg.wait_for_timeout(400)
            pg.fill('#f_legal_company', 'Test GmbH, Weg 1, 12345 Ort')
            with pg.expect_download() as dl:
                pg.click('#exportBtn')
            d = dl.value; path = d.path(); content = open(path).read()
            assert 'Test GmbH' in content, content
            sw = pg.evaluate('document.documentElement.scrollWidth')
            # reload keeps unlock + config
            pg.reload(); pg.wait_for_timeout(1000)
            kept = pg.input_value('#f_brand_name')
            print(n, 'errors', errs, 'accent', acc, 'items', cnt, 'hint', hints, 'file', d.suggested_filename, 'scrollW', sw, 'kept', kept)
            if errs or sw > w or kept != 'Test GmbH': ok = False
            ctx.close()
        b.close()
finally:
    srv.terminate()
print('OK' if ok else 'FAIL')
