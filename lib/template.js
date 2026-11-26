const WM_CSS = "/* Wasserzeichen */\n.wm{position:fixed;inset:0;z-index:100;pointer-events:none;background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='360' height='240'%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dominant-baseline='middle' transform='rotate(-28 180 120)' font-family='Arial,sans-serif' font-size='44' font-weight='700' letter-spacing='6' fill='rgb(128,128,128)' fill-opacity='.22'%3EVORSCHAU%3C/text%3E%3C/svg%3E\") repeat}\n.wm-band{position:fixed;left:0;right:0;bottom:0;z-index:101;pointer-events:none;background:rgba(17,17,17,.88);color:#fff;text-align:center;font:600 13px/1 var(--font);letter-spacing:.02em;padding:12px 16px}\n";
'use strict';
/* Seitenschmiede – Vorlage. render(config, opts) → komplettes HTML-Dokument.
   Reines Node (CommonJS), keine Abhängigkeiten. Alle Nutzereingaben werden escaped. */

const { resolveFamily, HEADING_URL } = require('./fonts');

/* ---------- Hilfen ---------- */
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ESC[c]);
const escAttr = esc;
const str = (v, max = 600) => (typeof v === 'string' ? v : v == null ? '' : String(v)).replace(/\r\n?/g, '\n').trim().slice(0, max);
const isHex = (h) => typeof h === 'string' && /^#[0-9a-f]{6}$/i.test(h);
const LOGO_RE = /^data:image\/(png|jpeg|webp|svg\+xml);base64,[A-Za-z0-9+/]+={0,2}$/;
const MAIL_RE = /^[^\s@<>"'(),;:\\?&#%]+@[^\s@<>"'(),;:\\?&#%]+\.[^\s@<>"'(),;:\\?&#%]{2,}$/; // ohne ?&#% → kein mailto-Parameter-Einschleusen
const B64_RE = /^[A-Za-z0-9+/]+={0,2}$/;

/* Mehrzeiliger Text → Absätze (Leerzeile) und Zeilenumbrüche */
const paras = (t, cls) => str(t, 4000).split(/\n{2,}/).filter(Boolean)
  .map((p) => `<p class="${cls}">${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
const lines = (t) => esc(t).replace(/\n/g, '<br>');

/* ---------- Farben ---------- */
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
const lum = (h) => { const c = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
function contrast(a, b) { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }
const fmtR = (n) => n.toFixed(1).replace('.', ',') + ':1';
const rgba = (h, a) => { const c = rgb(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
/* Farbe Richtung Ziel schieben, bis Kontrast gegen alle Flächen erreicht ist */
function push(color, target, against, min) {
  let c = color;
  for (let i = 0; i <= 20; i++) {
    c = mix(color, target, i / 20);
    if (against.every((bg) => contrast(c, bg) >= min)) return c;
  }
  return target;
}

function derivePalette(colors) {
  const warnings = [];
  const col = colors && typeof colors === 'object' ? colors : {};
  let accent = isHex(col.accent) ? col.accent.toUpperCase() : '#0068D9';
  let dark = isHex(col.dark) ? col.dark.toUpperCase() : '#0B0B0C';
  let light = isHex(col.light) ? col.light.toUpperCase() : '#F5F5F7';
  if (col.accent != null && col.accent !== '' && !isHex(col.accent)) warnings.push('Die Akzentfarbe war ungültig – wir verwenden Blau (#0068D9).');
  if (contrast(dark, '#F5F5F7') < 7) { warnings.push('Die dunkle Grundfarbe ist zu hell für weißen Text – wir verwenden ein tiefes Schwarz.'); dark = '#0B0B0C'; }
  if (contrast(light, '#1D1D1F') < 7) { warnings.push('Die helle Grundfarbe ist zu dunkel für dunklen Text – wir verwenden ein helles Grau.'); light = '#F5F5F7'; }
  const card = '#FFFFFF';
  const dark2 = mix(dark, '#FFFFFF', 0.06);
  const tileB = mix(light, dark, 0.05);
  let sand = mix(light, accent, 0.07);
  if (contrast(sand, '#1D1D1F') < 7) sand = mix(light, accent, 0.03);
  const warm = mix(light, '#EADCC6', 0.55);
  const lightSurfaces = [light, card, tileB, sand, warm];
  const darkSurfaces = [dark, dark2];

  const cW = contrast('#FFFFFF', accent), cB = contrast('#111111', accent);
  const onAccent = cW >= cB ? '#FFFFFF' : '#111111';
  const best = Math.max(cW, cB);
  if (onAccent === '#111111') warnings.push(`Weißer Text auf Ihrer Akzentfarbe hätte nur ${fmtR(cW)} – wir verwenden dunklen Text (${fmtR(cB)}).`);
  if (best < 4.5) warnings.push(`Ihre Akzentfarbe erreicht auf Buttons nur ${fmtR(best)} (empfohlen sind 4,5:1). Eine kräftigere oder dunklere Farbe ist besser lesbar.`);
  const accentHover = onAccent === '#FFFFFF' ? mix(accent, '#000000', 0.12) : mix(accent, '#000000', 0.08);

  const inkOnLight = push('#1D1D1F', '#000000', lightSurfaces, 7);
  const ink2OnLight = push('#6E6E73', '#1D1D1F', lightSurfaces, 4.5);
  const inkOnDark = push('#F5F5F7', '#FFFFFF', darkSurfaces, 7);
  const ink2OnDark = push(mix('#F5F5F7', dark, 0.38), '#F5F5F7', darkSurfaces, 4.5);
  const linkOnLight = push(accent, '#000000', lightSurfaces, 4.5);
  const linkOnDark = push(accent, '#FFFFFF', darkSurfaces, 4.5);
  if (linkOnLight !== accent && contrast(accent, light) < 3) warnings.push(`Ihre Akzentfarbe ist auf hellem Grund schwach (${fmtR(contrast(accent, light))}) – für Links und kleine Texte verwenden wir automatisch eine dunklere Variante.`);
  if (linkOnDark !== accent && contrast(accent, dark) < 3) warnings.push(`Ihre Akzentfarbe ist auf dunklem Grund schwach (${fmtR(contrast(accent, dark))}) – auf dunklen Flächen verwenden wir automatisch eine hellere Variante.`);

  return {
    accent, onAccent, accentHover, linkOnLight, linkOnDark,
    inkOnLight, ink2OnLight, inkOnDark, ink2OnDark,
    dark, dark2, light, card, tileB, sand, warm,
    glow: mix(dark, accent, 0.35),
    warnings,
  };
}

/* ---------- Icons (24er-Raster, Linien-Stil; n = neutral/currentColor, a = Akzent) ---------- */
const ICONS = {
  code: '<rect class="n" x="3" y="5" width="18" height="14" rx="2"/><path class="n" d="M3 8.5h18"/><path class="a" d="M10 11.5l-2.5 2.5 2.5 2.5M14 11.5l2.5 2.5-2.5 2.5"/>',
  chat: '<path class="n" d="M4 4.5h11a2 2 0 0 1 2 2V12a2 2 0 0 1-2 2H9l-3.5 3v-3H4a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2z"/><path class="n" d="M19.5 8.5a2 2 0 0 1 2 2V15a2 2 0 0 1-2 2h-.5v2.5L16 17h-3.5"/><circle class="af" cx="6.5" cy="9.3" r=".9"/><circle class="af" cx="9.5" cy="9.3" r=".9"/><circle class="af" cx="12.5" cy="9.3" r=".9"/>',
  chart: '<path class="n" d="M3 3v18h18"/><path class="n" d="M7 17v-3M11 17v-5M15 17v-4M19 17V9"/><path class="a" d="M6 11l4.5-4 3.5 2.5L20 4"/>',
  shield: '<path class="n" d="M12 2.5l8 3v6c0 5-3.5 8.8-8 10.5C7.5 20.3 4 16.5 4 11.5v-6z"/><path class="a" d="M8.5 12l2.5 2.5 4.5-5"/>',
  gear: '<circle class="n" cx="12" cy="12" r="6"/><path class="n" d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/><circle class="a" cx="12" cy="12" r="2.2"/>',
  phone: '<path class="n" d="M6.5 3h3L11 7.5 8.8 8.9a11 11 0 0 0 5.3 5.3l1.4-2.2 4.5 1.5v3a2 2 0 0 1-2 2C9.8 18.5 4.5 13 4.5 5a2 2 0 0 1 2-2z"/><path class="a" d="M14.5 3a6.5 6.5 0 0 1 6.5 6.5M14.5 6.5a3 3 0 0 1 3 3"/>',
  cart: '<path class="n" d="M2 3.5h3l2.5 11.5h11l2-8.5H6"/><circle class="a" cx="9.5" cy="19.5" r="1.6"/><circle class="a" cx="17" cy="19.5" r="1.6"/>',
  leaf: '<path class="n" d="M4.5 19.5C4.5 10 10 4.5 20 4c0 10-5.5 15.5-15.5 15.5z"/><path class="a" d="M4.5 19.5L14 10M9 15h4M11.5 12.5V9"/>',
  home: '<path class="n" d="M3 11.5L12 4l9 7.5"/><path class="n" d="M5.5 9.5V20h13V9.5"/><path class="a" d="M10 20v-5.5h4V20"/>',
  heart: '<path class="n" d="M12 20s-8.5-5-8.5-11A4.5 4.5 0 0 1 12 6.5 4.5 4.5 0 0 1 20.5 9c0 6-8.5 11-8.5 11z"/><path class="a" d="M6 12h3l1.5-2.5 2 5 1.5-2.5H18"/>',
  truck: '<path class="n" d="M2 6h12v10H2zM14 9h4.5L22 13v3h-8"/><circle class="a" cx="6" cy="18" r="1.8"/><circle class="a" cx="17.5" cy="18" r="1.8"/>',
  spark: '<path class="a" d="M11 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path class="n" d="M19 2.5v4M17 4.5h4M19 17v4M17 19h4"/>',
  wrench: '<path class="n" d="M14.7 3.3a4.5 4.5 0 0 0-4.4 5.9l-6.6 6.6a2 2 0 0 0 2.8 2.8l6.6-6.6a4.5 4.5 0 0 0 5.9-4.4l-2.7 2.7-2.4-.6-.6-2.4z"/><circle class="af" cx="5.4" cy="17.6" r=".9"/>',
  hammer: '<path class="n" d="M13 8.5L4 17.5a1.6 1.6 0 0 0 2.3 2.3l9-9"/><path class="a" d="M10.5 5.5l3-3 2 .8 5.2 5.2-2.6 2.6-2-2-2.5 2.5-3.6-3.6z"/>',
  brush: '<path class="n" d="M20.5 3.5L12 12"/><path class="n" d="M17.5 3.5l3 3"/><path class="a" d="M11.2 12.8a3.2 3.2 0 0 0-4.6 0C5.2 14.2 6 16.5 3 18.5c3.5 1.8 7.5 1 8.8-1.3a3.2 3.2 0 0 0-.6-4.4z"/>',
  bolt: '<path class="a" d="M13 2.5L4.5 14h6.5l-1 7.5L18.5 10H12z"/>',
  drop: '<path class="n" d="M12 3s-6.5 7-6.5 11.5a6.5 6.5 0 0 0 13 0C18.5 10 12 3 12 3z"/><path class="a" d="M9 15a3 3 0 0 0 3 3"/>',
  flame: '<path class="n" d="M12 21.5a6.5 6.5 0 0 0 6.5-6.5C18.5 9 12 3 12 3s1 4-2.5 6.5C7.5 11 5.5 12.5 5.5 15a6.5 6.5 0 0 0 6.5 6.5z"/><path class="a" d="M12 21.5a3 3 0 0 1-3-3c0-2 3-4.5 3-4.5s3 2.5 3 4.5a3 3 0 0 1-3 3z"/>',
  scissors: '<circle class="n" cx="6" cy="6" r="2.6"/><circle class="n" cx="6" cy="18" r="2.6"/><path class="a" d="M8.2 7.4L20 18M8.2 16.6L20 6"/>',
  cup: '<path class="n" d="M4 8.5h12V14a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M3 21.5h14"/><path class="a" d="M8 2.5c-.9 1 .9 2 0 3.2M12 2.5c-.9 1 .9 2 0 3.2"/>',
  bread: '<path class="n" d="M6 11C3.7 11 3 9.6 3 8.5 3 6 6.5 4 12 4s9 2 9 4.5c0 1.1-.7 2.5-3 2.5v8.5H6z"/><path class="a" d="M9 8.5l1.5 2M12 8l1.5 2M15 8.5l1.5 2"/>',
  fork: '<path class="n" d="M6 3v6.5a2.5 2.5 0 0 0 5 0V3M8.5 3v18"/><path class="a" d="M17.5 21V3c-2.5 1.5-3.5 4.5-3.5 8v3h3.5"/>',
  camera: '<path class="n" d="M4 7h3l1.5-2.5h7L17 7h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle class="a" cx="12" cy="13" r="3.6"/>',
  music: '<path class="n" d="M9 18V5.5l11-2.5V16"/><circle class="a" cx="6.5" cy="18" r="2.5"/><circle class="a" cx="17.5" cy="16" r="2.5"/>',
  dumbbell: '<path class="n" d="M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5"/><path class="a" d="M6.5 12h11"/>',
  paw: '<path class="n" d="M12 12.5c-3 0-5.5 3.2-5.5 5.5 0 1.6 1.4 2.4 2.9 1.9 1-.3 1.7-.5 2.6-.5s1.6.2 2.6.5c1.5.5 2.9-.3 2.9-1.9 0-2.3-2.5-5.5-5.5-5.5z"/><circle class="a" cx="5.5" cy="10" r="1.8"/><circle class="a" cx="9.3" cy="5.8" r="1.8"/><circle class="a" cx="14.7" cy="5.8" r="1.8"/><circle class="a" cx="18.5" cy="10" r="1.8"/>',
  car: '<path class="n" d="M3 16.5v-4l2.2-5.2A2 2 0 0 1 7 6h10a2 2 0 0 1 1.8 1.3L21 12.5v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM3 12.5h18"/><circle class="a" cx="7.5" cy="17.5" r="1.8"/><circle class="a" cx="16.5" cy="17.5" r="1.8"/>',
  key: '<circle class="n" cx="8" cy="15" r="4.5"/><path class="a" d="M11.2 11.8L20.5 2.5M17 6l2.5 2.5M14.5 8.5l2 2"/>',
  scale: '<path class="n" d="M12 3v18M7 21h10M4 7h16"/><path class="a" d="M4 7l-2.5 6a2.5 2.5 0 0 0 5 0zM20 7l-2.5 6a2.5 2.5 0 0 0 5 0z"/>',
  book: '<path class="n" d="M3.5 5A1.5 1.5 0 0 1 5 3.5h6V20H5a1.5 1.5 0 0 1-1.5-1.5zM20.5 5A1.5 1.5 0 0 0 19 3.5h-6V20h6a1.5 1.5 0 0 0 1.5-1.5z"/><path class="a" d="M6 7.5h2.5M15.5 7.5H18"/>',
  graduation: '<path class="n" d="M2 9l10-5 10 5-10 5z"/><path class="a" d="M6 11v5c2 2.2 10 2.2 12 0v-5M22 9v6"/>',
  calendar: '<rect class="n" x="3" y="5" width="18" height="16" rx="2"/><path class="n" d="M3 10h18M8 3v4M16 3v4"/><path class="a" d="M8.5 15.5l2.2 2.2 4.5-4.5"/>',
  star: '<path class="a" d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  sun: '<circle class="a" cx="12" cy="12" r="4"/><path class="n" d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
  tooth: '<path class="n" d="M7.5 3C5 3 3.5 5 3.5 7.5c0 3 1.5 4.5 2 7 .5 3 1 6.5 2.5 6.5s1.8-3 2.3-5c.3-1.2.8-1.5 1.7-1.5s1.4.3 1.7 1.5c.5 2 .8 5 2.3 5s2-3.5 2.5-6.5c.5-2.5 2-4 2-7C20.5 5 19 3 16.5 3c-2 0-2.8 1-4.5 1S9.5 3 7.5 3z"/><path class="a" d="M8 6.8c1.2.7 2.5 1 4 1"/>',
  stethoscope: '<path class="n" d="M5 3v6a5 5 0 0 0 10 0V3M3.5 3H6.5M13.5 3h3M10 14v2a5 5 0 0 0 10 0v-2"/><circle class="a" cx="20" cy="12" r="2"/>',
  baby: '<circle class="n" cx="12" cy="13" r="8"/><path class="n" d="M12 5c-1.2-1.5 0-2.7 1.2-2.5"/><circle class="af" cx="9" cy="12" r="1"/><circle class="af" cx="15" cy="12" r="1"/><path class="a" d="M9.5 16a3.5 3.5 0 0 0 5 0"/>',
  users: '<circle class="n" cx="9" cy="8" r="3.5"/><path class="n" d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle class="a" cx="17" cy="9" r="2.5"/><path class="a" d="M17 14.5a5 5 0 0 1 4.5 5"/>',
  globe: '<circle class="n" cx="12" cy="12" r="9"/><path class="n" d="M3 12h18"/><path class="a" d="M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z"/>',
  megaphone: '<path class="n" d="M3 10v4a1 1 0 0 0 1 1h3l9 5V4L7 9H4a1 1 0 0 0-1 1z"/><path class="a" d="M7 15l1.5 5h2.5l-1.3-4.3M19 9.5a3 3 0 0 1 0 5"/>',
};
const ICONS_LIST = Object.keys(ICONS);
const icon = (name, i) => {
  const k = ICONS[name] ? name : ICONS_LIST[i % 12];
  return `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</g></svg>`;
};

/* ---------- Beispiel ---------- */
const SAMPLE_LOGO_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 80"><rect x="4" y="14" width="52" height="52" rx="14" fill="#0068D9"/><path d="M17 52V28l13 14 13-14v24" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><text x="70" y="50" font-family="Helvetica Neue,Arial,sans-serif" font-size="30" font-weight="700" fill="#1D1D1F" letter-spacing="-1">musterwerk</text><text x="71" y="68" font-family="Helvetica Neue,Arial,sans-serif" font-size="12.5" fill="#6E6E73" letter-spacing="1.6">HAUSTECHNIK</text></svg>';
const sampleConfig = {
  brand: { name: 'Musterwerk Haustechnik GmbH', logo: 'data:image/svg+xml;base64,' + Buffer.from(SAMPLE_LOGO_SVG).toString('base64'), logoHeight: 34 },
  colors: { accent: '#0068D9', dark: '#0B0B0C', light: '#F5F5F7' },
  ribbon: { enabled: true, text: 'Neu: Förderberatung für Wärmepumpen – kostenlos für Bestandskunden.', linkText: 'Termin anfragen' },
  hero: { headline: 'Wärme, die mitdenkt.', sub: 'Heizung, Sanitär und Solar aus einer Hand – geplant, installiert und gewartet von Ihrem Meisterbetrieb.', cta1: 'Beratung anfragen', cta2: 'Leistungen ansehen' },
  about: { enabled: true, eyebrow: 'Über uns', title: 'Handwerk mit System.', text: 'Seit über 25 Jahren sorgen wir dafür, dass Häuser warm, Bäder schön und Energiekosten niedrig bleiben. Unser Team aus Meistern und Gesellen plant jedes Projekt sorgfältig und hält, was es verspricht.\n\nVon der ersten Beratung bis zur Wartung haben Sie einen festen Ansprechpartner.' },
  services: {
    enabled: true, eyebrow: 'Leistungen', title: 'Was wir für Sie tun.',
    items: [
      { title: 'Heizung', text: 'Moderne Heizsysteme, effizient geplant und sauber installiert.', benefit: 'Niedrigere Energiekosten ab dem ersten Winter.', icon: 'home' },
      { title: 'Wärmepumpen', text: 'Beratung, Förderantrag und Einbau – alles aus einer Hand.', benefit: 'Unabhängig von Öl und Gas.', icon: 'leaf' },
      { title: 'Badsanierung', text: 'Barrierefreie und moderne Bäder vom Entwurf bis zur Fliese.', benefit: 'Ein Ansprechpartner für alle Gewerke.', icon: 'heart' },
      { title: 'Solar', text: 'Photovoltaik und Solarthermie passend zu Ihrem Dach.', benefit: 'Eigenen Strom nutzen und speichern.', icon: 'spark' },
      { title: 'Wartung', text: 'Regelmäßige Inspektion für lange Lebensdauer Ihrer Anlage.', benefit: 'Planbare Kosten statt teurer Ausfälle.', icon: 'gear' },
    ],
  },
  highlight: { enabled: true, eyebrow: 'Förderung', title: 'Bis zu 70 % Zuschuss sichern.', text: 'Wir prüfen, welche Förderprogramme für Ihr Vorhaben infrage kommen, und übernehmen den Antrag für Sie.', bullets: ['Kostenloser Förder-Check', 'Antrag aus einer Hand', 'Zusage vor Auftragsbeginn'], cta: 'Förder-Check anfragen' },
  process: { enabled: true, eyebrow: 'Vorgehen', title: 'So arbeiten wir.', intro: 'Klare Schritte, feste Termine, ein Ansprechpartner.', steps: ['Beratung', 'Angebot', 'Planung', 'Installation', 'Übergabe', 'Wartung'] },
  team: { enabled: true, eyebrow: 'Team', title: 'Meister ihres Fachs.', text: '14 Fachleute, die ihr Handwerk lieben und regelmäßig weitergebildet werden.', note: 'Geschäftsführung: Max Mustermann' },
  contact: { headline: 'Lassen Sie uns über Ihr Projekt sprechen.', company: 'Musterwerk Haustechnik GmbH', street: 'Musterstraße 12', city: '12345 Musterstadt', phone: '+49 (0)123 456789-0', email: 'info@example.com' },
  legal: { company: 'Musterwerk Haustechnik GmbH', representative: 'Max Mustermann', register: 'Amtsgericht Musterstadt, HRB 00000', vatId: 'DE 000 000 000', authority: '', extra: '' },
};

/* ---------- Fonts ---------- */
const WEIGHTS = [400, 500, 600, 700];
const HEAD_NAMES = ['Fraunces', 'Barlow Condensed'];
function fontFaces(opts, fam) {
  const cleanBase = (b) => String(b).replace(/["'()\\\s<>]/g, '');
  const out = [];
  if (opts.fontMode === 'embed' && opts.fontData && typeof opts.fontData === 'object') {
    WEIGHTS.filter((w) => typeof opts.fontData[w] === 'string' && B64_RE.test(opts.fontData[w]))
      .forEach((w) => out.push(`@font-face{font-family:"Inter";font-style:normal;font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${opts.fontData[w]}) format("woff2")}`));
    const h = opts.fontData.heading;
    if (h && typeof h === 'object' && HEAD_NAMES.includes(h.name) && typeof h.data === 'string' && B64_RE.test(h.data)) {
      const w = [500, 600, 700].includes(Number(h.weight)) ? Number(h.weight) : 600;
      out.push(`@font-face{font-family:"${h.name}";font-style:normal;font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${h.data}) format("woff2")}`);
    }
  } else if (opts.fontMode === 'url' && typeof opts.fontBase === 'string') {
    const base = cleanBase(opts.fontBase);
    WEIGHTS.forEach((w) => out.push(`@font-face{font-family:"Inter";font-style:normal;font-weight:${w};font-display:swap;src:url("${base}inter-latin-${w}-normal.woff2") format("woff2")}`));
    const h = HEADING_URL[fam];
    if (h) out.push(`@font-face{font-family:"${h.name}";font-style:normal;font-weight:${h.weight};font-display:swap;src:url("${base}${cleanBase(h.file)}") format("woff2")}`);
  }
  return out.join('\n');
}

/* ---------- Design-Familien ---------- */
const SERIF = '"Fraunces",Georgia,"Times New Roman",serif';
const COND = '"Barlow Condensed","Arial Narrow","Roboto Condensed",Impact,sans-serif';
const FAM = {
  tech:      { head: 'var(--font)', w: 600, heroCls: 'dark', tileR: 0,  btnR: 980, seq: ['light', 'dark', 'cool', 'sand', 'dark2', 'light', 'sand', 'dark'] },
  trust:     { head: SERIF, w: 600, heroCls: 'dark', tileR: 6,  btnR: 8,   seq: ['light', 'dark', 'cool', 'dark2', 'light', 'dark', 'cool', 'dark2'] },
  craft:     { head: COND, w: 700, heroCls: 'dark', tileR: 0,  btnR: 3,   seq: ['dark', 'light', 'dark2', 'cool', 'dark', 'light', 'dark2', 'cool'] },
  organic:   { head: SERIF, w: 600, heroCls: 'warm', tileR: 32, btnR: 980, seq: ['sand', 'light', 'warm', 'cool', 'sand', 'light', 'warm', 'cool'] },
  calm:      { head: 'var(--font)', w: 500, heroCls: 'light', tileR: 24, btnR: 980, seq: ['light', 'cool', 'sand', 'white2', 'light', 'cool', 'sand', 'white2'] },
  energy:    { head: COND, w: 700, heroCls: 'dark', tileR: 0,  btnR: 3,   seq: ['dark', 'dark2', 'light', 'dark', 'cool', 'dark2', 'light', 'dark'] },
  editorial: { head: SERIF, w: 500, heroCls: 'white', tileR: 0,  btnR: 0,   seq: ['line', 'line', 'dark', 'line', 'line', 'line', 'dark', 'line'] },
  friendly:  { head: 'var(--font)', w: 700, heroCls: 'sand', tileR: 32, btnR: 980, seq: ['sand', 'cool', 'light', 'sand', 'cool', 'light', 'sand', 'cool'] },
};

/* ---------- CSS ---------- */
function css(P, navH, logoH, fam, wm) {
  const F = FAM[fam] || FAM.tech;
  return `
