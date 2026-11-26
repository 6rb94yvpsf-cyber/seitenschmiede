'use strict';
const { stripe, sign, fail, VALID_DAYS } = require('../lib/auth');

module.exports = async (req, res) => {
  const id = String((req.query && req.query.session_id) || '');
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(id)) return fail(res, 400, 'Ungültige Sitzungs-ID.');
  try {
    const s = await stripe('GET', 'checkout/sessions/' + encodeURIComponent(id));
    // Nur Sitzungen dieses Produkts zählen (gleiches Stripe-Konto kann andere Verkäufe haben).
    if (!s.metadata || s.metadata.produkt !== 'seitenschmiede') return fail(res, 404, 'Diese Bestellung wurde nicht gefunden.');
    if (s.payment_status !== 'paid') return fail(res, 402, 'Die Zahlung ist noch nicht abgeschlossen.');
    const exp = s.created * 1000 + VALID_DAYS * 864e5;
    if (exp < Date.now()) return fail(res, 410, 'Der Bearbeitungszugang ist abgelaufen (30 Tage nach Kauf).');
    const token = sign({ sid: id, exp });
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ token, expires: exp, test: id.startsWith('cs_test_') });
  } catch (e) {
    if (!e.public) console.error(e);
    fail(res, e.status || 500, e.public ? e.message : 'Interner Fehler. Bitte später erneut versuchen.');
  }
};
