'use strict';
const { listForApi } = require('../lib/themes');

let cache = null;
module.exports = (req, res) => {
  if (!cache) cache = JSON.stringify(listForApi());
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400');
  res.status(200).send(cache);
};
