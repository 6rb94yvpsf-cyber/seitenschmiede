# Browser-Check der Profil-Kombinationen (nach: node test/profile_test.js)
# pageerrors, horizontaler Overflow, leere Abschnitte/Listen, Nav-Überlauf, Lightbox-Tastatur, XSS im DOM
import json, sys, os
from playwright.sync_api import sync_playwright
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out_p')
idx = json.load(open(os.path.join(D, 'index.json')))
only = sys.argv[1:]
pages = []
for e in idx:
    if only and not any(o in e['id'] for o in only): continue
    pages += [e['id'], e['id'] + '_t', e['id'] + '_tf']
if not only or 'extra' in only: pages += ['xss', 'export8']
SHOTS = os.environ.get('SHOTS', '')
CHECK = r"""() => {
  const out = {sw: document.documentElement.scrollWidth, iw: innerWidth, empty: [], emptyList: [], navOver: false, wide: []};
  document.querySelectorAll('main section, main .tile, main article, .card, .member').forEach(s => {
    const r = s.getBoundingClientRect();
    if (s.closest('[hidden]')) return;
    const txt = (s.innerText || '').trim();
    if (!txt && !s.querySelector('img,svg')) out.empty.push((s.id || s.className).slice(0, 40));
    if (r.height < 30) out.empty.push('flach:' + (s.id || s.className).slice(0, 40));
  });
  document.querySelectorAll('main ul, main ol, main table tbody, footer ul').forEach(l => { if (!l.children.length) out.emptyList.push(l.className); });
  const nav = document.querySelector('.nav-in');
  if (nav && nav.scrollWidth > nav.clientWidth + 1) out.navOver = true;
  document.querySelectorAll('.nav-in > *, .nav-r > *').forEach(el => { const r = el.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1)) out.navOver = true; });
  document.querySelectorAll('main *').forEach(el => { const r = el.getBoundingClientRect(); if (r.width && r.right > innerWidth + 2 && !el.closest('.media,.waves,.teaser-fade,.lb') && getComputedStyle(el).position !== 'fixed') out.wide.push((el.className && el.className.baseVal === undefined ? el.className : el.tagName).toString().slice(0, 30)); });
  out.wide = [...new Set(out.wide)].slice(0, 5);
  out.onAttrs = [...document.querySelectorAll('*')].filter(el => [...el.attributes].some(a => /^on/i.test(a.name))).length;
  out.scripts = document.scripts.length;
  out.badHref = [...document.querySelectorAll('[href],[src]')].map(el => el.getAttribute('href') || el.getAttribute('src')).filter(u => /^\s*(javascript|data:text\/html|vbscript)/i.test(u)).length;
  return out;
}"""
bad = 0
with sync_playwright() as p:
    b = p.chromium.launch()
    for name in pages:
        for w, h in [(1280, 800), (390, 844)]:
            pg = b.new_page(viewport={'width': w, 'height': h})
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)[:120]))
            pg.on('dialog', lambda d: (errs.append('DIALOG ' + d.message), d.dismiss()))
            pg.goto('file://' + os.path.join(D, name + '.html'))
            pg.wait_for_timeout(250)
            H = pg.evaluate('document.documentElement.scrollHeight')
            if not (name.endswith('_t') or name.endswith('_tf')):
                for y in range(0, H, 600): pg.evaluate(f'scrollTo(0,{y})'); pg.wait_for_timeout(25)
                pg.evaluate('document.querySelectorAll(".reveal").forEach(e=>e.classList.add("in"))')
                pg.evaluate('scrollTo(0,0)')
            pg.wait_for_timeout(500)
            r = pg.evaluate(CHECK)
            lb = ''
            if w == 1280 and pg.locator('[data-lb="gal"]').count() > 1:
                pg.locator('[data-lb="gal"]').first.click(); pg.wait_for_timeout(100)
                vis = pg.evaluate('!document.getElementById("lb").hidden')
                foc = pg.evaluate('document.activeElement.className')
                s1 = pg.evaluate('document.querySelector("#lb img").src.slice(-20)')
                pg.keyboard.press('ArrowRight'); s2 = pg.evaluate('document.querySelector("#lb img").src.slice(-20)')
                pg.keyboard.press('Tab'); pg.keyboard.press('Tab'); pg.keyboard.press('Tab'); f2 = pg.evaluate('!!document.activeElement.closest("#lb")')
                pg.keyboard.press('Escape'); pg.wait_for_timeout(50)
                closed = pg.evaluate('document.getElementById("lb").hidden'); back = pg.evaluate('document.activeElement.getAttribute("data-lb")')
                okl = vis and foc == 'lb-x' and s1 != s2 and f2 and closed and back == 'gal'
                lb = 'lightbox ok' if okl else f'LIGHTBOX FAIL vis={vis} foc={foc} nav={s1!=s2} trap={f2} closed={closed} back={back}'
                if not okl: bad += 1
            problems = []
            if errs: problems.append('errors ' + str(errs))
            if r['sw'] > r['iw']: problems.append(f"overflow sw={r['sw']}")
            if r['empty']: problems.append('leer ' + str(r['empty'][:6]))
            if r['emptyList']: problems.append('leere Liste ' + str(r['emptyList'][:4]))
            if r['navOver']: problems.append('nav-overflow')
            if r['wide']: problems.append('zu breit ' + str(r['wide']))
            if r['onAttrs'] or r['badHref'] or r['scripts'] != 1: problems.append(f"DOM on*={r['onAttrs']} badHref={r['badHref']} scripts={r['scripts']}")
            if problems: bad += 1
            print(name.ljust(26), w, 'H', H, 'OK' if not problems else ' | '.join(problems), lb, flush=True)
            if SHOTS and (SHOTS == 'all' or any(s in name for s in SHOTS.split(','))):
                pg.screenshot(path=os.path.join(D, f'shot_{name}_{w}.png'), full_page=True)
            pg.close()
    b.close()
print('FEHLER' if bad else 'ALLE OK', bad)
sys.exit(1 if bad else 0)
