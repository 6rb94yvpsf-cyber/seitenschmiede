'use strict';
const fs = require('fs');
const path = require('path');
const { check, fail, tooBig } = require('../lib/auth');
const { render } = require('../lib/template');
const { resolveFamily } = require('../lib/fonts');

const cache = {};
function read(pkg, file) {
  const key = pkg + '/' + file;
  if (!cache[key]) cache[key] = fs.readFileSync(path.join(process.cwd(), 'node_modules', '@fontsource', pkg, 'files', file)).toString('base64');
  return cache[key];
}

// Überschrift-Schrift je Design-Familie (nur die benötigte wird eingebettet)
const HEADING = {
  trust: { name: 'Fraunces', weight: 600, pkg: 'fraunces', file: 'fraunces-latin-600-normal.woff2' },
  organic: { name: 'Fraunces', weight: 600, pkg: 'fraunces', file: 'fraunces-latin-600-normal.woff2' },
  editorial: { name: 'Fraunces', weight: 500, pkg: 'fraunces', file: 'fraunces-latin-500-normal.woff2' },
  craft: { name: 'Barlow Condensed', weight: 700, pkg: 'barlow-condensed', file: 'barlow-condensed-latin-700-normal.woff2' },
  energy: { name: 'Barlow Condensed', weight: 700, pkg: 'barlow-condensed', file: 'barlow-condensed-latin-700-normal.woff2' }
};

function fontData(family) {
  const d = {};
  for (const w of [400, 500, 600, 700]) d[w] = read('inter', 'inter-latin-' + w + '-normal.woff2');
  const h = HEADING[family];
  d.heading = h ? { name: h.name, weight: h.weight, data: read(h.pkg, h.file) } : null;
  return d;
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return fail(res, 405, 'Nur POST');
  if (tooBig(req, res)) return;
  const body = req.body || {};
  if (!check(body.token)) return fail(res, 402, 'Export nur nach Kauf möglich (oder Zugang abgelaufen).');
  if (!body.config || typeof body.config !== 'object') return fail(res, 400, 'Keine Daten übermittelt.');
  try {
    const family = resolveFamily(body.config);
    const html = render(body.config, { watermark: false, fontMode: 'embed', fontData: fontData(family) });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="index.html"');
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).send(html);
  } catch (e) {
    console.error(e);
    fail(res, 500, 'Export fehlgeschlagen. Bitte erneut versuchen.');
  }
};
