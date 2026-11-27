// Profil-Kombinationen (NACHTRAG 2): rendert ≥24 Varianten über alle 8 Familien + XSS- und Größen-Checks.
// Aufruf: node test/profile_test.js  → schreibt test/out_p/*.html, danach python3 test/profile_pw.py
'use strict';
const fs = require('fs'), path = require('path');
const T = require('../lib/template'), TH = require('../lib/themes');
const OUT = path.join(__dirname, 'out_p'); fs.mkdirSync(OUT, { recursive: true });
const img = (f) => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(__dirname, 'img', f)).toString('base64');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.error('FAIL', m); } };

const BASE = { brand: { name: 'Muster & Söhne GmbH' }, contact: { company: 'Muster & Söhne GmbH', street: 'Hauptstraße 12', city: '59192 Bergkamen', phone: '+49 (0)2307 123456', email: 'info@example.com' }, legal: { representative: 'Erika Muster', register: 'Amtsgericht Hamm, HRB 0000' } };

/* Editor-Daten simulieren: nur Bausteine füllen, die der Fragebogen aktiviert hat */
function fill(cfg, pr, opt) {
  if (opt.raw) return cfg; // frisch aus buildConfig: Platzhalter dürfen keine leeren Abschnitte erzeugen
  const P = pr.photos === 'yes';
  if (cfg.person) Object.assign(cfg.person, { name: 'Erika Muster', role: 'Inhaberin', text: 'Ich bin seit vielen Jahren in {ort} für meine Kundinnen und Kunden da.\n\nPersönlich, verlässlich und mit Zeit für Ihre Fragen.', photo: P ? img('p0.jpg') : '' });
  if (cfg.team && cfg.team.members) {
    const names = ['Anna Schmidt', 'Mehmet Yılmaz', 'Jörg Weiß-Brückner', 'Katarzyna Nowak', 'Li Wei', 'Sam O\'Neil'];
    cfg.team.members = cfg.team.members.map((m, i) => Object.assign(m, { name: names[i % 6], role: ['Meisterin', 'Projektleitung', 'Kundendienst', 'Ausbildung'][i % 4], phone: '+49 2307 1234-' + (10 + i), email: 'person' + i + '@example.com', vcard: i % 2 === 0, photo: P && i < 4 ? img('p' + (i % 4) + '.jpg') : '' }));
    if (pr.staff === 's16_50') cfg.team.moreCount = 28; if (pr.staff === 's50') cfg.team.moreCount = 140;
  }
  if (cfg.jobs) { cfg.jobs.items.push({ title: 'Auszubildende/r (m/w/d)', kind: 'ausbildung', text: 'Start zum 1. August. Wir freuen uns auf Ihre Bewerbung.' }); cfg.jobs.items[0].text = 'Unbefristet, faire Bezahlung, festes Team.'; cfg.jobs.email = 'jobs@example.com'; }
  if (cfg.hours) cfg.hours.rows = [{ days: 'Mo–Fr', time: '08:00–18:00' }, { days: 'Sa', time: '09:00–13:00' }, { days: 'So', time: 'geschlossen' }];
  if (cfg.area) cfg.area.places = ['Bergkamen', 'Kamen', 'Unna', 'Lünen', 'Werne', 'Hamm', 'Dortmund-Ost', 'Bönen', 'Holzwickede'];
  if (cfg.booking) cfg.booking.url = 'https://calendly.com/muster/termin';
  if (cfg.prices) {
    if (cfg.prices.style === 'menu') cfg.prices.groups = [{ name: 'Vorspeisen', items: [{ name: 'Tomatensuppe', desc: 'mit Basilikum und Croûtons', price: '6,50 €' }, { name: 'Bruschetta', desc: '', price: '7,90 €' }] }, { name: 'Hauptgerichte', items: [{ name: 'Rinderroulade nach Hausfrauenart mit Rotkohl und Klößen', desc: 'Sonntags', price: '18,90 €' }, { name: 'Gemüsecurry', desc: 'vegan', price: '13,50 €' }] }];
    else if (cfg.prices.style === 'courses') cfg.prices.groups = [{ name: 'Wochenplan', items: [{ name: 'Einsteigerkurs', desc: 'Mo 18:00–19:00', price: '12 €' }, { name: 'Fortgeschrittene', desc: 'Mi 19:15–20:30', price: '' }, { name: 'Wochenend-Workshop', desc: 'Sa 10:00–14:00', price: '45 €' }] }];
    else if (cfg.prices.groups[0]) { cfg.prices.groups[0].name = 'Leistungen'; cfg.prices.groups[0].items.forEach((it, i) => { it.price = (29 + i * 10) + ' €'; it.desc = i === 1 ? 'pro Stunde' : ''; }); }
    if (pr.prices === 'from') cfg.services.items.forEach((s, i) => { s.price = (49 + i * 20) + ' €'; });
  }
  if (cfg.facts) { cfg.since = '1998'; cfg.facts.items = [{ value: '1.200+', label: 'zufriedene Kunden' }, { value: '24 h', label: 'Rückruf' }]; }
  if (cfg.certs) cfg.certs.items = ['Meisterbetrieb (Handwerkskammer Dortmund)', 'Fachbetrieb nach WHG', 'Zertifiziert nach DIN EN ISO 9001'];
  if (cfg.testimonials) { cfg.testimonials.confirmed = opt.unconfirmed ? false : true; cfg.testimonials.items = [{ text: 'Pünktlich, sauber, freundlich. Gerne wieder!', name: 'Familie K.', context: 'Bergkamen' }, { text: 'Sehr gute Beratung und faire Preise.', name: 'Thomas R.', context: '' }]; }
  if (cfg.references) cfg.references.items = [{ title: 'Altbau in Kamen', text: 'Komplettsanierung in 6 Wochen.', image: P ? img('g1.jpg') : '' }, { title: 'Bürogebäude Unna', text: 'Ausführung im laufenden Betrieb.', image: P ? img('g2.jpg') : '' }, { title: 'Einfamilienhaus', text: '', image: '' }];
  if (cfg.partners) cfg.partners.items = ['Viessmann', 'Geberit', 'Grohe'];
  if (P) { cfg.hero.image = img('hero.jpg'); if (cfg.gallery) cfg.gallery.images = Array.from({ length: opt.gal || 6 }, (_, i) => ({ src: img('g' + i + '.jpg'), alt: 'Projektfoto ' + (i + 1) })); if (pr.offer === 'products') cfg.services.items.forEach((s, i) => { s.image = img('p' + (i % 4) + '.jpg'); }); }
  if (cfg.social) for (const k of Object.keys(cfg.social)) cfg.social[k] = { instagram: 'https://www.instagram.com/muster', facebook: 'https://facebook.com/muster', linkedin: 'https://www.linkedin.com/company/muster', youtube: 'https://youtube.com/@muster', tiktok: 'https://www.tiktok.com/@muster', google: 'https://g.page/muster' }[k];
  if (cfg.emergency) Object.assign(cfg.emergency, { phone: '0171 1234567', text: 'Rund um die Uhr für Sie erreichbar.' });
  if (pr.languages && pr.languages.includes('other')) cfg.languagesMore = 'Italienisch, Griechisch';
  return cfg;
}

