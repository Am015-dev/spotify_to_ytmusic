#!/usr/bin/env python3
"""Local dev server for playtests with bug notes (shell/gx-devreport.js).

  python3 games-src/scripts/devserve.py [--port N] [--root DIR] [--src]

Serves games/ (or --root) on a free port (prints DEV_URL ...). --src serves the fresh local build games-src/<slug>/<slug>.html
for /<slug>/ while media still comes from games/<slug>/. Accepts POST /__report with the batch JSON the page sends and saves
games-src/.reports/<UTC timestamp>/report.md + shot-N.png (or .svg) + state-N.json, then prints REPORT <path>.
Localhost tool only: no auth, so never expose it beyond the session that serves the preview.
"""
import subprocess, argparse, base64, hashlib, json, os, socket, sys, time, urllib.parse
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

SP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # games-src
REPO = os.path.dirname(SP)
OUT = os.path.join(SP, '.reports')
MAX = 200 * 1024 * 1024


def free_port(want):
    for p in ([want] if want else []) + list(range(8810, 8900)):
        with socket.socket() as s:
            s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            try:
                s.bind(('127.0.0.1', p)); return p
            except OSError:
                pass
    raise SystemExit('no free port')


def save(batch, page_md5):
    stamp = time.strftime('%Y%m%d-%H%M%S', time.gmtime())
    d = os.path.join(OUT, stamp); k = 1
    while os.path.exists(d):
        d = os.path.join(OUT, stamp + '-' + str(k)); k += 1
    os.makedirs(d)
    items = batch.get('items') or []
    md = ['# Bug notes ' + stamp + ' UTC', '', '- page: ' + str(batch.get('page')), '- build id (md5 baked in by build.py): ' + str(batch.get('build')),
          '- md5 of the served file: ' + str(page_md5), '- notes: ' + str(len(items)), '']
    for i, it in enumerate(items, 1):
        st = it.get('state') or {}
        vp = st.get('viewport') or {}
        shot = ''
        if it.get('png'):
            shot = 'shot-%d.png' % i
            open(os.path.join(d, shot), 'wb').write(base64.b64decode(it['png'].split(',', 1)[1]))
        elif it.get('svg'):
            shot = 'shot-%d.svg' % i
            open(os.path.join(d, shot), 'w', encoding='utf-8').write(urllib.parse.unquote(it['svg'].split(',', 1)[1]))
        more = []
        for e in it.get('extra') or []:   # canvases alone, page copy alone
            if e.get('png'):
                name = 'shot-%d-%s.jpg' % (i, ''.join(ch for ch in str(e.get('name')) if ch.isalnum()))
                open(os.path.join(d, name), 'wb').write(base64.b64decode(e['png'].split(',', 1)[1]))
                more.append('![%s](%s)' % (name, name))
        json.dump(st, open(os.path.join(d, 'state-%d.json' % i), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
        summ = (st.get('game') or {}).get('summary') or {}
        md += ['## %d. %s' % (i, (it.get('note') or '').strip()), '',
               ('![shot %d](%s)' % (i, shot)) if shot else '(no shot)', ''] + more + [
               *(['- picture: ' + str(it['err'])] if it.get('err') else []),
               '- url: ' + str(st.get('url')), '- scn: ' + str(st.get('scn')),
               '- viewport: %sx%s dpr %s %s' % (vp.get('w'), vp.get('h'), vp.get('dpr'), vp.get('orient')),
               '- build: ' + str(st.get('build')), '- time: ' + str(st.get('t')),
               '- state: state-%d.json; summary: `%s`' % (i, json.dumps({k: v for k, v in summ.items() if k not in ('players', 'lastLog', 'selected')}, ensure_ascii=False)[:500]), '']
    open(os.path.join(d, 'report.md'), 'w', encoding='utf-8').write('\n'.join(md))
    return d


class H(SimpleHTTPRequestHandler):
    src = False
    builds = ''

    def log_message(self, f, *a):
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    chunks = {}
    lock = __import__('threading').Lock()

    def do_GET(self):
        u = urllib.parse.urlparse(self.path)
        qs = urllib.parse.parse_qs(u.query)
        pp = [x for x in u.path.split('/') if x]
        if pp and len(pp) <= 2 and (len(pp) == 1 or pp[1] == 'index.html') and 'dev' not in qs and 'scn' not in qs and pp[0] != 'dev' \
                and os.path.isfile(os.path.join(self.directory, pp[0], 'index.html')):   # every game page opens with the bug tool on
            # RELATIVE Location: an absolute '/slug/' loses a preview proxy's path prefix (/p/8780/) and 404s
            base = '' if u.path.endswith('/') else ('./' if len(pp) == 2 else pp[0] + '/')
            self.send_response(302); self.send_header('Location', base + '?' + (u.query + '&' if u.query else '') + 'dev=1'); self.end_headers(); return
        if u.path in ('', '/', '/index.html') and self.directory.rstrip('/').endswith('games'): return self.work_list()
        f = os.path.join(self.directory, *pp) if pp else ''
        if f and os.path.isdir(f) and u.path.endswith('/'): f = os.path.join(f, 'index.html')
        if f.endswith('.html') and os.path.isfile(f) and not (self.src or self.builds): return self.with_bug(f)
        if u.path.rstrip('/') == '/status':   # /status: REVIEWS/status.html, regenerated (fast mode, no shots) when older than 10 minutes
            f = os.path.join(SP, 'REVIEWS', 'status.html')
            if not os.path.isfile(f) or time.time() - os.path.getmtime(f) > 600:
                try: subprocess.run(['node', os.path.join(SP, 'scripts', 'status-page.js'), '--no-shots'], cwd=REPO, timeout=120, capture_output=True)
                except Exception: pass
            b = open(f, 'rb').read() if os.path.isfile(f) else b'status.html missing: run node games-src/scripts/status-page.js'
            self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b); return
        if u.path.rstrip('/').endswith('/dev') or u.path.rstrip('/') == '/dev':   # /dev: every game with the bug tool on
            slugs = sorted(d for d in os.listdir(self.directory) if os.path.isdir(os.path.join(self.directory, d)) and os.path.isfile(os.path.join(self.directory, d, 'index.html')))
            h = ('<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Dev shelf</title>'
                 '<style>body{font:18px system-ui;background:#1b1410;color:#fbefd6;margin:0;padding:16px}h1{margin:.2em 0}a{display:block;padding:14px 16px;margin:8px 0;background:#3a2a1c;color:#fff;border-radius:10px;text-decoration:none;font-weight:700}p{opacity:.8}</style>'
                 '<h1>Game shelf (dev)</h1><p>F1 or Bug, then Add + Send. Notes reach the coordinator.</p>' +
                 ''.join('<a href="%s/?dev=1">%s</a>' % (x, x.replace('-', ' ').title()) for x in slugs)).encode()
            self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(h))); self.end_headers(); self.wfile.write(h); return
        if u.path.endswith('/__report/chunk'):   # GET-chunk upload (bug tool fallback when POST is blocked)
            q = urllib.parse.parse_qs(u.query)
            if 'ping' in q:   # bug tool self-test on page load: proves this path reaches us
                b = b'{"ok":true,"ping":true}'
                self.send_response(200); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b); return
            try:
                cid, i, n, d = q['id'][0], int(q['i'][0]), int(q['n'][0]), q['d'][0]
                out = {'ok': True, 'partial': True}
                with H.lock:
                    H.chunks.setdefault(cid, {})[i] = d
                    parts = H.chunks.pop(cid) if len(H.chunks[cid]) == n else None
                if parts:
                    enc = ''.join(parts[k] for k in range(n)); enc += '=' * (-len(enc) % 4)
                    batch = json.loads(base64.urlsafe_b64decode(enc))
                    dd = save(batch, None); rel = os.path.relpath(dd, REPO)
                    print('REPORT ' + os.path.join(rel, 'report.md') + ' (%d notes, chunked)' % len(batch.get('items') or []), flush=True)
                    out = {'ok': True, 'dir': rel, 'n': len(batch.get('items') or [])}
                b = json.dumps(out).encode()
                self.send_response(200); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
            except Exception as e:
                import traceback; traceback.print_exc()
                self.send_error(400, str(e)[:100])
            return
        parts = [p for p in u.path.split('/') if p]
        f = os.path.join(SP, parts[0], parts[0] + '.html') if self.src and parts else ''
        if self.builds and parts:   # build-all --out DIR output wins: /<slug>/ -> DIR/<slug>/*.html
            import glob
            g = sorted(glob.glob(os.path.join(self.builds, parts[0], '*.html')))
            if g: f = g[0]
        if f and os.path.isfile(f) and len(parts) <= 2 and (len(parts) == 1 or parts[1] == 'index.html'):
            if not u.path.endswith('/') and len(parts) == 1:   # /slug -> /slug/ so media/ resolves
                self.send_response(301); self.send_header('Location', parts[0] + '/' + ('?' + u.query if u.query else '')); self.end_headers(); return
            b = open(f, 'rb').read()
            self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b); return
        super().do_GET()

    PRE = ("<script>/* local app only: bug button on, 3D pictures can be photographed */(()=>{const u=new URL(location.href);if(u.searchParams.get('dev')!=='1'&&!u.searchParams.has('scn')){u.searchParams.set('dev','1');history.replaceState(null,'',u)}"
           "const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,o){return/webgl/.test(k)?g.call(this,k,Object.assign({},o,{preserveDrawingBuffer:true})):g.apply(this,arguments)};"
           "for(const k of ['keydown','keyup','keypress'])addEventListener(k,e=>{if(e.key!=='Escape'&&!(e.key==='Enter'&&(e.ctrlKey||e.metaKey))&&e.target.closest&&e.target.closest('.gxdev-box'))e.stopImmediatePropagation()},true)})()</script>")   # first listener of the page: a note is typed without the game taking the space bar

    def html(self, s):
        b = s.encode('utf-8'); self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)

    def with_bug(self, f):   # every page gets the bug button, also Nightrun, Overdrive and the test pages that are built without it (owner, 28 Dec: "use the local web app so I can send you bugs directly")
        import re
        h = open(f, encoding='utf-8', errors='replace').read(); m = re.search(r'<head(\s[^>]*)?>', h) or re.search(r'<!doctype[^>]*>', h, re.I); i = m.end() if m else 0
        js = open(os.path.join(SP, 'shell', 'gx-devreport.js'), encoding='utf-8').read()
        baked = re.search(r'<script>\s*/\* GX dev bug notes.*?</script>', h, re.S)   # a built page carries an older copy: serve today's instead
        if baked:
            md5 = re.search(r"var BUILD = '([^']*)'", baked.group(0))
            h = h[:baked.start()] + '<script>' + js.replace('__GX_BUILD_MD5__', md5.group(1) if md5 else '') + '</script>' + h[baked.end():]
        tool = '' if '/__report' in h else '<script>' + js + '</script>'
        h = h[:i] + self.PRE + h[i:]; j = h.rfind('</body>'); self.html(h[:j] + tool + h[j:] if j > 0 else h + tool)

    TEST_NOW = [('test/nightrun-new/?look=new&street=new&sky=avenue&film=0&shot=1', 'Nightrun, NEW VIEW (in work)', 'FLIGHT and ON FOOT with new real surfaces, first step, not finished'),
                ('test/nightrun-new/?look=new&street=new&sky=avenue&film=0&men=drawn', 'Nightrun, YOUR drawings', 'ON FOOT: your own characters and animations in the new 3D street'),
                ('test/nightrun-new/?look=new&street=new&sky=avenue&film=0', 'Nightrun, 3D figures', 'FLIGHT: near camera, hits you can see. ON FOOT: Kai and the shield man in 3D after your drawings'),
                ('test/redline-near/?look=night', 'Redline Rally by night', 'calm screen: one line, your cards'),
                ('test/overdrive-new/', 'Overdrive', 'new race rules: slide to fill the boost, nothing steers for you; look still in work'),
                ('test/nebula-new/?look=film', 'Nebula Aces', 'one ship (Ember) rebuilt from plates'),
                ('test/dome-sweet-dome/', 'Dome Sweet Dome', 'calm table, the aim first'),
                ('test/pancake-derby/', 'Pancake Derby', 'calm table: bet or shake'),
                ('test/rumpus-lamp/', 'Rumpus Cup', 'the aim first, a real round from the first minute'),
                ('test/crumb-robbery/', 'Crumb Robbery', 'calm table: lay one card'), ('test/clockwork-night/?look=night&mission=1', 'Clockwork Cadets by night', 'mission 1')]   # only what the coordinator has photographed at exactly this link (owner, 28 Dec 20:24: "I do not know what to see")
    IN_WORK = []

    def work_list(self):   # the first page: what to test now, large; what is not ready, without links; then every live game
        rows = ''.join('<a class="now" href="%s">%s<i>%s</i></a>' % t for t in self.TEST_NOW)
        rest = ''.join('<a href="%s/">%s</a>' % (d, d.replace('-', ' ').title()) for d in sorted(os.listdir(self.directory)) if d != 'test' and os.path.isfile(os.path.join(self.directory, d, 'index.html')))
        self.html('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Local app</title><style>body{font:18px/1.4 system-ui;background:#14110f;color:#f6ecd9;margin:0 auto;padding:20px;max-width:760px}h1{margin:0 0 6px}h2{margin:28px 0 8px}a{display:block;color:#fff;background:#2c241d;border-radius:10px;padding:12px 14px;margin:8px 0;text-decoration:none}a.now{background:#b3261e;font-size:24px;font-weight:700;padding:20px}i{display:block;font:16px/1.3 system-ui}p{margin:6px 0}</style></head><body><h1>Test now</h1><p>Found something? Press F1 or Bug, write one line, press Add + Send.</p>' + rows + ('<h2>Not ready, being rebuilt</h2><p>' + ', '.join(self.IN_WORK) + '</p>' if self.IN_WORK else '') + '<h2>Games that are online</h2>' + rest + '</body></html>')

    def page_md5(self):
        ref = urllib.parse.urlparse(self.headers.get('Referer') or '').path
        parts = [p for p in ref.split('/') if p]
        if not parts:
            return None
        cands = [os.path.join(SP, parts[0], parts[0] + '.html')] if self.src else []
        cands.append(os.path.join(self.directory, *parts) if ref.endswith('.html') else os.path.join(self.directory, *parts, 'index.html'))
        for c in cands:
            if os.path.isfile(c):
                return hashlib.md5(open(c, 'rb').read()).hexdigest()
        return None

    def do_POST(self):
        if not urllib.parse.urlparse(self.path).path.endswith('/__report'):
            self.send_error(404); return
        n = int(self.headers.get('Content-Length') or 0)
        if n <= 0 or n > MAX:
            self.send_error(413); return
        try:
            batch = json.loads(self.rfile.read(n))
            d = save(batch, self.page_md5())
        except Exception as e:
            self.send_error(400, str(e)[:100]); return
        rel = os.path.relpath(d, REPO)
        print('REPORT ' + os.path.join(rel, 'report.md') + ' (%d notes)' % len(batch.get('items') or []), flush=True)
        b = json.dumps({'ok': True, 'dir': rel, 'n': len(batch.get('items') or [])}).encode()
        self.send_response(200); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)


def main():
    a = argparse.ArgumentParser()
    a.add_argument('--port', type=int, default=0)
    a.add_argument('--root', default=os.path.join(REPO, 'games'))
    a.add_argument('--src', action='store_true', help='serve games-src/<slug>/<slug>.html for /<slug>/')
    a.add_argument('--builds', default='', help='dir from build-all.py --out: its <slug>/*.html is served for /<slug>/, media from games/')
    o = a.parse_args()
    port = free_port(o.port)
    H.src = o.src
    H.builds = os.path.abspath(o.builds) if o.builds else ''
    root = os.path.abspath(o.root)
    srv = ThreadingHTTPServer(('127.0.0.1', port), lambda *x, **k: H(*x, directory=root, **k))
    print('DEV_URL http://localhost:%d/  (root %s%s; reports -> %s)' % (port, root, ', local builds' if o.src else '', os.path.relpath(OUT, REPO)), flush=True)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == '__main__':
    main()
