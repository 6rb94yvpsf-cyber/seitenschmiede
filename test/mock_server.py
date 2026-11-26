import http.server, json, os, sys, html
ROOT = os.path.join(os.path.dirname(__file__), '..', 'public')
FONTS = '/tmp/ft/package/files'
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8765

class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(self, *a): pass
    def _send(self, code, body, ctype='application/json', extra=None):
        b = body.encode() if isinstance(body, str) else body
        self.send_response(code); self.send_header('Content-Type', ctype); self.send_header('Content-Length', str(len(b)))
        for k, v in (extra or {}).items(): self.send_header(k, v)
        self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        if self.path.startswith('/fonts/'):
            p = os.path.join(FONTS, os.path.basename(self.path.split('?')[0]))
            if os.path.exists(p): return self._send(200, open(p, 'rb').read(), 'font/woff2')
            return self._send(404, '{}')
        if self.path.startswith('/api/verify'):
            if 'session_id=cs_' in self.path: return self._send(200, json.dumps({'token': 'tok_ok', 'expires': 4102444800}))
            return self._send(401, json.dumps({'error': 'Ungültige Sitzung'}))
        if self.path.split('?')[0] in ('/', ''): self.path = '/index.html'
        return super().do_GET()
    def do_POST(self):
        n = int(self.headers.get('Content-Length', 0)); body = json.loads(self.rfile.read(n) or b'{}')
        if self.path == '/api/checkout':
            if not body.get('consent'): return self._send(400, json.dumps({'error': 'Zustimmung fehlt'}))
            return self._send(200, json.dumps({'url': '/?session_id=cs_test_1'}))
        if self.path == '/api/preview':
            c = body.get('config')
            wm = body.get('token') != 'tok_ok'
            if c == 'sample': name, head, logo = 'Beispiel GmbH', 'Beispielseite', ''
            else: name, head, logo = c['brand']['name'], c['hero']['headline'], c['brand']['logo']
            doc = f"<!DOCTYPE html><html><body style='margin:0;font-family:system-ui;background:{html.escape((c if isinstance(c,dict) else {}).get('colors',{}).get('dark','#0B0B0C'))};color:#fff'><div style='padding:40px'>" \
                  f"{'<img id=lg src=\"'+html.escape(logo)+'\" style=height:40px>' if logo else ''}<h1 id='h'>{html.escape(head or '')}</h1><p id='n'>{html.escape(name or '')}</p>" \
                  f"{'<p id=wm>VORSCHAU</p>' if wm else ''}<div style='height:2000px'></div></div></body></html>"
            return self._send(200, doc, 'text/html; charset=utf-8')
        if self.path == '/api/export':
            if body.get('token') != 'tok_ok': return self._send(402, json.dumps({'error': 'Nicht bezahlt'}))
            doc = '<!DOCTYPE html><title>' + html.escape(body['config']['brand']['name']) + '</title>'
            return self._send(200, doc, 'text/html; charset=utf-8', {'Content-Disposition': 'attachment; filename="index.html"'})
        return self._send(404, '{}')

http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever()