const C = [
  ['maler', { who: 'team', staff: 's2_5', hiring: 'yes', audience: 'b2c', reach: ['mobil'], goal: 'request', offer: 'services', prices: 'from', trust: ['years', 'certs', 'reviews'], photos: 'yes', social: ['instagram', 'facebook'], emergency: 'no' }],
  ['elektriker', { who: 'team', staff: 's6_15', hiring: 'no', audience: 'both', reach: ['mobil', 'vorort'], goal: 'call', offer: 'services', prices: 'none', trust: ['references'], photos: 'no', emergency: 'yes', languages: ['tr', 'pl'] }],
  ['kfz-werkstatt', { who: 'team', staff: 's16_50', hiring: 'yes', audience: 'b2c', reach: ['vorort'], goal: 'booking', bookingTool: 'link', offer: 'services', prices: 'list', trust: ['years', 'partners'], photos: 'yes', social: ['google'], emergency: 'yes' }],
  ['schluesseldienst', { who: 'solo', hiring: 'no', audience: 'b2c', reach: ['mobil'], goal: 'call', offer: 'services', prices: 'from', photos: 'no', emergency: 'yes' }, { raw: true }],
  ['restaurant', { who: 'team', staff: 's6_15', hiring: 'yes', audience: 'b2c', reach: ['vorort'], goal: 'visit', offer: 'menu', prices: 'list', trust: ['reviews'], photos: 'yes', social: ['instagram'], languages: ['en'] }, { gal: 8 }],
  ['baeckerei', { who: 'team', staff: 's2_5', hiring: 'yes', audience: 'b2c', reach: ['vorort'], goal: 'order', bookingTool: 'none', offer: 'products', prices: 'from', trust: ['years'], photos: 'yes' }],
  ['modeboutique', { who: 'solo', audience: 'b2c', reach: ['vorort', 'online'], goal: 'visit', offer: 'products', prices: 'none', trust: [], photos: 'yes', social: ['instagram', 'tiktok'] }],
  ['friseur', { who: 'team', staff: 's2_5', hiring: 'yes', audience: 'b2c', reach: ['vorort'], goal: 'booking', bookingTool: 'link', offer: 'services', prices: 'list', trust: ['reviews', 'certs'], photos: 'yes', social: ['instagram'], languages: ['tr', 'ar'] }],
  ['zahnarzt', { who: 'team', staff: 's6_15', hiring: 'yes', audience: 'b2c', reach: ['vorort'], goal: 'booking', bookingTool: 'link', offer: 'services', prices: 'none', trust: ['certs'], photos: 'no', languages: ['en', 'ru'] }],
  ['pflegedienst', { who: 'team', staff: 's50', hiring: 'yes', audience: 'b2c', reach: ['mobil'], goal: 'call', offer: 'services', prices: 'none', trust: ['years', 'certs'], photos: 'no', emergency: 'yes', languages: ['pl', 'ru', 'tr'] }],
  ['yoga', { who: 'solo', audience: 'b2c', reach: ['vorort', 'online'], goal: 'booking', bookingTool: 'none', offer: 'courses', prices: 'list', trust: ['reviews'], photos: 'yes', social: ['instagram', 'youtube'] }],
  ['tierarzt', { who: 'team', staff: 's6_15', hiring: 'no', audience: 'b2c', reach: ['vorort'], goal: 'call', offer: 'services', prices: 'none', trust: ['years'], photos: 'no', emergency: 'yes' }, { raw: true }],
  ['fitnessstudio', { who: 'team', staff: 's16_50', hiring: 'yes', audience: 'b2c', reach: ['vorort'], goal: 'booking', bookingTool: 'link', offer: 'courses', prices: 'list', trust: ['reviews', 'partners'], photos: 'yes', social: ['instagram', 'tiktok', 'youtube'] }],
  ['dj', { who: 'solo', audience: 'both', reach: ['mobil'], goal: 'request', offer: 'services', prices: 'from', trust: ['references', 'reviews'], photos: 'yes', social: ['instagram', 'youtube', 'tiktok'] }],
  ['rechtsanwalt', { who: 'team', staff: 's2_5', hiring: 'no', audience: 'both', reach: ['vorort', 'online'], goal: 'request', offer: 'services', prices: 'none', trust: ['years', 'certs'], photos: 'no', social: ['linkedin'], languages: ['en'] }],
  ['versicherungsmakler', { who: 'solo', audience: 'b2b', reach: ['mobil', 'online'], goal: 'call', offer: 'services', prices: 'none', trust: ['years', 'partners'], photos: 'yes', social: ['linkedin', 'facebook'] }],
  ['it-service', { who: 'team', staff: 's6_15', hiring: 'yes', audience: 'b2b', reach: ['online', 'mobil'], goal: 'request', offer: 'services', prices: 'from', trust: ['references', 'certs'], photos: 'no', social: ['linkedin'] }],
  ['softwareentwicklung', { who: 'team', staff: 's50', hiring: 'yes', audience: 'b2b', reach: ['online'], goal: 'request', offer: 'products', prices: 'none', trust: ['references'], photos: 'yes', social: ['linkedin', 'youtube'] }],
  ['nachhilfe', { who: 'solo', audience: 'b2c', reach: ['vorort', 'online'], goal: 'booking', bookingTool: 'none', offer: 'courses', prices: 'list', trust: ['reviews'], photos: 'no', languages: ['en', 'other'] }],
  ['sportverein', { who: 'verein', hiring: 'no', audience: 'b2c', reach: ['vorort'], goal: 'visit', offer: 'courses', prices: 'list', trust: ['years', 'partners'], photos: 'yes', social: ['facebook', 'instagram'] }],
  ['kita', { who: 'team', staff: 's6_15', hiring: 'yes', audience: 'b2c', reach: ['vorort'], goal: 'request', offer: 'services', prices: 'none', photos: 'no' }, { raw: true }],
  ['gebaeudereinigung', { who: 'team', staff: 's50', hiring: 'yes', audience: 'b2b', reach: ['mobil'], goal: 'request', offer: 'services', prices: 'from', trust: ['certs', 'references'], photos: 'no', languages: ['pl', 'tr', 'ru', 'ar'] }],
  ['architekt', { who: 'team', staff: 's2_5', hiring: 'no', audience: 'both', reach: ['vorort'], goal: 'request', offer: 'services', prices: 'none', trust: ['references'], photos: 'yes', social: ['instagram', 'linkedin'] }, { gal: 8 }],
  ['hotel', { who: 'team', staff: 's16_50', hiring: 'yes', audience: 'b2c', reach: ['vorort'], goal: 'booking', bookingTool: 'link', offer: 'services', prices: 'list', trust: ['reviews'], photos: 'yes', social: ['google', 'instagram', 'facebook'], languages: ['en'] }],
  ['hofladen', { who: 'verein', audience: 'b2c', reach: ['vorort', 'mobil'], goal: 'order', bookingTool: 'link', offer: 'products', prices: 'list', trust: ['partners'], photos: 'yes' }, { unconfirmed: true }],
  ['steuerberater', { who: 'team', staff: 's16_50', hiring: 'yes', audience: 'b2b', reach: ['vorort', 'online'], goal: 'call', offer: 'services', prices: 'none', trust: ['certs', 'years'], photos: 'no' }, { raw: true }],
  ['hundeschule', { who: 'solo', audience: 'b2c', reach: ['mobil', 'vorort'], goal: 'booking', bookingTool: 'link', offer: 'courses', prices: 'list', trust: ['reviews', 'certs', 'years'], photos: 'yes', social: ['instagram', 'facebook', 'youtube', 'tiktok', 'google', 'linkedin'], emergency: 'no', languages: ['en', 'tr', 'pl', 'ru', 'ar', 'other'] }],
];

