'use strict';
// Profil (Antworten aus dem Seiten-Check) sicher übernehmen und für die URL kodieren.
function clean(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
  try {
    const th = require('./themes');
    if (typeof th.validateProfile === 'function') return th.validateProfile(p);
  } catch (e) { /* Katalog ohne validateProfile */ }
  return null;
}
function encode(p) {
  const s = Buffer.from(JSON.stringify(p)).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  return s.length <= 600 ? s : '';
}
function decode(s) {
  if (typeof s !== 'string' || !s || s.length > 800 || !/^[A-Za-z0-9_-]+$/.test(s)) return null;
  try { return clean(JSON.parse(Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'))); } catch (e) { return null; }
}
module.exports = { clean, encode, decode };
