'use strict';
const { stripe, origin, fail, tooBig } = require('../lib/auth');
const { themes } = require('../lib/themes');
const profile = require('../lib/profile');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return fail(res, 405, 'Nur POST');
  if (tooBig(req, res, 4096)) return;
  const body = req.body || {};
  if (body.consent !== true) return fail(res, 400, 'Bitte bestätigen Sie AGB, Datenschutz und den Hinweis zum Widerrufsrecht.');
  try {
    const o = origin(req);
    // Gewähltes Thema + Antworten in die Rückkehr-Adresse (im iframe ist localStorage vom Vollbild-Editor getrennt)
    let extra = '';
    if (typeof body.theme === 'string' && themes.some(t => t.id === body.theme)) extra += '&t=' + encodeURIComponent(body.theme);
    const pr = profile.clean(body.profile);
    if (pr) { const enc = profile.encode(pr); if (enc) extra += '&p=' + enc; }
    const cents = parseInt(process.env.PRICE_CENTS || '19900', 10);
    const form = {
      mode: 'payment',
      locale: 'de',
      'line_items[0][quantity]': '1',
      'line_items[0][price_data][currency]': 'eur',
      'line_items[0][price_data][unit_amount]': String(cents),
      'line_items[0][price_data][product_data][name]': 'Website mit Seitenschmiede',
      'line_items[0][price_data][product_data][description]': 'Website-Editor mit Live-Vorschau und Export als HTML-Datei, 30 Tage Bearbeitungszugang',
      billing_address_collection: 'required',
      success_url: o + '/?session_id={CHECKOUT_SESSION_ID}' + extra,
      cancel_url: o + '/?abgebrochen=1',
      'metadata[produkt]': 'seitenschmiede',
      'metadata[zustimmung_widerruf]': 'ja',
      'metadata[zustimmung_zeit]': new Date().toISOString(),
      'custom_text[submit][message]': 'Sie haben zugestimmt, dass wir sofort mit der Bereitstellung beginnen; Ihr Widerrufsrecht erlischt damit.'
    };
    if (process.env.STRIPE_INVOICE === '1') form['invoice_creation[enabled]'] = 'true';
    const s = await stripe('POST', 'checkout/sessions', form);
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ url: s.url });
  } catch (e) {
    if (!e.public) console.error(e);
    fail(res, e.status || 500, e.public ? e.message : 'Interner Fehler. Bitte später erneut versuchen.');
  }
};
