'use strict';
const { check, origin, fail, tooBig } = require('../lib/auth');
const { render, sampleConfig } = require('../lib/template');
const { buildConfig, themes } = require('../lib/themes');
const profile = require('../lib/profile');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return fail(res, 405, 'Nur POST');
  if (tooBig(req, res)) return;
  const body = req.body || {};
  const base = { fontMode: 'url', fontBase: origin(req) + '/fonts/' };
  let html, isTeaserGallery = false;
  try {
    if (typeof body.theme === 'string' && !body.config) {
      // Themen-Teaser für die Galerie: immer knapp + Wasserzeichen
      if (!themes.some(t => t.id === body.theme)) return fail(res, 404, 'Unbekanntes Thema.');
      const pr = profile.clean(body.profile);
      html = render(pr ? buildConfig(body.theme, {}, { profile: pr }) : buildConfig(body.theme, {}), Object.assign({ watermark: true, teaser: true }, base));
      isTeaserGallery = !pr; // nur reine Galerie-Teaser cachen
    } else if (body.config && typeof body.config === 'object') {
      const paid = !!check(body.token);
      html = render(body.config, Object.assign({ watermark: !paid, teaser: !paid }, base));
    } else {
      html = render(sampleConfig, Object.assign({ watermark: true, teaser: true }, base));
    }
  } catch (e) {
    console.error(e);
    return fail(res, 400, 'Vorschau konnte nicht erstellt werden.');
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', isTeaserGallery ? 'public, max-age=600' : 'no-store');
  res.status(200).send(html);
};