const famsSeen = new Set(); const index = [];
const fontBase = 'file://' + path.join(__dirname, '..', 'node_modules', '@fontsource') + '/';
C.forEach(([theme, pr, opt = {}], i) => {
  const cfg = fill(TH.buildConfig(theme, JSON.parse(JSON.stringify(BASE)), { profile: pr }), pr, opt);
  famsSeen.add(cfg.family);
  const id = String(i + 1).padStart(2, '0') + '_' + theme;
  const html = T.render(cfg, { fontMode: 'url', fontBase: fontBase + 'inter/files/' });
  const teaser = T.render(TH.buildConfig(theme, {}, { profile: pr }), { teaser: true, watermark: true, fontMode: 'url', fontBase: fontBase + 'inter/files/' });
  fs.writeFileSync(path.join(OUT, id + '.html'), html);
  fs.writeFileSync(path.join(OUT, id + '_t.html'), teaser);
  const teaserFilled = T.render(cfg, { teaser: true, watermark: true, fontMode: 'url', fontBase: fontBase + 'inter/files/' });
  fs.writeFileSync(path.join(OUT, id + '_tf.html'), teaserFilled);
  ok((teaserFilled.match(/data:image\/(png|jpeg|webp)/g) || []).length <= 1, id + ' Teaser (befüllt) enthält mehr als das Hero-Bild');
  if (cfg.hero.image) ok(/class="hero-(photo|bg)" src="data:image\/jpeg/.test(teaserFilled), id + ' Teaser ohne Hero-Bild');
  index.push({ id, theme, family: cfg.family, raw: !!opt.raw, profile: pr });
  // Struktur-Checks
  ok(!/data:image\/jpeg/.test(teaser.replace(/class="hero-(photo|bg)" src="data:image\/jpeg[^"]*"/g, '')), id + ' Teaser enthält Kundenfotos außer Hero');
  ok(!/id="(jobs|team|galerie|preise|kontakt|impressum)"/.test(teaser), id + ' Teaser enthält volle Abschnitte');
  ok(teaser.length < 120000 || pr.photos === 'yes', id + ' Teaser zu groß ' + teaser.length);
  if (pr.hiring === 'yes' && !opt.raw) ok(/id="jobs"/.test(html) && /Bewerbungen<\/h3>/.test(html), id + ' Jobs/Datenschutz Bewerbungen');
  if ((pr.social || []).length && !opt.raw) ok(/Links zu externen Angeboten/.test(html), id + ' Datenschutz externe Links');
  if (opt.unconfirmed) ok(!/id="stimmen"/.test(html), id + ' unbestätigte Kundenstimmen sichtbar');
  if (pr.emergency === 'yes' && TH.emergencyAllowed(theme)) ok(/class="emg"/.test(teaser), id + ' Notdienst im Teaser');
  const nav = (html.match(/<ul class="nav-links">(.*?)<\/ul>/) || ['', ''])[1];
  ok((nav.match(/<li>/g) || []).length <= 6, id + ' Nav > 6');
  if (pr.goal === 'call' && !opt.raw) ok(/class="btn btn--primary" href="tel:/.test(html), id + ' CTA tel');
  if (pr.bookingTool === 'link' && !opt.raw) ok(/href="https:\/\/calendly\.com\/muster\/termin" target="_blank" rel="noopener"/.test(html), id + ' Booking-Link');
});
ok(famsSeen.size === 8, 'nicht alle Familien: ' + [...famsSeen]);
ok(C.length >= 24, 'zu wenige Kombinationen');

/* ---------- XSS / Validierung ---------- */
const X = '<script>alert(1)</script>', Y = '"><img src=x onerror=alert(1)>', Z = "'><svg/onload=alert(1)>";
const evil = TH.buildConfig('friseur', {}, { profile: { who: 'team', staff: 's2_5', hiring: 'yes', reach: ['vorort', 'mobil'], goal: 'booking', bookingTool: 'link', offer: 'products', prices: 'list', trust: ['years', 'certs', 'reviews', 'references', 'partners'], photos: 'yes', social: ['instagram', 'facebook', 'linkedin', 'youtube', 'tiktok', 'google'], languages: ['en'] } });
Object.assign(evil, {
  person: { enabled: true, name: X, role: Y, text: Z, photo: 'data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+' },
  jobs: { enabled: true, title: X, intro: Y, email: 'a@b.de?subject=x&body=' + X, items: [{ title: Y, kind: '"><b>', text: X }, { title: Z, kind: 'vollzeit', text: Y }] },
  hours: { enabled: true, rows: [{ days: X, time: Y }], note: Z },
  area: { enabled: true, title: X, text: Y, places: [X, Y, Z] },
  prices: { enabled: true, style: '"><x', title: X, note: Y, vatNote: '<x>', groups: [{ name: X, items: [{ name: Y, desc: Z, price: X }] }] },
  facts: { enabled: true, items: [{ value: X, label: Y }] }, since: '"><x',
  certs: { enabled: true, items: [X, Y] },
  testimonials: { enabled: true, confirmed: 'true', items: [{ text: X, name: Y, context: Z }] },
  references: { enabled: true, items: [{ title: X, text: Y, image: 'javascript:alert(1)' }] },
  partners: { enabled: true, items: [X, Y] },
  gallery: { enabled: true, images: [{ src: 'data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==', alt: X }, { src: 'data:image/jpeg;base64,/9j/" onerror="alert(1)', alt: Y }, { src: img('g0.jpg'), alt: Y + X }] },
  booking: { url: 'javascript:alert(1)' },
  social: { instagram: 'https://instagram.com.evil.de/x', facebook: 'https://evil.de/facebook.com', linkedin: 'https://linkedin.com@evil.de/', youtube: 'http://youtube.com/x', tiktok: 'https://www.tiktok.com/@ok"><script>alert(1)</script>', google: 'https://g.page/ok' },
  emergency: { enabled: true, phone: 'javascript:alert(1)', text: X },
  languagesMore: X,
});
evil.team.members = [{ name: X, role: Y, phone: '+49 1"><x', email: 'x"@evil.de', vcard: true, photo: 'data:image/png;base64,AAAA' }, { name: 'Ok; Name,\\ Test', role: 'R;o,le', phone: '+49 30 123', email: 'ok@example.com', vcard: true, photo: '' }];
evil.team.moreCount = '"><x';
evil.hero.image = 'data:image/webp;base64,' + 'A'.repeat(900000);
evil.services.items[0].image = 'data:image/jpeg;base64,/9j/AAAA" onerror=alert(1) x="';
evil.services.items[1].price = X;
const eh = T.render(evil, {});
fs.writeFileSync(path.join(OUT, 'xss.html'), eh);
const tags = eh.replace(/<script>\n\(function clientScript[\s\S]*?<\/script>/, '');
ok(!/<script>alert|<img src=x|<svg\/onload|"\s*on(error|load)=/i.test(tags), 'XSS: Markup eingeschleust');
ok(!/href="javascript:|src="javascript:|data:text\/html|data:image\/svg/i.test(eh), 'XSS: gefährliche URL');
ok(!/instagram\.com\.evil|evil\.de\/facebook|linkedin\.com@evil|http:\/\/youtube|tiktok\.com\/@ok"/.test(eh), 'Social-Host-Spoofing durchgelassen');
ok(/https:\/\/g\.page\/ok/.test(eh), 'gültiger Google-Link fehlt');
ok(!/class="hero-photo"|class="hero-bg"/.test(eh), 'übergroßes Hero-Bild nicht verworfen');
ok(!/id="stimmen"/.test(eh), 'confirmed:"true" (String) darf nicht reichen');
ok(!/mailto:a@b\.de\?subject=x/.test(eh), 'Jobs-Mail mit Parametern');
ok(/BEGIN%3AVCARD/.test(eh) && /FN%3AOk%5C%3B%20Name%5C%2C%5C%5C%20Test/.test(eh), 'vCard-Escaping');
ok((eh.match(/<button type="button" data-lb="gal"/g) || []).length === 1, 'Galerie: nur gültiges Bild');
// Gesamtbudget: 12 große Bilder → nicht alle
const many = TH.buildConfig('fotograf', {}, { profile: { photos: 'yes' } });
const big = 'data:image/jpeg;base64,/9j/' + 'A'.repeat(700000);
many.hero.image = big; many.gallery.images = Array.from({ length: 8 }, () => ({ src: big, alt: '' }));
const mh = T.render(many, {});
ok((mh.match(/data:image\/jpeg/g) || []).length === 3, 'Bildbudget gesamt: ' + (mh.match(/data:image\/jpeg/g) || []).length);
// Alte Aufrufe ohne profile
const old = T.render(TH.buildConfig('maler', {}), {}); ok(/id="angebot"/.test(old) && !/class="emg"/.test(old), 'Alt-config ohne Profil');
ok(T.render({}, {}).length > 1000 && T.render(null).length > 1000, 'leere config');
ok(TH.validateProfile({ who: 'x', reach: 'mobil', hiring: true, __proto__: { goal: 'call' } }).reach[0] === 'mobil', 'validateProfile');
ok(TH.validateProfile({ emergency: 'yes' }, 'friseur').emergency === undefined && TH.validateProfile({ emergency: 'yes' }, 'schluesseldienst').emergency === 'yes', 'emergency nach Kategorie');
ok(TH.listForApi().categories.find((c) => c.id === 'handwerk').emergency === true && TH.listForApi().categories.find((c) => c.id === 'beauty').emergency === false, 'listForApi emergency');

/* ---------- Exportgröße mit 8 Galeriebildern ---------- */
const exp = fill(TH.buildConfig('architekt', JSON.parse(JSON.stringify(BASE)), { profile: { who: 'team', staff: 's2_5', photos: 'yes', trust: ['references'] } }), { photos: 'yes' }, { gal: 8 });
const cfgSize = JSON.stringify(exp).length;
const fd = {}; [400, 500, 600, 700].forEach((w) => { fd[w] = fs.readFileSync(path.join(__dirname, '..', 'node_modules/@fontsource/inter/files/inter-latin-' + w + '-normal.woff2')).toString('base64'); });
fd.heading = { name: 'Fraunces', weight: 500, data: fs.readFileSync(path.join(__dirname, '..', 'node_modules/@fontsource/fraunces/files/fraunces-latin-500-normal.woff2')).toString('base64') };
const eh2 = T.render(exp, { fontMode: 'embed', fontData: fd });
fs.writeFileSync(path.join(OUT, 'export8.html'), eh2);
console.log('Export mit 8 Galeriebildern + Hero + 4 Teamfotos + 2 Referenzbildern: config', (cfgSize / 1024).toFixed(0), 'KB, HTML', (eh2.length / 1024).toFixed(0), 'KB; Bilder im HTML:', (eh2.match(/data:image\/jpeg/g) || []).length);
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index, null, 1));
console.log(C.length, 'Kombinationen,', famsSeen.size, 'Familien,', fails ? fails + ' FEHLER' : 'alle Checks grün');
process.exitCode = fails ? 1 : 0;
