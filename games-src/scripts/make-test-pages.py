#!/usr/bin/env python3
"""games/test/: pages for the owner to try on his own devices (28 Dec: "I can test show me"). Not on the shelf, not indexed, own saves (keys start with "test:").
The live games are not touched. Run again to renew; list what is in ITEMS."""
import os, pathlib, re, shutil, subprocess
R = pathlib.Path(__file__).resolve().parents[2]; S = R / 'games-src'; T = R / 'games/test'; LIC = R / '.claude/skills/film-look/code/LICENSE-cab-9-chase'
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
plain('overdrive-street', S / 'overdrive-film', [S / 'rumpus-cup/look/vendor/three.min.js'], {'../rumpus-cup/look/vendor/': ''})
plain('redline-night', S / 'redline-rally/film-code', [S / 'redline-rally/src/data.js', S / 'redline-rally/src/track.js'], {'../src/': ''})
plain('crumb-train', S / 'crumb-robbery/film', [S / 'crumb-robbery/film/art', S / 'crumb-robbery/look/bree-serif.woff2'], {'../look/': ''})
d = T / 'nightrun-new'; d.mkdir(parents=True, exist_ok=True); subprocess.run(['python3', S / 'nightrun/parts/build.py'], env={**os.environ, 'NR_OUT': str(d / 'index.html')}, check=True)
h = (d / 'index.html').read_text('utf8'); m = re.search(r'<head(\s[^>]*)?>', h); assert m
(d / 'index.html').write_text(head(h[:m.end()] + '<base href="../../mainhattan-nightrun/">' + h[m.end():]), 'utf8')
# overdrive: test copy with next/*.js (the live folder is only read; pictures, models and music come from there)
subprocess.run(['python3', S / 'overdrive-film/next/build.py'], check=True, stdout=subprocess.DEVNULL); d = T / 'overdrive-new'; d.mkdir(parents=True, exist_ok=True)
h = head((S / '.staging/overdrive-next/index.html').read_text('utf8')); (d / 'index.html').write_text(h.replace(HEAD, HEAD + '<base href="../../mainhattan-overdrive/">', 1), 'utf8')
# the build of today with its pictures; the live folder is put back afterwards
for g, n in (('hoardbreakers', 'hoardbreakers-new'), ('nebula-aces', 'nebula-new')):
    live = R / 'games' / g; subprocess.run(['python3', S / 'scripts/build-all.py', g, '--no-check'], check=True, stdout=subprocess.DEVNULL)
    d = T / n; shutil.rmtree(d, ignore_errors=True); shutil.copytree(live, d); shutil.copy(S / '.staging' / g / 'index.html', d); (d / 'index.html').write_text(head((d / 'index.html').read_text('utf8')), 'utf8')
    if LIC.exists(): shutil.copy(LIC, d / 'LICENSE-cab-9-chase.txt')
    subprocess.run(['git', 'checkout', '-q', '--', str(live)], cwd=R, check=True); subprocess.run(['git', 'clean', '-fdq', '--', str(live)], cwd=R, check=True)
ITEMS = [('nightrun-new/?fps=1', 'Mainhattan Nightrun, new look', 'Play it, Flight and On foot: new cities, streets, ships, enemies and ten bosses.'),
         ('nightrun-new/?fps=1&amp;film=3', 'Nightrun again, new look forced', 'Only if the first link falls back to the classic look: lightest version, stays on.'),
         ('hoardbreakers-new/?look=film', 'Hoardbreakers, candle light and a calm screen', 'Play it: fewer things on the screen, five cards side by side, brighter monsters.'),
         ('nebula-new/?look=film', 'Nebula Aces, in space', 'Play it: first version. New space, new ships, new flight and shots.'),
         ('overdrive-new/', 'Mainhattan Overdrive, new look', 'Play it: drive the city, race to the podium, open the garage. On a phone the cars are plain.'),
         ('overdrive-new/?film=0', 'Overdrive, old look, to compare the start', 'Only for the start time: same black box, old look.'),
         ('overdrive-new/?cars=1&amp;carcheck=1', 'Overdrive, car test', 'On your phone: tell me what the black box says and if you see your car.'),
         ('overdrive-street/?fps=1', 'Overdrive, the crash', 'Tap Drift for the crash, Evening for the lamps.'),
         ('redline-night/?fps=1', 'Redline Rally, night in the rain', 'Tap Overtake. One move, no cards yet.'),
         ('crumb-train/', 'Crumb Robbery, model railway', 'Watch the 26 second scene. Not playable yet.')]
rows = ''.join(f'<li><a href="{u}"><b>{t}</b><span>{x}</span></a></li>' for u, t, x in ITEMS)
(T / 'index.html').write_text(f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Tests</title><style>
body{{margin:0;background:#14161d;color:#f2ede2;font:18px/1.4 system-ui,sans-serif}}main{{max-width:640px;margin:auto;padding:28px 18px}}h1{{font-size:28px;margin:0 0 6px}}p{{margin:0 0 18px;color:#c3bfb6}}ul{{list-style:none;padding:0;margin:0;display:grid;gap:12px}}
a{{display:block;padding:16px 18px;border-radius:12px;background:#242835;color:inherit;text-decoration:none}}a:hover{{background:#2f3547}}b{{display:block;font-size:20px}}span{{color:#c3bfb6}}</style></head><body><main><h1>New looks to try</h1>
<p>Not the live games. Progress here is kept apart. The small number on the left is pictures a second: tell me what it says.</p><ul>{rows}</ul></main></body></html>''', 'utf8')
subprocess.run(['python3', S / 'scripts/stamp-copyright.py', T / 'index.html', T / 'nightrun-new/index.html'], check=True)
