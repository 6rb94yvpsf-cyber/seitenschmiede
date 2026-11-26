const T = require('../lib/themes');
const assert = (c, m) => { if (!c) { console.error('FAIL', m); process.exitCode = 1; } };
function lum(h){const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2];}
const cr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
console.log('Kategorien', T.categories.length, 'Themen', T.themes.length);
const ids = new Set(); const syn = {};
for (const t of T.themes) {
  assert(!ids.has(t.id), 'doppelte id ' + t.id); ids.add(t.id);
  assert(t.synonyms.length >= 4, 'synonyme ' + t.id);
  assert(t.services.length >= 4 && t.services.length <= 6, 'services ' + t.id);
  t.services.forEach(s => { assert(T.ICONS.includes(s.icon), 'icon ' + t.id + ' ' + s.icon); assert(s.title && s.text && s.benefit, 'service feld ' + t.id); });
  assert(t.hero.headline.length <= 45, 'headline lang ' + t.id + ' ' + t.hero.headline.length);
  t.synonyms.forEach(s => { const n = T.norm(s); if (syn[n] && syn[n] !== t.id) console.log('  Synonym doppelt:', n, syn[n], t.id); syn[n] = t.id; });
}
const fams = new Set(T.families.map(f => f.id));
let bad = 0;
for (const c of T.categories) {
  assert(fams.has(c.family), 'family ' + c.id);
  const n = T.themes.filter(t => t.category === c.id).length;
  assert(c.palettes.length === 3, 'paletten ' + c.id);
  for (const p of c.palettes) {
    const on = Math.max(cr(p.accent, '#FFFFFF'), cr(p.accent, '#111111'));
    const d = cr(p.dark, '#F5F5F7'), l = cr(p.light, '#1D1D1F');
    if (on < 4.5 || d < 7 || l < 7) { bad++; console.log('  PALETTE', c.id, p.name, on.toFixed(2), d.toFixed(2), l.toFixed(2)); }
  }
}
console.log('Paletten fehlerhaft:', bad);
for (const q of ['bäcker', 'baeckerei', 'elektrikr', 'anwalt', 'yoga lehrerin', 'hundesalon', 'xyz', 'Physiotherapeutin', 'steuerbüro', 'kfz', 'Tattoo', 'malerbetrieb', 'versicherung', 'friseurin', 'blumen', 'zahnaerztin', 'hochzeit', 'imker']) {
  const r = T.findTheme(q); console.log(JSON.stringify(q).padEnd(20), '→', r.theme.id.padEnd(22), r.score.toFixed(0), r.suggestions.map(s => s.id).join(','));
}
for (const id of ['maler', 'zahnarzt', 'bestatter', 'dj', 'kita']) {
  const c = T.buildConfig(id, { brand: { name: 'Muster GmbH' }, contact: { email: 'a@b.de' } });
  const keys = ['theme','family','brand','colors','ribbon','hero','about','services','highlight','process','team','contact','legal'];
  keys.forEach(k => assert(c[k] !== undefined, 'config ' + id + ' ' + k));
  assert(c.contact.email === 'a@b.de' && c.brand.name === 'Muster GmbH', 'base erhalten ' + id);
}
const keep = T.buildConfig('dj', { colors: { accent: '#123456', dark: '#000000', light: '#ffffff' } });
assert(keep.colors.accent === '#123456', 'farben behalten');
assert(T.buildConfig('dj', { colors: { accent: '#123456' } }, { resetColors: true }).colors.accent !== '#123456', 'reset');
console.log('Größe', require('fs').statSync(__dirname + '/../lib/themes.js').size, 'Bytes; API-Liste', JSON.stringify(T.listForApi()).length, 'Bytes');
