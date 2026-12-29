#!/usr/bin/env python3
"""games/test/: pages for the owner to try on his own devices (28 Dec: "I can test show me"). Not on the shelf, not indexed, own saves (keys start with "test:").
The live games are not touched. Run again to renew; list what is in ITEMS."""
import os, pathlib, re, shutil, subprocess
R = pathlib.Path('/home/user/spotify_to_ytmusic/games-src/scripts/make-test-pages.py').resolve().parents[2]; S = R / 'games-src'; T = R / 'games/test'; LIC = R / '.claude/skills/film-look/code/LICENSE-cab-9-chase'
HEAD = '<meta name="robots" content="noindex"><script>{const p="test:",s=Storage.prototype,g=s.getItem,t=s.setItem,r=s.removeItem;s.getItem=function(k){return g.call(this,p+k)};s.setItem=function(k,v){return t.call(this,p+k,v)};s.removeItem=function(k){return r.call(this,p+k)}}</script>'
HEAD += '<script>' + (S / 'scripts/test-report.js').read_text('utf8') + '</script>'   # fault box: tells the reason on the owner's own device
BACK = '<a href="{}" style="position:fixed;z-index:99999;right:8px;top:calc(56px + env(safe-area-inset-top));background:#000b;color:#fff;font:600 15px/1 system-ui;padding:13px 14px;border-radius:9px;text-decoration:none">Tests</a>'
def head(h):
    m = re.search(r'<head(\s[^>]*)?>', h) or re.search(r'<meta charset="?utf-8"?>', h, re.I); assert m
    return h[:m.end()] + HEAD + h[m.end():]
def plain(name, src, extra, sub, back=True):   # a trial page with files of its own; extra: files from outside its folder, sub: path -> path in the page
    d = T / name; shutil.rmtree(d, ignore_errors=True); d.mkdir(parents=True); page = (src / 'index.html').read_text('utf8')
    for f in src.glob('*'):
        if f.suffix in ('.js', '.json', '.webp', '.bin') and not re.search(r'check|test|shoot|record|render|page-', f.name): shutil.copy(f, d)
    for f in extra: shutil.copytree(f, d / f.name) if f.is_dir() else shutil.copy(f, d)
    for a, b in sub.items(): assert a in page, a; page = page.replace(a, b)
    if LIC.exists(): shutil.copy(LIC, d / 'LICENSE-cab-9-chase.txt')
    (d / 'index.html').write_text(head(page) + BACK.format('../'), 'utf8')
d = T / 'nightrun-new'; d.mkdir(parents=True, exist_ok=True); subprocess.run(['python3', S / 'nightrun/parts/build.py'], env={**os.environ, 'NR_OUT': str(d / 'index.html')}, check=True)
h = (d / 'index.html').read_text('utf8'); m = re.search(r'<head(\s[^>]*)?>', h); assert m
(d / 'index.html').write_text(head(h[:m.end()] + '<base href="../../mainhattan-nightrun/">' + h[m.end():]), 'utf8')
import subprocess as _s; _s.run(['python3','games-src/orch/pages/fresh.py','nightrun-new'],check=True)
