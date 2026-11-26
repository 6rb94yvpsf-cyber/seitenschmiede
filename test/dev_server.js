// Lokaler Testserver: ahmt Vercel-Funktionen nach + Stripe-Mock. Nur für Tests.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), url = require('url');
const ROOT = path.join(__dirname, '..');
process.env.STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || 'sk_test_mock';
const PORT = +process.env.PORT || 4000;
process.env.STRIPE_API_BASE = 'http://127.0.0.1:' + PORT + '/__stripe/';
const sessions = {};
function wrap(res) {
  res.status = c => { res.statusCode = c; return res; };
  res.json = o => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)); };
  res.send = s => res.end(s);
  return res;
}
const types = { '.html': 'text/html; charset=utf-8', '.woff2': 'font/woff2', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
http.createServer((req, res) => {
  wrap(res);
  const u = url.parse(req.url, true);
  let chunks = [];
  req.on('data', c => chunks.push(c));
  req.on('end', async () => {
    const raw = Buffer.concat(chunks).toString();
    // Stripe-Mock
    if (u.pathname === '/__stripe/checkout/sessions' && req.method === 'POST') {
      const p = new URLSearchParams(raw); const id = 'cs_test_' + Math.random().toString(36).slice(2, 14) + 'abcdef';
      sessions[id] = { id, created: Math.floor(Date.now() / 1000), payment_status: 'paid', amount: p.get('line_items[0][price_data][unit_amount]'), metadata: { produkt: p.get('metadata[produkt]') } };
      return res.json({ id, url: p.get('success_url').replace('{CHECKOUT_SESSION_ID}', id) });
    }
    if (u.pathname.startsWith('/__stripe/checkout/sessions/')) {
      const id = decodeURIComponent(u.pathname.split('/').pop());
      if (id === 'cs_test_unpaid1234567') return res.json({ id, created: Math.floor(Date.now() / 1000), payment_status: 'unpaid', metadata: { produkt: 'seitenschmiede' } });
      if (!sessions[id]) return res.status(404).json({ error: { message: 'No such checkout.session' } });
      return res.json(sessions[id]);
    }
    if (u.pathname.startsWith('/api/')) {
      const name = u.pathname.slice(5).replace(/[^a-z]/g, '');
      const f = path.join(ROOT, 'api', name + '.js');
      if (!fs.existsSync(f)) return res.status(404).json({ error: 'not found' });
      req.query = u.query;
      try { req.body = raw && /json/.test(req.headers['content-type'] || '') ? JSON.parse(raw) : {}; } catch (e) { return res.status(400).json({ error: 'bad json' }); }
      req.headers['x-forwarded-proto'] = 'http';
      try { await require(f)(req, res); } catch (e) { console.error(e); res.status(500).json({ error: String(e) }); }
      return;
    }
    let p = u.pathname === '/' ? '/index.html' : u.pathname;
    let fp = path.join(ROOT, 'public', p);
    if (p.startsWith('/fonts/')) { const fn = path.basename(p); const pkg = fn.startsWith('fraunces') ? 'fraunces' : fn.startsWith('barlow-condensed') ? 'barlow-condensed' : 'inter'; fp = path.join(ROOT, 'node_modules/@fontsource', pkg, 'files', fn); }
    if (!fp.startsWith(ROOT) || !fs.existsSync(fp)) { res.statusCode = 404; return res.end('404'); }
    res.setHeader('Content-Type', types[path.extname(fp)] || 'application/octet-stream');
    if (p.startsWith('/fonts/')) res.setHeader('Access-Control-Allow-Origin', '*'); // wie vercel.json (sandboxed Vorschau hat Origin null)
    fs.createReadStream(fp).pipe(res);
  });
}).listen(PORT, () => console.log('dev on ' + PORT));