:root{color-scheme:light;
--font:"Inter",system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
--gutter:12px;--content-max:980px;--nav-h:${navH}px;--radius-pill:${F.btnR}px;--radius-card:18px;--r-tile:${F.tileR}px;
--font-head:${F.head};--head-w:${F.w};
--ease:cubic-bezier(0.4,0,0.6,1);--dur-ui:240ms;--dur-fade:320ms;--dur-reveal:700ms;--dur-ribbon:800ms;--delay-ribbon:1600ms;--stagger-block:120ms;
--glass-filter:saturate(180%) blur(20px);
--c-surface:${P.light};--c-card:${P.card};--c-inverse:${P.dark};--c-inverse-2:${P.dark2};
--c-ink:${P.inkOnLight};--c-ink-2:${P.ink2OnLight};--c-ink-inverse:${P.inkOnDark};--c-ink-inverse-2:${P.ink2OnDark};
--c-accent:${P.accent};--c-accent-hover:${P.accentHover};--c-on-accent:${P.onAccent};--c-link:${P.linkOnLight};--c-link-inverse:${P.linkOnDark};
--c-nav-glass:${rgba(P.light, 0.8)};--c-nav-glass-soft:${rgba(P.light, 0.62)};--c-menu:${rgba(P.light, 0.95)};
--c-tile-b:${P.tileB};--c-sand:${P.sand};--c-warm:${P.warm};--c-line:${rgba(P.inkOnLight, 0.14)};--c-line-inv:${rgba(P.inkOnDark, 0.22)};--c-glow:${P.glow}}
*,*::before,*::after{box-sizing:border-box;min-width:0}
html{background:var(--c-card);scroll-behavior:smooth;scroll-padding-top:calc(var(--nav-h) + 12px)}
body{margin:0;font:400 17px/1.47 var(--font);letter-spacing:-.022em;color:var(--c-ink);background:var(--c-card);-webkit-font-smoothing:antialiased;padding-top:var(--nav-h);overflow-x:clip}
a{color:var(--c-link);text-decoration:none}
h1,h2,h3,p,ul,ol,figure{margin:0}ul,ol{padding:0;list-style:none}svg,img{display:block}
:focus-visible{outline:2px solid var(--c-link);outline-offset:3px;border-radius:4px}
.dark :focus-visible,.dark2 :focus-visible{outline-color:var(--c-link-inverse)}
.acc :focus-visible{outline-color:var(--c-on-accent)}
.t-hero,.t-h1{font-family:var(--font-head);font-weight:var(--head-w)}
.t-hero{font-size:56px;line-height:1.07;letter-spacing:-.025em;text-wrap:balance;overflow-wrap:anywhere;hyphens:auto;-webkit-hyphenate-limit-before:5;hyphenate-limit-chars:12 5 5}
.t-h1{font-size:40px;line-height:1.1;letter-spacing:-.022em;text-wrap:balance;overflow-wrap:anywhere;hyphens:auto;-webkit-hyphenate-limit-before:5;hyphenate-limit-chars:12 5 5}
.t-sub{font-weight:400;font-size:28px;line-height:1.14;letter-spacing:-.012em;margin-top:10px;text-wrap:balance;max-width:760px}
.t-lead{font-weight:400;font-size:21px;line-height:1.24;letter-spacing:-.008em;margin-top:8px;text-wrap:balance}
.eyebrow{font-size:17px;font-weight:600;color:var(--c-ink-2);margin-bottom:6px}
.dark .eyebrow,.dark2 .eyebrow{color:var(--c-link-inverse)}
.body-copy{max-width:680px;margin:18px auto 0;color:var(--c-ink-2)}
.body-copy+.body-copy{margin-top:12px}
.dark .body-copy{color:var(--c-ink-inverse-2)}
.wordmark{font-weight:700;font-size:19px;letter-spacing:-.03em;color:var(--c-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:60vw}
/* Nav */
.nav{position:fixed;inset:0 0 auto;height:var(--nav-h);z-index:50;background:var(--c-nav-glass-soft);-webkit-backdrop-filter:var(--glass-filter);backdrop-filter:var(--glass-filter);transition:background-color var(--dur-fade) var(--ease),box-shadow var(--dur-fade) var(--ease)}
.nav.scrolled{background:var(--c-nav-glass);box-shadow:0 1px 0 var(--c-line)}
.nav-in{max-width:calc(var(--content-max) + 44px);height:100%;margin:0 auto;padding:0 22px;display:flex;align-items:center;justify-content:space-between;gap:16px}
.brand{display:flex;align-items:center;height:100%;min-width:0}
.brand img{height:${logoH}px;width:auto;max-width:min(240px,55vw);object-fit:contain}
.nav-links{display:flex;gap:4px}
.nav-links a{display:block;padding:0 10px;line-height:var(--nav-h);font-size:12px;color:var(--c-ink);opacity:.8;white-space:nowrap;transition:opacity var(--dur-ui) var(--ease)}
.nav-links a:hover{opacity:1}
.nav-burger{display:none;width:44px;height:44px;margin-right:-12px;background:none;border:0;cursor:pointer;position:relative;flex:none}
.nav-burger span{position:absolute;left:14px;width:16px;height:1.2px;background:var(--c-ink);transition:transform var(--dur-fade) var(--ease),top var(--dur-fade) var(--ease)}
.nav-burger span:first-child{top:18px}.nav-burger span:last-child{top:25px}
.nav.open .nav-burger span:first-child{top:21.5px;transform:rotate(45deg)}
.nav.open .nav-burger span:last-child{top:21.5px;transform:rotate(-45deg)}
.menu{position:fixed;inset:var(--nav-h) 0 0;z-index:49;background:var(--c-menu);-webkit-backdrop-filter:var(--glass-filter);backdrop-filter:var(--glass-filter);padding:24px 40px;visibility:hidden;opacity:0;transition:opacity var(--dur-fade) var(--ease),visibility 0s var(--dur-fade)}
.menu a{display:block;font-size:28px;font-weight:600;line-height:1.6;color:var(--c-ink);opacity:0;transform:translateY(-8px);transition:opacity var(--dur-fade) var(--ease),transform var(--dur-fade) var(--ease)}
.nav.open+.menu{visibility:visible;opacity:1;transition-delay:0s}
.nav.open+.menu a{opacity:1;transform:none;transition-delay:calc(120ms + var(--i,0)*20ms)}
/* Ribbon */
.ribbon{min-height:52px;padding:16px 22px;text-align:center;font-size:14px;line-height:1.29;color:var(--c-ink);animation:ribbon var(--dur-ribbon) linear var(--delay-ribbon) both}
@keyframes ribbon{from{background:var(--c-card)}to{background:var(--c-surface)}}
.ribbon a{display:inline-block;padding:11px 0;margin:-11px 0}
.link-arrow::after{content:" ›"}.link-arrow:hover{text-decoration:underline}
/* Buttons */
.btns{display:flex;gap:14px;justify-content:center;flex-wrap:wrap;margin-top:24px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;max-width:100%;border-radius:var(--radius-pill);padding:11px 22px;font:inherit;font-size:17px;line-height:1.18;letter-spacing:-.02em;border:1px solid transparent;cursor:pointer;text-align:center;transition:background-color var(--dur-ui) var(--ease),color var(--dur-ui) var(--ease),filter var(--dur-ui) var(--ease),border-color var(--dur-ui) var(--ease)}
.btn--primary{background:var(--c-accent);color:var(--c-on-accent);font-weight:500}
.btn--ghost{background:transparent;color:var(--c-ink);border-color:currentColor}
.dark .btn--ghost,.dark2 .btn--ghost{color:var(--c-ink-inverse)}
.btn--dark{background:var(--c-inverse);color:var(--c-ink-inverse)}
.acc .btn--dark{background:var(--c-on-accent);color:var(--c-accent)}
.btn--sm{padding:9px 18px;font-size:15px}
.btn:active{opacity:.85}
@media (hover:hover){
.btn--primary:hover{background:var(--c-accent-hover)}
.btn--ghost:hover{background:var(--c-ink);color:var(--c-card);border-color:var(--c-ink)}
.dark .btn--ghost:hover,.dark2 .btn--ghost:hover{background:var(--c-ink-inverse);color:var(--c-inverse);border-color:var(--c-ink-inverse)}
.btn--dark:hover{filter:brightness(1.3)}.acc .btn--dark:hover{filter:none;opacity:.9}}
/* Kacheln */
.stack{display:grid;gap:var(--gutter);padding-bottom:var(--gutter)}
.tile{position:relative;overflow:hidden;border-radius:var(--r-tile);text-align:center;display:flex;flex-direction:column;align-items:center;padding:56px 24px 0}
.tile--hero{min-height:640px}
.team-tile{min-height:480px}
.light{background:var(--c-surface);color:var(--c-ink)}.white{background:var(--c-card);color:var(--c-ink)}
.dark{background:var(--c-inverse);color:var(--c-ink-inverse)}.dark2{background:var(--c-inverse-2);color:var(--c-ink-inverse)}
.cool{background:var(--c-tile-b);color:var(--c-ink)}.sand{background:var(--c-sand);color:var(--c-ink)}.warm{background:var(--c-warm);color:var(--c-ink)}
.white2{background:var(--c-card);color:var(--c-ink);box-shadow:inset 0 0 0 1px var(--c-line)}.line{background:var(--c-card);color:var(--c-ink);box-shadow:inset 0 0 0 1px var(--c-line)}
.acc{background:var(--c-accent);color:var(--c-on-accent)}
${contrast(P.accent, P.dark) < 2 ? '.dark .btn--primary,.dark2 .btn--primary{box-shadow:inset 0 0 0 1px var(--c-line-inv)}' : ''}${contrast(P.accent, P.light) < 1.6 ? '.light .btn--primary,.white .btn--primary,.cool .btn--primary,.sand .btn--primary{box-shadow:inset 0 0 0 1px var(--c-line)}' : ''}
.dark a:not(.btn),.dark2 a:not(.btn){color:var(--c-link-inverse)}
.media{flex:1;width:100%;display:flex;align-items:flex-end;justify-content:center;margin-top:28px}
.wrap{max-width:var(--content-max);margin:0 auto}
/* Hero-Welle */
.waves{width:100%;max-width:1200px;height:auto;overflow:visible}
.wv{animation:flow 9s linear infinite}.wv2{animation-duration:12s}.wv3{animation-duration:15s;animation-direction:reverse}.wv4{animation-duration:11s}
@keyframes flow{to{transform:translateX(-600px)}}
.ring{transform-origin:850px 230px;animation:breathe 6s var(--ease) infinite alternate}.ring2{animation-delay:-2s}.ring3{animation-delay:-4s}
@keyframes breathe{from{transform:scale(.97);opacity:.5}to{transform:scale(1.03);opacity:1}}
/* Reveal */
.js .reveal{opacity:0;transform:translateY(24px);transition:opacity var(--dur-reveal) var(--ease),transform var(--dur-reveal) var(--ease);transition-delay:calc(var(--i,0)*var(--stagger-block))}
.js .reveal.in{opacity:1;transform:none}
/* Sektionen */
.section{padding:88px 22px}
.section-head{text-align:center;margin-bottom:44px}
.section-head .t-lead{color:var(--c-ink-2)}
/* Leistungen */
.promo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--gutter);padding:0 var(--gutter) var(--gutter)}
.promo .tile{min-height:460px;padding:52px 32px 0}
.promo .tile.wide{grid-column:1/-1;min-height:360px}
.promo .t-lead{max-width:440px}
.benefit{margin-top:18px;font-size:15px;line-height:1.35;max-width:420px;color:var(--c-ink-2)}
.benefit b{display:block;font-weight:600;color:var(--c-link);margin-bottom:2px}
.dark .benefit,.dark2 .benefit{color:var(--c-ink-inverse-2)}
.dark .benefit b,.dark2 .benefit b{color:var(--c-link-inverse)}
.acc .t-lead,.acc .benefit,.acc .benefit b{color:var(--c-on-accent)}
.ico-wrap{width:168px;height:150px;border-radius:84px 84px 0 0;display:grid;place-items:center;padding-top:14px;background:${rgba(P.inkOnLight, 0.05)}}
.dark .ico-wrap,.dark2 .ico-wrap{background:${rgba(P.inkOnDark, 0.06)}}
.acc .ico-wrap{background:${rgba(P.onAccent, 0.12)}}
.ico{width:84px;height:84px;--ic:var(--c-accent)}
.dark .ico,.dark2 .ico{--ic:var(--c-link-inverse)}
.acc .ico{--ic:var(--c-on-accent)}
.ico .n{stroke:currentColor;opacity:.85}.ico .a{stroke:var(--ic);stroke-width:1.8}.ico .af{fill:var(--ic);stroke:none}
.deco-waves{width:min(360px,86%);height:auto}
/* Highlight */
.chips{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:22px;max-width:720px}
.chips li{font-size:14px;padding:7px 14px 7px 12px;border-radius:var(--radius-pill);border:1px solid var(--c-line-inv);color:var(--c-ink-inverse);display:flex;align-items:center;gap:8px}
.chips li::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--c-link-inverse);flex:none}
.hl{min-height:0;padding-bottom:0}
.rings{width:min(520px,92%);height:auto}
/* Vorgehen */
.steps{position:relative;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));margin-top:12px;--p:0}
.steps::before,.steps::after{content:"";position:absolute;left:calc(50% / var(--n));right:calc(50% / var(--n));top:13px;height:2px;border-radius:2px}
.steps::before{background:var(--c-line)}
.steps::after{background:var(--c-accent);transform-origin:left;transform:scaleX(var(--p));transition:transform 200ms linear}
.steps li{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;font-size:14px;font-weight:500;line-height:1.25;padding:0 4px;overflow-wrap:anywhere;hyphens:auto}
.steps .n{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--c-card);border:2px solid var(--c-line);font-size:12px;font-weight:600;color:var(--c-ink-2);flex:none;transition:background-color var(--dur-fade) var(--ease),border-color var(--dur-fade) var(--ease),color var(--dur-fade) var(--ease)}
.steps li.on .n{background:var(--c-accent);border-color:var(--c-accent);color:var(--c-on-accent)}
/* Kontakt */
.contact{padding:96px 22px}
.cgrid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:56px;align-items:start;text-align:left;margin-top:48px}
.cgrid.solo{grid-template-columns:minmax(0,1fr);max-width:520px;margin-left:auto;margin-right:auto;text-align:center}
.addr{font-size:19px;line-height:1.6;color:var(--c-ink-inverse-2);font-style:normal;overflow-wrap:anywhere}
.addr strong{color:var(--c-ink-inverse);font-weight:600}
.addr a{font-weight:500;display:inline-block;padding:9px 0;margin:-9px 0}
.plate{display:inline-flex;align-items:center;background:var(--c-card);border-radius:16px;padding:14px 20px;margin-bottom:22px}
.plate img{height:${Math.round(logoH * 1.3)}px;width:auto;max-width:100%;object-fit:contain}
.form{display:grid;gap:14px}
.form label{display:grid;gap:6px;font-size:14px;color:var(--c-ink-inverse-2)}
.form input[type=text],.form input[type=email],.form textarea{font:inherit;font-size:16px;color:var(--c-ink-inverse);background:${rgba(P.inkOnDark, 0.06)};border:1px solid var(--c-line-inv);border-radius:12px;padding:12px 14px;min-height:48px;transition:border-color var(--dur-ui) var(--ease),background-color var(--dur-ui) var(--ease)}
.form textarea{min-height:128px;resize:vertical}
.form input:focus,.form textarea:focus{outline:none;border-color:var(--c-link-inverse);background:${rgba(P.inkOnDark, 0.1)}}
.form .consent{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-start;font-size:13px;line-height:1.4}
.form .consent>span:not(.fhint){flex:1 1 0}
.consent input{width:20px;height:20px;margin:1px 0 0;accent-color:var(--c-accent);flex:none}
.form .btn{justify-self:start}
.err{color:#FFB4A8;font-size:14px;min-height:1em}
.fhint{font-size:13px;color:#FFB4A8;max-height:0;opacity:0;overflow:hidden;transition:opacity var(--dur-ui) var(--ease),max-height var(--dur-ui) var(--ease)}
label.bad .fhint{max-height:40px;opacity:1}
.consent .fhint{flex-basis:100%;padding-left:30px}
.form label.bad input,.form label.bad textarea{border-color:#FF7A6B;background:rgba(255,122,107,.08)}
.draft{display:none;border:1px solid var(--c-line-inv);border-radius:14px;padding:16px;font-size:14px;color:var(--c-ink-inverse-2)}
.draft.show{display:block;animation:pop 420ms var(--ease) both}
@keyframes pop{from{opacity:0;transform:translateY(6px)}}
.draft .row{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
/* Footer */
.footer{background:var(--c-surface);color:var(--c-ink-2);font-size:12px;line-height:1.5;letter-spacing:-.01em;padding:20px 22px 28px}
.footer hr{border:0;border-top:1px solid var(--c-line);margin:12px 0}
.footer a{color:var(--c-ink-2)}.footer a:hover{color:var(--c-ink);text-decoration:underline}
.footer-logo{height:${Math.round(logoH * 1.2)}px;width:auto;max-width:240px;object-fit:contain;margin:8px 0 14px}
.footer .wordmark{display:block;margin:8px 0 14px}
.legal{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
.legal-links{display:flex;gap:20px}.legal-links a{display:inline-block;padding:11px 0;margin:-11px 0}
.imp h2{font-size:17px;font-weight:600;color:var(--c-ink);margin:8px 0 4px}
.imp>p{margin-bottom:12px}
.imp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 40px}
.imp-grid p{overflow-wrap:anywhere}
.imp h3{font-size:12px;font-weight:600;color:var(--c-ink)}
${wm ? WM_CSS : ''}
${famCss(P, fam)}
/* Breakpoints */
@media (max-width:1068px){.t-hero{font-size:48px;line-height:1.08}.t-h1{font-size:32px;line-height:1.12}.t-sub{font-size:24px}.t-lead{font-size:19px}.tile--hero{min-height:560px}.promo .tile{min-height:420px}.steps li{font-size:12px}}
@media (max-width:833px){.nav-links{display:none}.nav-burger{display:block}.cgrid{grid-template-columns:minmax(0,1fr);gap:40px}}
@media (max-width:734px){
.t-hero{font-size:40px;line-height:1.1}.t-h1{font-size:28px;line-height:1.14}.t-sub{font-size:21px;line-height:1.19}.t-lead{font-size:17px;line-height:1.3}
.tile{padding:48px 18px 0}.tile--hero{min-height:0}.team-tile{min-height:0;padding-bottom:28px}
.promo{grid-template-columns:minmax(0,1fr)}.promo .tile,.promo .tile.wide{min-height:0;padding:44px 22px 0}
.btn{font-size:15px;padding:9px 18px}
.section,.contact{padding:64px 18px}
.waves{width:210%;max-width:none;margin:0 -55%}
.waves.motif,.teaser #top .waves.motif{width:150%;max-width:none;height:auto;margin:0 0 0 -50%}
.steps{grid-template-columns:minmax(0,1fr);gap:18px;max-width:340px;margin:12px auto 0}
.steps::before,.steps::after{left:13px;right:auto;top:14px;bottom:14px;width:2px;height:auto}
.steps::after{transform-origin:top;transform:scaleY(var(--p))}
.steps li{flex-direction:row;text-align:left;font-size:17px;gap:16px}
.imp-grid{grid-template-columns:minmax(0,1fr)}
.ico-wrap{width:140px;height:124px}.ico{width:70px;height:70px}}
@media (max-width:480px){.t-hero{font-size:34px}.nav-in{padding:0 16px}}
@media (prefers-reduced-motion:reduce){
*,*::before,*::after{animation-duration:1ms!important;animation-iteration-count:1!important;animation-delay:0ms!important;transition-duration:1ms!important;scroll-behavior:auto!important}
.js .reveal{opacity:1;transform:none}.wv,.ring{animation:none!important}}
`;
}

/* ---------- Familien-CSS ---------- */
function famCss(P, fam) {
  const F = FAM[fam] || FAM.tech;
  const rounded = F.tileR > 0 ? `main>.stack:not(.promo){padding-left:var(--gutter);padding-right:var(--gutter)}` : '';
  const leftHero = `#top{align-items:flex-start;text-align:left;padding-left:max(24px,calc(50vw - 490px));padding-right:24px}
#top .btns{justify-content:flex-start}#top .t-sub{margin-left:0}
#top .media{align-self:stretch;width:auto;margin-left:calc(-1 * max(24px,calc(50vw - 490px)));margin-right:-24px}
@media (max-width:734px){#top{padding-left:18px;padding-right:18px}#top .media{margin-left:-18px;margin-right:-18px}}`;
  const leftCards = `.promo .tile{text-align:left;align-items:flex-start}.promo .tile .media{justify-content:flex-start}.promo .tile.acc{align-items:center;text-align:center}.promo .tile.acc .media{justify-content:center}`;
  const motion = `
.m-rise{transform-box:fill-box;transform-origin:50% 100%;animation:mRise 1.6s var(--ease) both}
@keyframes mRise{from{transform:scaleY(0);opacity:0}}
.m-sweep{animation:mSweep 9s linear infinite}@keyframes mSweep{from{transform:translateX(-80px)}to{transform:translateX(1280px)}}
.m-stripes{animation:mStripes 1.8s linear infinite}@keyframes mStripes{to{transform:translateX(-56px)}}
.m-breathe{transform-box:fill-box;transform-origin:center;animation:mBreathe 8s ease-in-out infinite alternate}
@keyframes mBreathe{from{transform:scale(.94) rotate(-3deg)}to{transform:scale(1.05) rotate(3deg)}}
.m-float{animation:mFloat 10s ease-in-out infinite alternate}@keyframes mFloat{from{transform:translateY(-16px)}to{transform:translateY(16px)}}
.m-speed{animation:mSpeed 2.2s linear infinite}@keyframes mSpeed{from{transform:translateX(-420px);opacity:0}15%{opacity:1}85%{opacity:1}to{transform:translateX(1100px);opacity:0}}
.m-pulse{transform-box:fill-box;transform-origin:center;animation:mPulse 2.4s ease-in-out infinite}@keyframes mPulse{50%{transform:scale(1.25);opacity:.65}}
.m-bob{animation:mBob 2.6s ease-in-out infinite alternate}@keyframes mBob{from{transform:translateY(0)}to{transform:translateY(-18px)}}
.m-draw{stroke-dasharray:1400;stroke-dashoffset:1400;animation:mDraw 2.4s var(--ease) .3s forwards}@keyframes mDraw{to{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){.m-speed{animation:none!important;transform:translateX(260px)}.m-draw{stroke-dashoffset:0}.m-rise{animation:none!important}}`;
  const per = {
    tech: '',
    trust: `.t-hero{letter-spacing:-.015em;line-height:1.08}.t-h1{letter-spacing:-.01em}
${leftCards}.ico-wrap{border-radius:10px;width:128px;height:118px;padding:0;margin-bottom:32px}`,
    craft: `.t-hero,.t-h1{text-transform:uppercase;letter-spacing:.005em;line-height:.96}
.t-hero{font-size:86px}.t-h1{font-size:54px}.eyebrow{text-transform:uppercase;letter-spacing:.08em;font-size:14px}
.btn{text-transform:uppercase;letter-spacing:.05em;font-weight:600;font-size:15px}
${leftHero}${leftCards}.ico-wrap{border-radius:0;width:132px;height:116px;padding:0;margin-bottom:32px;box-shadow:inset 0 -4px 0 var(--ic-bar,transparent)}
.steps .n{border-radius:3px}
@media (max-width:1068px){.t-hero{font-size:70px}.t-h1{font-size:46px}}
@media (max-width:734px){.t-hero{font-size:54px}.t-h1{font-size:38px}}`,
    organic: `${rounded}.t-hero{letter-spacing:-.02em;line-height:1.06}.t-h1{letter-spacing:-.015em}
.ico-wrap{border-radius:50%;width:150px;height:150px;padding:0;margin-bottom:30px}
.promo{gap:14px}.steps .n{border-width:2px}`,
    calm: `${rounded}.t-hero{letter-spacing:-.03em}.t-h1{letter-spacing:-.025em}
#top{background:radial-gradient(90% 70% at 72% 100%,${rgba(P.accent, 0.16)},${rgba(P.accent, 0)} 70%),var(--c-surface)}
.ico-wrap{border-radius:50%;width:150px;height:150px;padding:0;margin-bottom:30px;background:${rgba(P.accent, 0.08)}}`,
    energy: `.t-hero,.t-h1{text-transform:uppercase;letter-spacing:.01em;line-height:.95}
.t-hero{font-size:92px}.t-h1{font-size:56px}.eyebrow{text-transform:uppercase;letter-spacing:.1em;font-size:14px}
.btn{text-transform:uppercase;letter-spacing:.06em;font-weight:600;font-size:15px}
.ico-wrap{border-radius:0;width:180px;height:120px;padding:0;clip-path:polygon(14% 0,100% 0,86% 100%,0 100%)}
@media (max-width:1068px){.t-hero{font-size:74px}.t-h1{font-size:46px}}
@media (max-width:734px){.t-hero{font-size:56px}.t-h1{font-size:38px}}`,
    editorial: `.t-hero{font-size:74px;letter-spacing:-.03em;line-height:1.02}.t-h1{letter-spacing:-.02em}
.eyebrow{color:var(--c-link);font-weight:500}.dark .eyebrow{color:var(--c-link-inverse)}
${leftHero}${leftCards}.nav{box-shadow:0 1px 0 var(--c-line)}
.ico-wrap{border-radius:0;width:120px;height:120px;padding:0;margin-bottom:36px;background:none;box-shadow:inset 0 0 0 1px var(--c-line)}
.dark .ico-wrap{background:none;box-shadow:inset 0 0 0 1px var(--c-line-inv)}
@media (max-width:1068px){.t-hero{font-size:60px}}@media (max-width:734px){.t-hero{font-size:44px}}`,
    friendly: `${rounded}.t-hero{letter-spacing:-.035em}.t-h1{letter-spacing:-.03em}.btn{font-weight:600}
.ico-wrap{border-radius:50%;width:150px;height:150px;padding:0;margin-bottom:30px;background:var(--c-card)}
.steps .n{width:32px;height:32px}`,
  };
  return motion + '\n' + (per[fam] || '');
}

function teaserCss(P) {
  return `html,body{overflow:hidden}
.teaser{position:relative;max-height:calc(1100px - var(--nav-h));overflow:hidden}
.teaser .tile--hero{min-height:0;padding-bottom:0}
.teaser #top .waves{width:auto;max-width:100%;height:300px;margin:0}
.teaser .section{padding:44px 22px 28px}
.teaser .promo .tile{min-height:420px}
.teaser-fade{position:absolute;left:0;right:0;bottom:0;height:230px;z-index:5;display:flex;align-items:flex-end;justify-content:center;padding:0 16px 44px;background:linear-gradient(${rgba(P.card, 0)},${rgba(P.card, 0.9)} 50%,var(--c-card) 78%)}
.lock{display:inline-flex;align-items:center;gap:.55em;background:var(--c-inverse);color:var(--c-ink-inverse);font:600 clamp(17px,2.4vw,30px)/1.15 var(--font);letter-spacing:-.01em;padding:.8em 1.4em;border-radius:980px;text-align:center}
.lock svg{flex:none}`;
}

/* ---------- Hero-Motive (viewBox 1200×460, Akzentfarbe, animiert) ---------- */
function heroMotif(P, fam, letter) {
  const open = (extra) => `<svg class="waves motif" viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${extra || ''}`;
  if (fam === 'trust') {
    const hs = [110, 150, 135, 190, 170, 230, 205, 270, 240, 310, 285, 350, 320, 390];
    const cols = hs.map((h, i) => `<rect class="m-rise" style="animation-delay:${i * 70}ms" x="${150 + i * 66}" y="${460 - h}" width="34" height="${h}" rx="3" fill="${i === 11 ? P.accent : P.ink2OnDark}" fill-opacity="${i === 11 ? 1 : 0.16 + i * 0.012}"/>`).join('');
    const ln = [120, 200, 280, 360].map((y) => `<path d="M100 ${y}H1100" stroke="${P.ink2OnDark}" stroke-opacity=".14"/>`).join('');
    return open() + `<defs><radialGradient id="tg" cx=".72" cy=".7" r=".6"><stop offset="0" stop-color="${P.glow}" stop-opacity=".7"/><stop offset="1" stop-color="${P.dark}" stop-opacity="0"/></radialGradient></defs><rect width="1200" height="460" fill="url(#tg)"/><g fill="none">${ln}</g>${cols}<rect class="m-sweep" x="0" y="60" width="2" height="400" fill="${P.linkOnDark}" fill-opacity=".45"/></svg>`;
  }
  if (fam === 'craft') {
    let stripes = ''; for (let x = -120; x < 640; x += 28) stripes += `<path d="M${x} 0L${x + 120} 140" stroke="${P.accent}" stroke-width="12"/>`;
    let grid = ''; for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) grid += `<rect x="${110 + k * 62}" y="${250 + r * 62}" width="52" height="52" fill="${(r * 9 + k) % 7 === 3 ? P.accent : P.ink2OnDark}" fill-opacity="${(r * 9 + k) % 7 === 3 ? 0.9 : 0.1}"/>`;
    return open() + `<defs><clipPath id="cb"><rect x="660" y="190" width="440" height="140"/></clipPath></defs>${grid}
<rect x="660" y="190" width="440" height="140" fill="${P.dark2}"/><g clip-path="url(#cb)"><g transform="translate(660 190)"><g class="m-stripes">${stripes}</g></g></g>
<path d="M640 170v180h480" fill="none" stroke="${P.ink2OnDark}" stroke-opacity=".35" stroke-width="2"/><path d="M110 230h560" stroke="${P.linkOnDark}" stroke-width="3"/><circle class="m-pulse" cx="1120" cy="350" r="8" fill="${P.linkOnDark}"/></svg>`;
  }
  if (fam === 'organic') {
    return open() + `<path class="m-breathe" d="M820 90c90 0 170 60 175 150 5 95-70 170-170 175-100 5-185-55-190-150-5-95 85-175 185-175z" fill="${P.accent}" fill-opacity=".9"/>
<path class="m-breathe" style="animation-delay:-3s" d="M1010 70c45 0 80 30 80 72s-35 78-82 76c-44-2-76-34-74-76 2-40 32-72 76-72z" fill="${mix(P.accent, P.warm, 0.55)}"/>
<path class="m-breathe" style="animation-delay:-5s" d="M560 300c60-4 110 30 112 78 2 50-46 86-104 86-56 0-100-30-102-78-2-46 40-82 94-86z" fill="${mix(P.accent, P.warm, 0.75)}"/>
<path class="m-breathe" style="animation-delay:-1.5s" d="M330 360c40-30 100-24 120 14 18 36-10 76-60 84-46 8-90-10-96-44-4-22 14-40 36-54z" fill="${mix(P.inkOnLight, P.warm, 0.85)}"/>
<path d="M830 420c40-80 30-170-40-250" fill="none" stroke="${P.warm}" stroke-width="3" stroke-linecap="round" stroke-opacity=".8"/></svg>`;
  }
  if (fam === 'calm') {
    return open(`<defs><radialGradient id="c1"><stop offset="0" stop-color="${P.accent}" stop-opacity=".45"/><stop offset="1" stop-color="${P.accent}" stop-opacity="0"/></radialGradient><radialGradient id="c2"><stop offset="0" stop-color="${P.ink2OnLight}" stop-opacity=".18"/><stop offset="1" stop-color="${P.ink2OnLight}" stop-opacity="0"/></radialGradient></defs>`) +
      `<circle class="m-float" cx="820" cy="290" r="230" fill="url(#c1)"/><circle class="m-float" style="animation-delay:-4s" cx="420" cy="380" r="190" fill="url(#c2)"/><circle class="m-float" style="animation-delay:-7s" cx="1060" cy="140" r="120" fill="url(#c1)"/>
<circle class="m-float" style="animation-delay:-2s" cx="820" cy="290" r="140" fill="none" stroke="${P.accent}" stroke-opacity=".35" stroke-width="1.5"/><circle cx="820" cy="290" r="10" fill="${P.accent}"/></svg>`;
  }
  if (fam === 'energy') {
    const L = [[60, 6, P.accent], [120, 3, P.linkOnDark], [170, 2, P.ink2OnDark], [210, 5, P.accent], [250, 2, P.ink2OnDark], [290, 4, P.linkOnDark], [330, 2, P.ink2OnDark], [370, 6, P.accent], [410, 3, P.ink2OnDark]];
    const lines = L.map(([y, w, c], i) => `<path class="m-speed" style="animation-delay:-${(i * 0.37).toFixed(2)}s;animation-duration:${(1.6 + (i % 3) * 0.5).toFixed(1)}s" d="M0 ${y}h${180 + (i % 4) * 90}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`).join('');
    return open() + `<defs><radialGradient id="eg" cx=".7" cy=".55" r=".55"><stop offset="0" stop-color="${P.glow}" stop-opacity=".8"/><stop offset="1" stop-color="${P.dark}" stop-opacity="0"/></radialGradient></defs><rect width="1200" height="460" fill="url(#eg)"/>
<g transform="rotate(-10 600 230)">${lines}</g><g class="m-pulse" style="animation-duration:1.4s"><path d="M860 140l90 90-90 90h-60l90-90-90-90z" fill="${P.accent}"/><path d="M960 140l90 90-90 90h-60l90-90-90-90z" fill="${P.accent}" fill-opacity=".5"/></g></svg>`;
  }
  if (fam === 'editorial') {
    let g = ''; for (let x = 100; x <= 1100; x += 100) g += `<path d="M${x} 0V460"/>`; for (let y = 46; y < 460; y += 92) g += `<path d="M0 ${y}H1200"/>`;
    return open() + `<g fill="none" stroke="${P.inkOnLight}" stroke-opacity=".08">${g}</g>
<text x="980" y="440" text-anchor="end" style="font-family:var(--font-head);font-weight:var(--head-w)" font-size="460" fill="none" stroke="${P.inkOnLight}" stroke-opacity=".55" stroke-width="1.2">${esc(letter)}</text>
<path class="m-draw" d="M100 412H1100" fill="none" stroke="${P.accent}" stroke-width="2"/><circle class="m-pulse" cx="1020" cy="130" r="14" fill="${P.accent}"/></svg>`;
  }
  if (fam === 'friendly') {
    const D = [[640, 120, 18, P.accent], [720, 250, 10, P.ink2OnLight], [1060, 110, 26, mix(P.accent, '#FFFFFF', 0.45)], [1120, 300, 14, P.accent], [560, 330, 22, mix(P.accent, '#FFFFFF', 0.6)], [980, 400, 12, P.inkOnLight], [470, 170, 9, P.accent], [1000, 220, 8, P.ink2OnLight], [300, 380, 16, mix(P.accent, '#FFFFFF', 0.3)], [200, 260, 8, P.ink2OnLight], [1150, 420, 9, mix(P.accent, '#FFFFFF', 0.5)]];
    const dots = D.map(([x, y, r, c], i) => `<circle class="m-bob" style="animation-delay:-${(i * 0.31).toFixed(2)}s" cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
    return open() + `<circle class="m-bob" style="animation-duration:3.4s" cx="850" cy="300" r="128" fill="${P.accent}"/><circle cx="850" cy="300" r="96" fill="none" stroke="${P.onAccent}" stroke-opacity=".5" stroke-width="3" stroke-dasharray="2 14" stroke-linecap="round" class="m-bob" style="animation-duration:3.4s"/>${dots}</svg>`;
  }
  return heroWaves(P);
}

/* ---------- Client-Script (wird per toString eingebettet) ---------- */
function clientScript(CFG) {
  var root = document.documentElement;
  if (!CFG.teaser) root.classList.add('js');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nav = document.querySelector('.nav'), burger = document.querySelector('.nav-burger'), menu = document.getElementById('menu');
  if (nav && burger && menu) {
    var links = [].slice.call(menu.querySelectorAll('a'));
    var toggle = function (open, back) {
      var was = nav.classList.contains('open');
      nav.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
      document.body.style.overflow = open ? 'hidden' : '';
      if (open && !was && links[0]) setTimeout(function () { links[0].focus({ preventScroll: true }); }, 160);
      if (!open && was && back) burger.focus();
    };
    links.forEach(function (a, i) { a.style.setProperty('--i', i); a.addEventListener('click', function () { toggle(false); }); });
    burger.addEventListener('click', function () { toggle(!nav.classList.contains('open'), true); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) toggle(false, true); });
    if (window.matchMedia) { var mq = matchMedia('(min-width:834px)'); var mqf = function (m) { if (m.matches) toggle(false); }; mq.addEventListener ? mq.addEventListener('change', mqf) : mq.addListener(mqf); }
  }
  if (nav) { var ns = function () { nav.classList.toggle('scrolled', window.scrollY > 8); }; addEventListener('scroll', ns, { passive: true }); ns(); }

  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var obs = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    document.querySelectorAll('.tile,.section,.contact').forEach(function (b) { b.querySelectorAll('.reveal').forEach(function (el, i) { el.style.setProperty('--i', Math.min(i, 5)); }); });
    reveals.forEach(function (el) { obs.observe(el); });
  } else reveals.forEach(function (el) { el.classList.add('in'); });

  var steps = document.querySelector('.steps');
  if (steps) {
    var items = [].slice.call(steps.children);
    var upd = function () {
      var r = steps.getBoundingClientRect(), vh = innerHeight;
      var p = (vh * 0.8 - r.top) / (r.height + vh * 0.35); p = Math.max(0, Math.min(1, p));
      if (reduce) p = r.top < vh ? 1 : 0;
      steps.style.setProperty('--p', p.toFixed(3));
      items.forEach(function (li, k) { li.classList.toggle('on', items.length < 2 ? p > 0 : p >= k / (items.length - 1) - 0.001); });
    };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  }


}

function formScript(CFG) {
  var form = document.getElementById('cform');
  if (form && CFG.email) {
    var err = document.getElementById('f-err'), draft = document.getElementById('f-draft'), open = document.getElementById('f-open'), copy = document.getElementById('f-copy');
    var bodyText = '';
    var fields = [
      ['#f-name', function (v) { return v.trim() !== ''; }, 'Bitte geben Sie Ihren Namen an.'],
      ['#f-mail', function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }, 'Bitte geben Sie eine gültige E-Mail-Adresse an.'],
      ['#f-msg', function (v) { return v.trim() !== ''; }, 'Bitte beschreiben Sie kurz Ihr Anliegen.'],
      ['#f-ok', function (v, el) { return el.checked; }, 'Bitte bestätigen Sie die Einwilligung.'],
    ].map(function (f) {
      var el = form.querySelector(f[0]), lab = el.closest('label'), h = document.createElement('span');
      h.className = 'fhint'; h.id = el.id + '-hint'; h.textContent = f[2]; lab.appendChild(h);
      var check = function () { var ok = f[1](el.value, el); lab.classList.toggle('bad', !ok); el.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (ok) el.removeAttribute('aria-describedby'); else el.setAttribute('aria-describedby', h.id); return ok; };
      el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', function () { if (lab.classList.contains('bad')) check(); });
      return { el: el, check: check };
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = fields.filter(function (f) { return !f.check(); });
      err.textContent = bad.length ? 'Bitte prüfen Sie die markierten Felder.' : '';
      draft.classList.remove('show');
      if (bad.length) { bad[0].el.focus(); return; }
      var n = form.querySelector('#f-name').value.trim(), m = form.querySelector('#f-mail').value.trim(), t = form.querySelector('#f-msg').value.trim();
      bodyText = t + '\n\n' + n + '\n' + m;
      open.href = 'mailto:' + CFG.email + '?subject=' + encodeURIComponent(CFG.subject) + '&body=' + encodeURIComponent(bodyText);
      void draft.offsetWidth; draft.classList.add('show');
    });
    copy.addEventListener('click', function () {
      var txt = 'An: ' + CFG.email + '\nBetreff: ' + CFG.subject + '\n\n' + bodyText;
      var done = function (ok) { copy.textContent = ok ? 'Kopiert' : 'Kopieren nicht möglich'; setTimeout(function () { copy.textContent = 'Text kopieren'; }, 2000); };
      try { navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); }); } catch (x) { done(false); }
    });
  }
}

/* ---------- Abschnitte ---------- */
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const TILE_SEQ = ['light', 'dark', 'cool', 'sand', 'dark2', 'light', 'sand', 'dark'];

function heroWaves(P) {
  return `<svg class="waves" viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
<defs><linearGradient id="fadeX" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".18" stop-color="#fff"/><stop offset=".82" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="m"><rect width="1200" height="460" fill="url(#fadeX)"/></mask>
<radialGradient id="glow" cx=".7" cy=".5" r=".5"><stop offset="0" stop-color="${P.glow}" stop-opacity=".75"/><stop offset="1" stop-color="${P.dark}" stop-opacity="0"/></radialGradient>
<path id="wave" d="M0 300 C150 200 450 400 600 300 S1050 400 1200 300 S1650 400 1800 300 S2250 400 2400 300"/></defs>
<rect width="1200" height="460" fill="url(#glow)"/>
<g fill="none" stroke="${P.ink2OnDark}" stroke-width="1"><circle class="ring" cx="850" cy="230" r="110" stroke-opacity=".35"/><circle class="ring ring2" cx="850" cy="230" r="180" stroke-opacity=".25"/><circle class="ring ring3" cx="850" cy="230" r="250" stroke-opacity=".15"/></g>
<g mask="url(#m)" fill="none" stroke="${P.linkOnDark}" stroke-linecap="round">
<g transform="translate(0 -40)"><use class="wv" href="#wave" stroke-width="2"/></g>
<g transform="translate(0 -22) scale(1 1.15)"><use class="wv wv2" href="#wave" stroke="${P.accent}" stroke-width="1.4" stroke-opacity=".8"/></g>
<g transform="translate(0 -8)"><use class="wv wv3" href="#wave" stroke-width="1" stroke-opacity=".4"/></g>
<g transform="translate(0 10) scale(1 .9)"><use class="wv wv4" href="#wave" stroke="${P.accent}" stroke-width=".9" stroke-opacity=".45"/></g></g></svg>`;
}

function aboutArt(P) {
  return `<svg viewBox="0 0 560 300" style="width:min(560px,92%);height:auto" aria-hidden="true">
<rect x="70" y="150" width="420" height="150" rx="26" fill="${mix(P.light, P.inkOnLight, 0.07)}"/>
<rect x="110" y="100" width="340" height="200" rx="24" fill="${mix(P.light, P.inkOnLight, 0.035)}"/>
<rect x="150" y="56" width="260" height="244" rx="22" fill="#FFFFFF"/>
<rect x="176" y="86" width="120" height="10" rx="5" fill="${mix('#FFFFFF', P.inkOnLight, 0.1)}"/><rect x="176" y="108" width="80" height="10" rx="5" fill="${mix('#FFFFFF', P.inkOnLight, 0.06)}"/>
<rect x="232" y="140" width="96" height="96" rx="28" fill="${P.accent}"/>
<path d="M258 190 l14 14 l30 -32" fill="none" stroke="${P.onAccent}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function ringsArt(P) {
  return `<svg class="rings" viewBox="0 0 520 240" aria-hidden="true"><g fill="none" stroke="${P.ink2OnDark}" stroke-width="1">
<circle class="ring" cx="260" cy="250" r="90" stroke-opacity=".4" style="transform-origin:260px 250px"/><circle class="ring ring2" cx="260" cy="250" r="150" stroke-opacity=".28" style="transform-origin:260px 250px"/><circle class="ring ring3" cx="260" cy="250" r="210" stroke-opacity=".16" style="transform-origin:260px 250px"/></g>
<circle cx="260" cy="250" r="44" fill="${P.accent}"/><circle cx="260" cy="250" r="64" fill="none" stroke="${P.linkOnDark}" stroke-opacity=".5" stroke-width="1.5"/></svg>`;
}

function teamArt(P) {
  const l = mix(P.tileB, P.inkOnLight, 0.15);
  return `<svg viewBox="0 0 520 160" style="width:min(520px,92%);height:auto" aria-hidden="true"><g fill="none" stroke="${l}" stroke-width="2"><path d="M80 110 L200 60 L320 100 L440 50"/><path d="M200 60 L260 140 L320 100"/></g>
<circle cx="80" cy="110" r="22" fill="${P.inkOnLight}"/><circle cx="200" cy="60" r="28" fill="${P.accent}"/><circle cx="320" cy="100" r="24" fill="${P.inkOnLight}"/><circle cx="440" cy="50" r="20" fill="${P.ink2OnLight}"/><circle cx="260" cy="140" r="16" fill="${mix(P.ink2OnLight, '#FFFFFF', 0.4)}"/></svg>`;
}

function ctaWaves() {
  return `<svg class="deco-waves" viewBox="0 0 300 170" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round"><path d="M0 120 C50 80 100 160 150 120 S250 80 300 120" stroke-width="3"/><path d="M0 140 C50 100 100 180 150 140 S250 100 300 140" stroke-width="2" stroke-opacity=".5"/><path d="M0 100 C50 60 100 140 150 100 S250 60 300 100" stroke-width="1.5" stroke-opacity=".3"/></g></svg>`;
}

function telHref(phone) {
  let p = phone.replace(/\(0\)/g, '').replace(/[^\d+]/g, '');
  if (p.indexOf('+') > 0) p = p.replace(/\+/g, '');
  return p.length >= 3 ? 'tel:' + p : '';
}

/* ---------- Platzhalter {firma} / {ort} ---------- */
function fillText(t, name, ort) {
  /* Sicherheit (ReDoS): Länge begrenzen; nur bei Platzhaltern arbeiten und lange
     Leerraum-Folgen vorher kürzen, sonst laufen die \s-Regexe quadratisch. */
  t = t.slice(0, 5000);
  if (t.indexOf('{') < 0) return t;
  t = t.replace(/\s{3,}/g, (m) => (/\n[^\n]*\n/.test(m) ? '\n\n' : m.indexOf('\n') >= 0 ? '\n' : ' '));
  let out = t;
  const one = (token, val) => {
    const re = new RegExp('\\{' + token + '\\}', 'gi');
    if (val) { out = out.replace(re, val); return; }
    if (token === 'firma') {
      out = out.replace(new RegExp('(^|[.!?]\\s+)\\{firma\\}', 'gi'), '$1Unser Betrieb');
      out = out.replace(new RegExp('\\s+(?:von|bei|für|mit)\\s+\\{firma\\}', 'gi'), '');
      out = out.replace(re, 'unser Betrieb');
      return;
    }
    out = out.replace(new RegExp('\\s*(?:\\b(?:in|aus|bei|für|von|im|am|rund um)\\s+)?\\{' + token + '\\}', 'gi'), '');
  };
  one('firma', name); one('ort', ort);
  if (out !== t) out = out.replace(/[ \t]{2,}/g, ' ').replace(/\s+([.,;:!?])/g, '$1').replace(/\s*[–-]\s*([.,;:!?])/g, '$1').replace(/^\s*[–-]\s*/, '').replace(/\s+(und|oder|&)\s*([.,;:!?])/g, '$2').trim();
  return out;
}
function fillDeep(v, name, ort, key, depth = 0) {
  if (typeof v === 'string') return key === 'logo' ? v : fillText(v, name, ort);
  if (depth > 4) return undefined; // config ist höchstens 3 Ebenen tief (services.items[].title)
  if (Array.isArray(v)) return v.slice(0, 50).map((x) => fillDeep(x, name, ort, undefined, depth + 1));
  if (v && typeof v === 'object') { const o = {}; for (const k of Object.keys(v).slice(0, 60)) o[k] = fillDeep(v[k], name, ort, k, depth + 1); return o; }
  return v;
}

/* ---------- render ---------- */
function render(config, opts) {
  const raw = config && typeof config === 'object' ? config : {};
  opts = opts && typeof opts === 'object' ? opts : {};
  const teaser = opts.teaser === true;
  const rb = raw.brand && typeof raw.brand === 'object' ? raw.brand : {};
  const rc = raw.contact && typeof raw.contact === 'object' ? raw.contact : {};
  const rl = raw.legal && typeof raw.legal === 'object' ? raw.legal : {};
  const phName = (str(rb.name, 120) || str(rl.company, 120) || str(rc.company, 120)).replace(/\{(firma|ort)\}/gi, '');
  const phOrt = str(rc.city, 120).replace(/\{(firma|ort)\}/gi, '').replace(/^\s*(D-)?\d{4,5}\s*/i, '').trim();
  const c = fillDeep(raw, phName, phOrt);
  const fam = resolveFamily(raw);
  const F = FAM[fam] || FAM.tech;
  const o = (k) => (c[k] && typeof c[k] === 'object' ? c[k] : {});
  const brand = o('brand'), ribbon = o('ribbon'), hero = o('hero'), about = o('about'), services = o('services');
  const highlight = o('highlight'), proc = o('process'), team = o('team'), contact = o('contact'), legal = o('legal');
  const P = derivePalette(o('colors'));

  const name = str(brand.name, 120) || str(legal.company, 120) || str(contact.company, 120) || 'Ihre Firma';
  const logo = typeof brand.logo === 'string' && brand.logo.length < 2000000 && LOGO_RE.test(brand.logo) ? brand.logo : '';
  let logoH = Number(brand.logoHeight); if (!Number.isFinite(logoH)) logoH = 36; logoH = Math.round(Math.max(24, Math.min(56, logoH)));
  const navH = Math.max(44, logoH + 12);

  const email = str(contact.email, 200); const emailOk = MAIL_RE.test(email);
  const phone = str(contact.phone, 60); const tel = telHref(phone);
  const company = str(contact.company, 160) || str(legal.company, 160) || name;
  const street = str(contact.street, 160), city = str(contact.city, 160);
  const addrLine = [street, city].filter(Boolean).join(', ');

  const svcItems = Array.isArray(services.items) ? services.items.filter((x) => x && typeof x === 'object' && (str(x.title) || str(x.text))).slice(0, 8) : [];
  const steps = Array.isArray(proc.steps) ? proc.steps.map((s) => str(s, 60)).filter(Boolean).slice(0, 10) : [];
  const bullets = Array.isArray(highlight.bullets) ? highlight.bullets.map((s) => str(s, 80)).filter(Boolean).slice(0, 8) : [];

  const on = {
    ribbon: ribbon.enabled !== false && !!str(ribbon.text),
    about: about.enabled !== false && !!(str(about.title) || str(about.text)),
    services: services.enabled !== false && svcItems.length > 0,
    highlight: highlight.enabled === true && !!(str(highlight.title) || str(highlight.text)),
    process: proc.enabled !== false && steps.length >= 2,
    team: team.enabled !== false && !!(str(team.title) || str(team.text)),
    contact: !!(emailOk || phone || street || city || str(contact.headline)),
  };

  const navItems = [];
  if (on.about) navItems.push(['ueber', str(about.eyebrow, 24) || 'Über uns']);
  if (on.services) navItems.push(['angebot', str(services.eyebrow, 24) || 'Leistungen']);
  if (on.highlight) navItems.push(['highlight', str(highlight.eyebrow, 24) || 'Angebot']);
  if (on.process) navItems.push(['ablauf', str(proc.eyebrow, 24) || 'Vorgehen']);
  if (on.contact) navItems.push(['kontakt', 'Kontakt']);
  const navList = navItems.map(([id, l]) => `<li><a href="#${id}">${esc(l)}</a></li>`).join('');

  const brandMark = logo ? `<img src="${logo}" alt="${escAttr(name)}">` : `<span class="wordmark">${esc(name)}</span>`;
  const out = [];

  /* Hero */
  const cta1 = str(hero.cta1, 40), cta2 = str(hero.cta2, 40);
  const heroBtns = (cta1 || cta2) ? `<div class="btns reveal">${cta1 && on.contact ? `<a class="btn btn--primary" href="#kontakt">${esc(cta1)}</a>` : ''}${cta2 ? `<a class="btn btn--ghost" href="#${on.services ? 'angebot' : on.contact ? 'kontakt' : 'top'}">${esc(cta2)}</a>` : ''}</div>` : '';
  const stackA = [];
  const heroLight = F.heroCls !== 'dark';
  stackA.push(`<section class="tile tile--hero ${F.heroCls}" id="top">
<h1 class="t-hero reveal">${esc(str(hero.headline, 160) || name)}</h1>
${str(hero.sub) ? `<p class="t-sub reveal">${lines(str(hero.sub, 400))}</p>` : ''}
${heroBtns}
<div class="media reveal">${heroMotif(P, fam, (name.replace(/[^A-Za-zÄÖÜäöü]/g, '')[0] || 'A').toUpperCase())}</div></section>`);

  if (on.about && !teaser) {
    stackA.push(`<section class="tile tile--hero ${heroLight ? (fam === 'editorial' ? 'light' : 'cool') : 'light'}" id="ueber">
${str(about.eyebrow) ? `<p class="eyebrow reveal">${esc(str(about.eyebrow, 60))}</p>` : ''}
${str(about.title) ? `<h2 class="t-hero reveal" style="max-width:860px">${esc(str(about.title, 160))}</h2>` : ''}
<div class="reveal">${paras(about.text, 'body-copy')}</div>
<div class="btns reveal">${on.services ? `<a class="btn btn--dark" href="#angebot">${esc(str(services.eyebrow, 40) || 'Unsere Leistungen')}</a>` : ''}${on.contact ? `<a class="btn btn--ghost" href="#kontakt">Kontakt</a>` : ''}</div>
<div class="media reveal">${aboutArt(P)}</div></section>`);
  }
  out.push(`<div class="stack">${stackA.join('\n')}</div>`);

  /* Leistungen */
  if (on.services) {
    out.push(`<section class="section white" id="angebot" style="padding-bottom:44px"><div class="section-head wrap">
${str(services.eyebrow) ? `<p class="eyebrow reveal">${esc(str(services.eyebrow, 60))}</p>` : ''}
<h2 class="t-hero reveal">${esc(str(services.title, 160) || 'Was wir für Sie tun.')}</h2></div></section>`);
    const tiles = (teaser ? svcItems.slice(0, 2) : svcItems).map((it, i) => {
      const bg = F.seq[i % F.seq.length];
      return `<article class="tile ${bg}">
${str(it.title) ? `<h3 class="t-h1 reveal">${esc(str(it.title, 80))}</h3>` : ''}
${str(it.text) ? `<p class="t-lead reveal">${lines(str(it.text, 400))}</p>` : ''}
${str(it.benefit) ? `<p class="benefit reveal"><b>Nutzen</b>${esc(str(it.benefit, 240))}</p>` : ''}
<div class="media reveal"><div class="ico-wrap">${icon(str(it.icon, 20), i)}</div></div></article>`;
    });
    if (on.contact && !teaser) {
      const wide = svcItems.length % 2 === 0 ? ' wide' : '';
      tiles.push(`<article class="tile acc${wide}">
<h3 class="t-h1 reveal">Ihr Vorhaben.</h3>
<p class="t-lead reveal">${esc(str(contact.headline, 200) || 'Sprechen Sie uns an.')}</p>
<div class="btns reveal"><a class="btn btn--dark" href="#kontakt">${esc(cta1 || 'Kontakt aufnehmen')}</a></div>
<div class="media reveal">${ctaWaves()}</div></article>`);
    }
    out.push(`<div class="promo stack">${tiles.join('\n')}</div>`);
  }

  /* Highlight */
  if (on.highlight && !teaser) {
    const hcta = str(highlight.cta, 40);
    out.push(`<div class="stack" style="padding:0 var(--gutter) var(--gutter)"><section class="tile tile--hero hl dark" id="highlight">
${str(highlight.eyebrow) ? `<p class="eyebrow reveal">${esc(str(highlight.eyebrow, 60))}</p>` : ''}
${str(highlight.title) ? `<h2 class="t-hero reveal" style="max-width:860px">${esc(str(highlight.title, 160))}</h2>` : ''}
<div class="reveal">${paras(highlight.text, 'body-copy')}</div>
${bullets.length ? `<ul class="chips reveal">${bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
${hcta && on.contact ? `<div class="btns reveal"><a class="btn btn--primary" href="#kontakt">${esc(hcta)}</a></div>` : ''}
<div class="media reveal">${ringsArt(P)}</div></section></div>`);
  }

  /* Vorgehen */
  if (on.process && !teaser) {
    out.push(`<section class="section white" id="ablauf"><div class="wrap"><div class="section-head">
${str(proc.eyebrow) ? `<p class="eyebrow reveal">${esc(str(proc.eyebrow, 60))}</p>` : ''}
<h2 class="t-hero reveal">${esc(str(proc.title, 160) || 'Unser Vorgehen.')}</h2>
${str(proc.intro) ? `<p class="t-lead reveal">${esc(str(proc.intro, 300))}</p>` : ''}</div>
<ol class="steps" style="--n:${steps.length}">${steps.map((s, i) => `<li><span class="n">${i + 1}</span>${esc(s)}</li>`).join('')}</ol></div></section>`);
  }

  /* Team */
  if (on.team && !teaser) {
    out.push(`<div class="stack" style="padding:0 var(--gutter) var(--gutter)"><section class="tile cool team-tile">
${str(team.eyebrow) ? `<p class="eyebrow reveal">${esc(str(team.eyebrow, 60))}</p>` : ''}
${str(team.title) ? `<h2 class="t-hero reveal">${esc(str(team.title, 160))}</h2>` : ''}
<div class="reveal">${paras(team.text, 'body-copy')}</div>
${str(team.note) ? `<p class="reveal" style="margin-top:14px;font-weight:600">${esc(str(team.note, 160))}</p>` : ''}
<div class="media reveal">${teamArt(P)}</div></section></div>`);
  }

  /* Kontakt */
  const subject = 'Anfrage über die Website von ' + name;
  if (on.contact && !teaser) {
    const addr = `<address class="addr reveal">${logo ? `<span class="plate"><img src="${logo}" alt="${escAttr(name)}"></span><br>` : ''}
<strong>${esc(company)}</strong>${street ? `<br>${esc(street)}` : ''}${city ? `<br>${esc(city)}` : ''}
${phone ? `<br>Telefon ${tel ? `<a href="${escAttr(tel)}">${esc(phone)}</a>` : esc(phone)}` : ''}
${emailOk ? `<br>E-Mail <a href="mailto:${escAttr(email)}">${esc(email)}</a>` : ''}</address>`;
    const form = emailOk ? `<form class="form reveal" id="cform" novalidate>
<label>Name<input type="text" id="f-name" name="name" autocomplete="name" required></label>
<label>E-Mail<input type="email" id="f-mail" name="email" autocomplete="email" required></label>
<label>Ihr Anliegen<textarea id="f-msg" name="msg" required></textarea></label>
<label class="consent"><input type="checkbox" id="f-ok" required><span>Ich bin damit einverstanden, dass meine Angaben zur Bearbeitung meiner Anfrage per E-Mail an ${esc(company)} übermittelt werden.</span></label>
<p class="err" id="f-err" aria-live="polite"></p>
<button class="btn btn--primary" type="submit">E-Mail vorbereiten</button>
<div class="draft" id="f-draft" aria-live="polite">Ihr E-Mail-Entwurf an ${esc(email)} ist vorbereitet. Öffnen Sie ihn in Ihrem Mailprogramm und senden Sie ihn von dort ab.
<div class="row"><a class="btn btn--primary btn--sm" id="f-open" href="mailto:${escAttr(email)}">E-Mail-Entwurf öffnen</a><button class="btn btn--ghost btn--sm" type="button" id="f-copy">Text kopieren</button></div></div></form>` : '';
    out.push(`<section class="contact dark" id="kontakt"><div class="wrap" style="text-align:center">
<p class="eyebrow reveal">Kontakt</p>
<h2 class="t-hero reveal" style="max-width:820px;margin:0 auto">${esc(str(contact.headline, 200) || 'Sprechen Sie uns an.')}</h2>
<div class="cgrid${form ? '' : ' solo'}">${addr}${form}</div></div></section>`);
  }

  /* Footer, Impressum, Datenschutz */
  const lc = str(legal.company, 160) || company;
  const rep = str(legal.representative, 160), reg = str(legal.register, 200), vat = str(legal.vatId, 60), extra = str(legal.extra, 1500), authority = str(legal.authority, 400);
  const contactBits = [phone ? 'Telefon: ' + phone : '', emailOk ? 'E-Mail: ' + email : ''].filter(Boolean).join(' · ');
  const now = new Date();
  /* Anschrift nicht doppeln, wenn sie schon im Anbieter-Feld steht (Editor-Platzhalter: „Firma, Anschrift“) */
  const nrm = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim();
  const addrRest = [street, city].filter((x) => x && !nrm(lc).includes(nrm(x))).join(', ');
  const provider = [lc, addrRest].filter(Boolean).join(', ');
  const imp = [
    ['Anbieter', provider],
    rep ? ['Vertretungsberechtigt', rep] : null,
    contactBits ? ['Kontakt', contactBits] : null,
    reg ? ['Registereintrag', reg] : null,
    vat ? ['Umsatzsteuer-ID', vat] : null,
    extra ? ['Weitere Angaben', extra] : null,
    ['Verbraucherstreitbeilegung', 'Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.'],
  ].filter(Boolean);
  const ds = [
    ['1. Verantwortlicher', provider + (rep ? ', vertreten durch ' + rep : '') + '.' + (contactBits ? ' ' + contactBits : '')],
    ['2. Bereitstellung der Website und Server-Logfiles', 'Beim Aufruf dieser Website verarbeitet der Webserver automatisch Daten, die Ihr Browser übermittelt: IP-Adresse, Datum und Uhrzeit des Zugriffs, aufgerufene Seite, Referrer-URL, Browsertyp und -version sowie Betriebssystem. Dies ist technisch erforderlich, um die Website auszuliefern und ihre Sicherheit und Stabilität zu gewährleisten. Rechtsgrundlage ist unser berechtigtes Interesse nach Art. 6 Abs. 1 lit. f DSGVO. Die Daten werden gelöscht, sobald sie für diesen Zweck nicht mehr erforderlich sind.'],
    ['3. Hosting', 'Diese Website wird bei einem externen Hosting-Dienstleister betrieben, der die unter Ziffer 2 genannten Daten in unserem Auftrag und nach unseren Weisungen verarbeitet (Art. 28 DSGVO).'],
    ['4. Keine Cookies, kein Tracking, keine externen Dienste', 'Diese Website setzt keine Cookies, verwendet keine Analyse- oder Trackingwerkzeuge und speichert keine Informationen auf Ihrem Endgerät. Schriftarten und Grafiken sind direkt in die Website eingebunden; beim Aufruf werden keine Daten an Dritte übertragen.'],
    ['5. Kontaktaufnahme', (emailOk ? 'Das Kontaktformular sendet keine Daten an unseren Server. Es erstellt lediglich einen E-Mail-Entwurf in Ihrem eigenen E-Mail-Programm, den Sie selbst absenden. ' : '') + 'Wenn Sie uns per E-Mail oder Telefon kontaktieren, verarbeiten wir Ihre Angaben (z. B. Name, E-Mail-Adresse, Ihr Anliegen) zur Bearbeitung Ihrer Anfrage. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, sofern Ihre Anfrage mit einem Vertrag oder vorvertraglichen Maßnahmen zusammenhängt, im Übrigen unser berechtigtes Interesse an der Beantwortung von Anfragen (Art. 6 Abs. 1 lit. f DSGVO). Wir löschen die Daten, sobald Ihre Anfrage erledigt ist und keine gesetzlichen Aufbewahrungspflichten entgegenstehen.'],
    ['6. Ihre Rechte', 'Sie haben das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18), Datenübertragbarkeit (Art. 20) sowie das Recht, einer Verarbeitung auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit zu widersprechen (Art. 21).' + (emailOk ? ' Wenden Sie sich dazu einfach an ' + email + '.' : '')],
    ['7. Beschwerderecht', authority ? 'Sie haben das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren. Für uns zuständig ist: ' + authority : 'Sie haben das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren, insbesondere in dem Mitgliedstaat Ihres Aufenthaltsorts, Ihres Arbeitsplatzes oder des Orts des mutmaßlichen Verstoßes (Art. 77 DSGVO).'],
    ['8. Aktualität', 'Wir passen diese Datenschutzerklärung an, wenn sich die Website oder die rechtlichen Vorgaben ändern. Stand: ' + MONTHS[now.getMonth()] + ' ' + now.getFullYear() + '.'],
  ];
  const grid = (rows) => `<div class="imp-grid">${rows.map(([h, p]) => `<div><h3>${esc(h)}</h3><p>${lines(p)}</p></div>`).join('')}</div>`;
  const footer = `<footer class="footer"><div class="wrap">
${logo ? `<img class="footer-logo" src="${logo}" alt="${escAttr(name)}">` : `<span class="wordmark">${esc(name)}</span>`}
<div class="legal"><span>© ${now.getFullYear()} ${esc(lc)}${addrRest ? ' · ' + esc(addrRest) : ''}</span><span class="legal-links"><a href="#impressum">Impressum</a><a href="#datenschutz">Datenschutz</a></span></div>
<hr><section class="imp" id="impressum"><h2>Impressum</h2><p>Angaben gemäß § 5 Digitale-Dienste-Gesetz (DDG)</p>${grid(imp)}</section>
<hr><section class="imp" id="datenschutz"><h2>Datenschutzerklärung</h2><p>Nachfolgend informieren wir Sie gemäß Art. 13 Datenschutz-Grundverordnung (DSGVO) darüber, welche personenbezogenen Daten beim Besuch dieser Website verarbeitet werden.</p>${grid(ds)}</section>
</div></footer>`;

  const CFG = JSON.stringify({ email: emailOk && !teaser ? email : '', subject, teaser })
    .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const wm = teaser ? '<div class="wm" aria-hidden="true"></div>' : opts.watermark ? '<div class="wm" aria-hidden="true"></div><div class="wm-band" aria-hidden="true">Vorschau – Export nach Kauf</div>' : '';
  const lockSvg = '<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';
  const mainHtml = teaser
    ? `<div class="teaser">${out.join('\n')}<div class="teaser-fade"><span class="lock">${lockSvg}Vollständige Seite nach dem Kauf</span></div></div>`
    : `${on.ribbon ? `<div class="ribbon">${esc(str(ribbon.text, 200))}${on.contact && str(ribbon.linkText) ? ` <a class="link-arrow" href="#kontakt">${esc(str(ribbon.linkText, 40))}</a>` : ''}</div>` : ''}\n${out.join('\n')}`;
  const desc = str(hero.sub, 160) || str(about.text, 160);

  return `<!DOCTYPE html>
<html lang="de" class="fam-${fam}${teaser ? ' is-teaser' : ''}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(name)}</title>
${desc ? `<meta name="description" content="${escAttr(desc.replace(/\s+/g, ' '))}">` : ''}
<meta name="theme-color" content="${P.light}">
<style>
${fontFaces(opts, fam)}
${css(P, navH, logoH, fam, !!opts.watermark)}
${teaser ? teaserCss(P) : ''}
</style>
</head>
<body>
<nav class="nav" aria-label="Hauptnavigation"><div class="nav-in">
<a class="brand" href="#top" aria-label="${escAttr(name)} – zur Startseite">${brandMark}</a>
${navList ? `<ul class="nav-links">${navList}</ul><button class="nav-burger" aria-expanded="false" aria-controls="menu" aria-label="Menü öffnen"><span></span><span></span></button>` : ''}
</div></nav>
${navList ? `<div class="menu" id="menu"><ul>${navList}</ul></div>` : ''}
<main>
${mainHtml}
</main>
${teaser ? '' : footer}
${wm}
<script>
(${clientScript.toString()})(${CFG});${emailOk && !teaser ? `\n(${formScript.toString()})(${CFG});` : ''}
</script>
</body>
</html>`;
}

module.exports = { render, sampleConfig, derivePalette, contrast, ICONS: ICONS_LIST, esc };
