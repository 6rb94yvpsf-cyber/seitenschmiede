'use strict';
const crypto = require('crypto');

const VALID_DAYS = 30;

function secret() {
  const k = process.env.STRIPE_SECRET_KEY || '';
  if (!k) return null;
  // Eigenes TOKEN_SECRET bevorzugt (Stripe-Key rotierbar), sonst vom Stripe-Key abgeleitet
  if (process.env.TOKEN_SECRET && process.env.TOKEN_SECRET.length >= 32) return crypto.createHash('sha256').update('seitenschmiede-v1:' + process.env.TOKEN_SECRET).digest();
  return crypto.createHash('sha256').update('seitenschmiede-v1:' + k).digest();
}

function b64url(buf) {
  return Buffer.from(buf).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function sign(payload) {
  const s = secret();
  if (!s) return null;
  const body = b64url(JSON.stringify(payload));
  const mac = b64url(crypto.createHmac('sha256', s).update(body).digest());
  return body + '.' + mac;
}

function check(token) {
  const s = secret();
  if (!s || typeof token !== 'string' || token.length > 600) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const mac = b64url(crypto.createHmac('sha256', s).update(parts[0]).digest());
  const a = Buffer.from(mac), b = Buffer.from(parts[1]);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  let p;
  try { p = JSON.parse(Buffer.from(parts[0].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')); } catch (e) { return null; }
  if (!p || typeof p.exp !== 'number' || p.exp < Date.now()) return null;
  return p;
}

async function stripe(method, path, form) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) { const e = new Error('Stripe ist noch nicht eingerichtet (STRIPE_SECRET_KEY fehlt).'); e.status = 503; e.public = true; throw e; }
  // STRIPE_API_BASE nur für lokale Tests (Mock); auf Vercel immer die echte Stripe-API.
  const base = (!process.env.VERCEL && process.env.STRIPE_API_BASE) || 'https://api.stripe.com/v1/';
  const r = await fetch(base + path, {
    method,
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form ? new URLSearchParams(form).toString() : undefined
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    // Details nur ins Log – Stripe-Meldungen können Interna enthalten (z. B. Schlüssel-Hinweise).
    console.error('Stripe', method, path.split('/')[0], r.status, (j.error && (j.error.code || j.error.type)) || '');
    const notFound = r.status === 404 || (j.error && j.error.code === 'resource_missing');
    const e = new Error(notFound ? 'Diese Bestellung wurde nicht gefunden.' : 'Der Zahlungsdienst ist gerade nicht erreichbar. Bitte später erneut versuchen.');
    e.status = notFound ? 404 : 502; e.public = true; throw e;
  }
  return j;
}

function origin(req) {
  if (process.env.PUBLIC_ORIGIN) return process.env.PUBLIC_ORIGIN.replace(/\/+$/, '');
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = req.headers['x-forwarded-proto'] || 'https';
  return proto.split(',')[0] + '://' + host;
}

function fail(res, status, msg) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(status).json({ error: msg });
}

// 413 bei zu großem Body (Vercel erlaubt bis 4,5 MB; Logo < 300 KB reicht weit darunter).
const MAX_BODY = 2.5 * 1024 * 1024;
function tooBig(req, res, max = MAX_BODY) {
  const len = Number(req.headers['content-length'] || 0);
  if (len > max) { fail(res, 413, 'Die Daten sind zu groß (z. B. Logo verkleinern).'); return true; }
  return false;
}

module.exports = { sign, check, stripe, origin, fail, tooBig, VALID_DAYS };
