'use strict';
const { check, fail } = require('../lib/auth');
const { buildConfig, themes } = require('../lib/themes');
const profile = require('../lib/profile');

// Liefert die Starttexte eines Themas – nur für zahlende Kunden.
module.exports = (req, res) => {
  const auth = String(req.headers.authorization || '');
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!check(token)) return fail(res, 402, 'Nur nach Kauf verfügbar.');
  const id = String((req.query && req.query.id) || '');
  if (!themes.some(t => t.id === id)) return fail(res, 404, 'Unbekanntes Thema.');
  res.setHeader('Cache-Control', 'no-store');
  const pr = profile.decode(String((req.query && req.query.profile) || ''));
  res.status(200).json(pr ? buildConfig(id, {}, { profile: pr }) : buildConfig(id, {}));
};
