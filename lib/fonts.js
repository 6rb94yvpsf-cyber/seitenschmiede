'use strict';
const FAMILIES = ['tech', 'trust', 'craft', 'organic', 'calm', 'energy', 'editorial', 'friendly'];

function resolveFamily(config) {
  if (config && FAMILIES.includes(config.family)) return config.family;
  try {
    const { themes, categories } = require('./themes');
    const t = themes.find(x => x.id === (config && config.theme));
    if (t) {
      if (FAMILIES.includes(t.family)) return t.family;
      const c = categories.find(x => x.id === t.category);
      if (c && FAMILIES.includes(c.family)) return c.family;
    }
  } catch (e) { /* Katalog nicht verfügbar */ }
  return 'tech';
}

// Für fontMode "url": Dateinamen der Überschrift-Schrift je Familie
const HEADING_URL = {
  trust: { name: 'Fraunces', weight: 600, file: 'fraunces-latin-600-normal.woff2' },
  organic: { name: 'Fraunces', weight: 600, file: 'fraunces-latin-600-normal.woff2' },
  editorial: { name: 'Fraunces', weight: 500, file: 'fraunces-latin-500-normal.woff2' },
  craft: { name: 'Barlow Condensed', weight: 700, file: 'barlow-condensed-latin-700-normal.woff2' },
  energy: { name: 'Barlow Condensed', weight: 700, file: 'barlow-condensed-latin-700-normal.woff2' }
};

module.exports = { FAMILIES, resolveFamily, HEADING_URL };
