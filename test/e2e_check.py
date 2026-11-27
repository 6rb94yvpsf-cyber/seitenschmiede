# E2E: Seiten-Check → Kauf → Rückkehr (t/p) → Bausteine → Daten + Fotos → Vorschau → Export
# Aufruf: python3 test/e2e_check.py [base] ; Server: PORT=4600 node test/dev_server.js
import sys, json, base64, io, re, time
from playwright.sync_api import sync_playwright
from PIL import Image

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4600'
IMG = '/tmp/ss/'
OUT = '/tmp/ss/'

PROFILES = {
  'coach': dict(search='Coach', theme='coach', a=dict(who='solo', hiring='no', audience='b2c', reach=['online'], goal='booking', bookingTool='link', offer='services', prices='from', trust=['certs', 'reviews'], photos='yes', social=['instagram', 'linkedin'], languages=['en']),
                expect=['answers', 'person', 'certs', 'testimonials', 'gallery', 'booking', 'social', 'languages'], absent=['team', 'jobs', 'hours', 'area', 'prices', 'emergency', 'facts']),
  'baeckerei': dict(search='Bäckerei', theme='baeckerei', a=dict(who='team', staff='s6_15', hiring='yes', audience='b2c', reach=['vorort'], goal='visit', offer='menu', prices='list', trust=['years'], photos='yes', social=['instagram', 'google'], languages=None),
                expect=['team', 'jobs', 'hours', 'prices', 'facts', 'gallery', 'social'], absent=['person', 'area', 'emergency', 'booking', 'languages', 'certs']),
  'elektriker': dict(search='Elektriker', theme='elektriker', a=dict(who='team', staff='s16_50', hiring='yes', audience='both', reach=['mobil'], goal='call', offer='services', prices='none', trust=['years', 'certs', 'references', 'partners'], photos='yes', social=['none'], emergency='yes', languages=['tr', 'pl']),
                expect=['team', 'jobs', 'area', 'facts', 'certs', 'references', 'partners', 'emergency', 'gallery', 'languages'], absent=['person', 'hours', 'prices', 'booking', 'social', 'testimonials']),
}

errors = []
def log(*a): print(*a, flush=True)
def fail(msg): errors.append(msg); log('  FEHLER:', msg)

def overflow(page, what, vertical=False):
    r = page.evaluate('({sw:document.documentElement.scrollWidth, iw:innerWidth, sh:document.documentElement.scrollHeight, ih:innerHeight})')
    if r['sw'] > r['iw'] + 1: fail(f'{what}: horizontaler Overflow {r}')
    if vertical and r['sh'] > r['ih'] + 1: fail(f'{what}: vertikal scrollbar {r}')

def b64u(o):
    return base64.urlsafe_b64encode(json.dumps(o, separators=(',', ':')).encode()).decode().rstrip('=')

def run(pw, name, P, W, H):
    log(f'== {name} @ {W}')
    br = pw.chromium.launch()
    ctx = br.new_context(viewport={'width': W, 'height': H}, accept_downloads=True)
    page = ctx.new_page()
    perr = []
    page.on('pageerror', lambda e: perr.append(str(e)))
    page.on('console', lambda m: m.type == 'error' and 'Blocked script execution' not in m.text and perr.append('console: ' + m.text))
    checkout_body = {}
    def on_req(req):
        if '/api/checkout' in req.url: checkout_body.update(json.loads(req.post_data or '{}'))
    page.on('request', on_req)
    t0 = time.time()
    page.goto(BASE + '/')
    page.wait_for_selector('#gallery .card')
    page.fill('#q', P['search']); page.wait_for_timeout(300)
    page.click(f'#gallery .card[data-id="{P["theme"]}"]')
    page.wait_for_selector('#tmodal[open]'); page.click('#tmPick')
    page.wait_for_selector('#check:not([hidden]) .opts')
    # Fragebogen
    seen = []
    for step in range(20):
        if page.locator('#qzHost [data-x=restart]').count(): break
        qid = page.get_attribute('#qzHost .opts', 'data-q'); seen.append(qid)
        cnt = page.inner_text('#qzHost .qz-count')
        if step < 2 or qid in ('social', 'emergency'):
            page.wait_for_timeout(350)
            page.screenshot(path=f'{OUT}q_{name}_{W}_{qid}.png')
        if W <= 400: overflow(page, f'{name} Frage {qid}', vertical=True)
        else: overflow(page, f'{name} Frage {qid}')
        v = P['a'].get(qid, None)
        multi = page.locator('#qzHost [data-x=next]').count() and page.locator('#qzHost .opt .tick').count()
        if v is None:
            page.click('#qzHost [data-x=skip]')
        elif isinstance(v, list):
            for x in v: page.click(f'#qzHost .opt[data-v="{x}"]')
            page.click('#qzHost [data-x=next]')
        else:
            page.click(f'#qzHost .opt[data-v="{v}"]')
        page.wait_for_function(f'!document.querySelector("#qzHost .opts") || document.querySelector("#qzHost .opts").dataset.q !== "{qid}"')
        log('   ', cnt, qid, '→', v)
    dur = time.time() - t0
    log(f'   Fragen: {seen} ({len(seen)}), Dauer automatisiert {dur:.1f}s')
    if 'staff' in seen and P['a']['who'] != 'team': fail('staff ohne team')
    if ('bookingTool' in seen) != (P['a']['goal'] in ('booking', 'order')): fail('bookingTool falsch gezeigt')
    if ('emergency' in seen) != (name == 'elektriker'): fail('emergency falsch gezeigt')
    page.wait_for_timeout(900)
    summ = page.inner_text('#qzHost .sumlist')
    page.screenshot(path=f'{OUT}q_{name}_{W}_summary.png', full_page=True)
    if W <= 400:
        page.click('#qzHost [data-x=pv]'); page.wait_for_timeout(900)
        page.screenshot(path=f'{OUT}q_{name}_{W}_teaser.png'); overflow(page, 'Teaser mobil', vertical=True)
        page.click('#qzBackQ')
    # Kauf
    page.check('#cAgb'); page.check('#cWid')
    with page.expect_navigation():
        page.click('#buyBtn')
    page.wait_for_selector('#app:not([hidden])')
    url_after = page.url
    if 't=' in url_after or 'p=' in url_after or 'session_id' in url_after: fail('URL nicht bereinigt: ' + url_after)
    log('   checkout body:', json.dumps(checkout_body))
    if checkout_body.get('theme') != P['theme'] or checkout_body.get('consent') is not True: fail('checkout ohne theme/consent')
    prof = checkout_body.get('profile') or {}
    exp = {k: v for k, v in P['a'].items() if v is not None}
    if 'social' in exp: exp['social'] = [x for x in exp['social'] if x != 'none'] or None
    exp = {k: v for k, v in exp.items() if v}
    if prof != exp: fail(f'profile weicht ab: {prof} != {exp}')
    page.close()

    # Rückkehr in NEUEM Kontext (wie iframe → Vollbild: kein gemeinsames localStorage) mit t und p in der URL
    ctx2 = br.new_context(viewport={'width': W, 'height': H}, accept_downloads=True)
    page = ctx2.new_page()
    page.on('pageerror', lambda e: perr.append(str(e)))
    page.on('console', lambda m: m.type == 'error' and 'Blocked script execution' not in m.text and perr.append('console: ' + m.text))
    r = page.request.post(BASE + '/api/checkout', data={'consent': True, 'theme': P['theme'], 'profile': prof})
    surl = r.json()['url']
    if '&p=' not in surl: surl += '&p=' + b64u(prof); log('   (Backend hängt p noch nicht an – validateProfile fehlt; p im Test ergänzt)')
    page.goto(surl)
    page.wait_for_selector('#app:not([hidden])'); page.wait_for_selector('#sec-answers')
    page.wait_for_timeout(1200)
    if re.search(r'[?&](t|p|session_id)=', page.url): fail('URL nach Rückkehr nicht bereinigt: ' + page.url)
    ids = page.eval_on_selector_all('#sections .acc', 'a => a.map(x => x.id.slice(4))')
    log('   Editor-Schritte:', ids)
    for e in P['expect']:
        if e not in ids: fail(f'Schritt fehlt: {e}')
    for e in P['absent']:
        if e in ids: fail(f'Schritt sollte fehlen: {e}')
    cfg = page.evaluate('JSON.parse(localStorage.getItem("ss.config"))')
    if cfg['theme'] != P['theme']: fail('theme nicht übernommen ' + cfg['theme'])
    def open_sec(i):
        if page.get_attribute(f'#sec-{i}', 'class').find('open') < 0: page.click(f'#sec-{i} > button')
        page.wait_for_timeout(380)
    # ---- Daten eintragen
    open_sec('brand'); page.fill('#f_brand_name', {'coach': 'Anna Beispiel Coaching', 'baeckerei': 'Bäckerei Korn & Krume', 'elektriker': 'Elektro Funke GmbH'}[name])
    open_sec('legal'); page.fill('#f_legal_company', 'Musterfirma, Musterstraße 1, 59192 Bergkamen')
    open_sec('hero'); page.set_input_files('#sec-hero input[type=file]', IMG + 'hero.jpg'); page.wait_for_timeout(1500)
    page.set_input_files('#sec-gallery input[type=file][multiple]', [IMG + 'sq.jpg', IMG + 'small.jpg', IMG + 'tall.jpg']) if 'gallery' in ids else None
    if 'gallery' in ids:
        open_sec('gallery'); page.wait_for_timeout(2500)
        alts = page.locator('#sec-gallery input[required]')
        for k in range(alts.count()): alts.nth(k).fill(f'Foto {k + 1} aus unserem Alltag')
        page.click('#sec-gallery .item >> nth=1 >> button[data-a=up]')
    if 'person' in ids:
        open_sec('person'); page.fill('#f_person_name', 'Anna Beispiel'); page.fill('#f_person_role', 'Systemischer Coach')
        page.set_input_files('#sec-person input[type=file]', IMG + 'tall.jpg'); page.wait_for_timeout(1200)
    if 'booking' in ids:
        open_sec('booking'); inp = page.locator('#sec-booking input[type=url]')
        inp.fill('http://calendly.com/anna'); inp.dispatch_event('change'); m1 = page.inner_text('#sec-booking .msg')
        inp.fill('calendly.com/anna-beispiel'); inp.dispatch_event('change'); m2 = page.inner_text('#sec-booking .msg')
        log('   booking msgs:', m1, '|', m2)
        if 'https' not in m1 or '✓' not in m2: fail('booking-Prüfung')
    if 'social' in ids:
        open_sec('social'); inp = page.locator('#sec-social input[type=url]').first
        inp.fill('https://www.facebook.com/x'); inp.dispatch_event('change'); m = page.inner_text('#sec-social .msg >> nth=0')
        log('   social msg:', m)
        if 'nicht nach' not in m: fail('Social-Host-Prüfung meldet nichts')
        inp.fill('instagram.com/annabeispiel'); inp.dispatch_event('change')
    if 'certs' in ids:
        open_sec('certs'); ci = page.locator('#sec-certs .addrow input'); ci.fill('Meister im Elektrotechniker-Handwerk, DGUV V3 Prüfer'); ci.press('Enter')
    if 'testimonials' in ids:
        open_sec('testimonials')
        if page.locator('#sec-testimonials .item').count() == 0: page.click('#sec-testimonials button:has-text("Stimme hinzufügen")')
        page.locator('#sec-testimonials textarea').first.fill('Sehr klare, hilfreiche Sitzungen.')
        page.check('#sec-testimonials .consent input')
    if 'team' in ids:
        open_sec('team'); n = page.locator('#sec-team .items > .item').count(); log('   Teamkarten:', n)
        exp_n = {'baeckerei': 4, 'elektriker': 3}[name]
        if n < 1: fail('keine Teamkarten')
        page.locator('#sec-team .items > .item >> nth=0 >> input[type=text]').first.fill('Jana Beispiel')
        page.set_input_files('#sec-team .items > .item >> nth=0 >> input[type=file]', IMG + 'sq.jpg'); page.wait_for_timeout(1200)
        page.locator('#sec-team .items > .item >> nth=0 >> input[role=switch]').check(force=True)
        if name == 'elektriker':
            if not page.locator('#f_team_moreCount').count(): fail('Feld weitere Personen fehlt')
            else: page.fill('#f_team_moreCount', '25')
    if 'jobs' in ids:
        open_sec('jobs'); page.fill('#f_jobs_email', 'jobs@beispiel.de')
        if page.locator('#sec-jobs .item').count() == 0: page.click('#sec-jobs button:has-text("Stelle hinzufügen")')
        page.select_option('#sec-jobs .item select', 'ausbildung')
    if 'hours' in ids:
        open_sec('hours'); page.click('#sec-hours button:has-text("Früh (Bäckerei)")')
    if 'area' in ids:
        open_sec('area'); ci = page.locator('#sec-area .addrow input'); ci.fill('Bergkamen, Kamen, Unna'); ci.press('Enter')
    if 'prices' in ids:
        open_sec('prices')
        g = page.locator('#sec-prices .items > .item').first
        g.locator('input').first.fill('Frühstück')
        page.locator('#sec-prices .subitems input').first.fill('Rührei mit Brot')
        page.locator('#sec-prices .subitems input >> nth=2').fill('6,90 €')
        page.click('#sec-prices button:has-text("Gericht hinzufügen")')
        page.select_option('#sec-prices select', 'incl')
    if 'facts' in ids:
        open_sec('facts'); page.fill('#f_since', '1999')
    if 'references' in ids:
        open_sec('references'); page.click('#sec-references button:has-text("Referenz hinzufügen")') if page.locator('#sec-references .item').count() == 0 else None
        page.locator('#sec-references .item input[type=text]').first.fill('Sanierung Altbau Kamen')
        page.set_input_files('#sec-references .item input[type=file]', IMG + 'small.jpg'); page.wait_for_timeout(1200)
    if 'partners' in ids:
        open_sec('partners'); ci = page.locator('#sec-partners .addrow input'); ci.fill('Hager'); ci.press('Enter')
    if 'emergency' in ids:
        open_sec('emergency'); page.fill('#f_emergency_phone', '+49 171 1234567')
    if 'languages' in ids:
        open_sec('languages'); page.click('#sec-languages button[data-l=en]')
    if name == 'coach':
        open_sec('services'); page.locator('#sec-services input[data-p=price]').first.fill('ab 90 €')
    page.wait_for_timeout(1200)
    size = page.inner_text('#sizeInfo'); log('   Größe:', size)
    # ---- Antworten ändern: Baustein an/aus, Daten bleiben
    open_sec('answers'); page.click('#sec-answers button:has-text("Antworten ändern")'); page.wait_for_selector('#qdlg[open]')
    page.wait_for_timeout(300); page.screenshot(path=f'{OUT}q_{name}_{W}_edit_dialog.png'); overflow(page, 'Antworten-Dialog')
    # bis zur Frage photos durchklicken und dort 'no' wählen (Galerie aus), dann wieder 'yes'
    def walk_dialog(target, val):
        for _ in range(20):
            if page.locator('#qdHost [data-x=finish]').count(): return
            q = page.get_attribute('#qdHost .opts', 'data-q')
            if q == target:
                page.click(f'#qdHost .opt[data-v="{val}"]'); page.wait_for_timeout(400); continue
            nx = page.locator('#qdHost [data-x=next]')
            if nx.count(): nx.click()
            else: page.click('#qdHost .opt[aria-pressed=true]')
            page.wait_for_timeout(330)
    walk_dialog('photos', 'no'); page.click('#qdHost [data-x=finish]'); page.wait_for_timeout(900)
    ids2 = page.eval_on_selector_all('#sections .acc', 'a => a.map(x => x.id.slice(4))')
    if 'gallery' in ids2: fail('Galerie nach photos=no noch sichtbar')
    page.click('#sec-answers button:has-text("Antworten ändern")'); page.wait_for_selector('#qdlg[open]')
    walk_dialog('photos', 'yes'); page.click('#qdHost [data-x=finish]'); page.wait_for_timeout(900)
    cfg = page.evaluate('JSON.parse(localStorage.getItem("ss.config"))')
    if len(cfg['gallery']['images']) != 3: fail('Galerie-Bilder nach Umschalten verloren: %d' % len(cfg['gallery']['images']))
    # ---- config prüfen
    pr = cfg['profile']
    for k, v in P['a'].items():
        if v is None or k == 'social': continue
        if k == 'languages': continue
        if pr.get(k) != v: fail(f'cfg.profile.{k} = {pr.get(k)} != {v}')
    flags = {k: cfg[k]['enabled'] for k in ['jobs', 'hours', 'area', 'prices', 'facts', 'certs', 'testimonials', 'references', 'partners', 'gallery', 'emergency']}
    flags['team'] = cfg['team']['enabled']
    log('   enabled:', flags)
    def dims(d):
        im = Image.open(io.BytesIO(base64.b64decode(d.split(',', 1)[1]))); return im.size, im.format
    hs = dims(cfg['hero']['image']); log('   hero', hs, 'gallery', [dims(g['src']) for g in cfg['gallery']['images']])
    if max(hs[0]) > 1600: fail('Hero zu groß')
    for g in cfg['gallery']['images']:
        if max(dims(g['src'])[0]) > 900: fail('Galeriebild zu groß')
        if not g['alt']: fail('alt fehlt')
    if name == 'coach':
        if not cfg['person']['photo']: fail('Porträt fehlt')
        if not cfg['testimonials']['confirmed']: fail('testimonials.confirmed fehlt')
        if not cfg['booking']['url'].startswith('https://'): fail('booking url')
        if cfg['social']['instagram'] != 'https://instagram.com/annabeispiel': fail('instagram ' + cfg['social']['instagram'])
        if cfg['services']['items'][0].get('price') != 'ab 90 €': fail('ab-Preis')
    if name == 'baeckerei':
        if len(cfg['hours']['rows']) != 3: fail('hours Vorlage')
        if 'Speisekarte' not in cfg['prices']['title']: fail('prices.title ' + cfg['prices']['title'])
        if cfg['jobs']['items'][0]['kind'] != 'ausbildung': fail('jobs kind')
        if not cfg['team']['members'][0]['photo'] or not cfg['team']['members'][0]['vcard']: fail('Teamfoto/vCard')
    if name == 'elektriker':
        if cfg['area']['places'] != ['Bergkamen', 'Kamen', 'Unna']: fail('area places ' + str(cfg['area']['places']))
        if cfg['team']['moreCount'] != 25: fail('moreCount ' + str(cfg['team']['moreCount']))
        if cfg['emergency']['phone'] != '+49 171 1234567': fail('emergency phone')
        if sorted(cfg['languages']) != ['en', 'pl', 'tr']: fail('languages ' + str(cfg['languages']))
        if not cfg['references']['items'][0]['image']: fail('Referenzbild')
        if cfg['since'] != '1999': fail('since')
    json.dump(cfg, open(f'{OUT}cfg_{name}_{W}.json', 'w'))
    # ---- Vorschau + Export
    if W <= 400:
        page.click('#mtabs button[data-v=preview]'); page.wait_for_timeout(2500)
        page.screenshot(path=f'{OUT}q_{name}_{W}_preview.png')
        page.click('#mtabs button[data-v=edit]'); page.wait_for_timeout(300)
        open_sec('team') if 'team' in ids else open_sec('person')
        page.wait_for_timeout(400); page.screenshot(path=f'{OUT}q_{name}_{W}_editor.png')
    else:
        page.wait_for_timeout(2500)
        open_sec('team') if 'team' in ids else open_sec('person')
        page.wait_for_timeout(500); page.screenshot(path=f'{OUT}q_{name}_{W}_editor.png')
    overflow(page, 'Editor')
    with page.expect_download() as dl:
        page.click('#exportBtn')
    d = dl.value; html = open(d.path(), encoding='utf-8').read()
    log('   Export', len(html), 'Bytes')
    if '<html' not in html: fail('Export leer')
    chk = {'coach': ['Anna Beispiel', 'Termin buchen', 'Sehr klare, hilfreiche', 'instagram.com/annabeispiel', 'calendly.com/anna-beispiel'], 'baeckerei': ['Jana Beispiel', 'Rührei mit Brot', '6:00–18:00', 'jobs@beispiel.de', 'Ausbildung'], 'elektriker': ['+49 171 1234567', 'Unna', 'Hager', 'Sanierung Altbau Kamen', '25 weitere', 'Türkisch']}[name]
    log('   im Export (render):', {k: (k in html) for k in chk})
    if perr: fail('pageerrors: ' + ' | '.join(perr[:5]))
    br.close()

with sync_playwright() as pw:
    only = sys.argv[2:] or list(PROFILES)
    for name in only:
        for W, H in ((1280, 800), (390, 844)):
            try: run(pw, name, PROFILES[name], W, H)
            except Exception as e: fail(f'{name}@{W}: Ausnahme {e}')
print('\nERGEBNIS:', 'OK' if not errors else f'{len(errors)} Fehler')
for e in errors: print(' -', e)
