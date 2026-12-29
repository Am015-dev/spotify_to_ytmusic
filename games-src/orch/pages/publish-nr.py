#!/usr/bin/env python3
"""Coordinator only. Puts the new Nightrun live (owner, 29 Dec 01:40: "I want live"): games/mainhattan-nightrun/index.html with the live street (?sky=live since 29 Dec 05:33, ?sky=avenue = the one before), the street and the real surfaces switched on, scans of people and surfaces on (owner, 29 Dec 02:05), ?scan=0 = without.
Settings > Look > Classic still gives the drawn game; ?live=0 = the drawn game once. Way back: the copy in games-src/nightrun/last-live/. usage: publish-nr.py [out.html]   (without out: writes the live page, sw.js, offline.json)"""
import os, pathlib, re, shutil, subprocess, sys
R = pathlib.Path(__file__).resolve().parents[3]; L = R / 'games/mainhattan-nightrun'; out = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else L / 'index.html'
KEEP = R / 'games-src/nightrun/last-live'
if out == L / 'index.html' and subprocess.run([sys.executable, R / 'games-src/scripts/style-gate.py', '--publish', 'mainhattan-nightrun']).returncode: sys.exit(1)   # his faults first
if out == L / 'index.html' and not (KEEP / 'index.html').exists():
    KEEP.mkdir(exist_ok=True)
    for f in ('index.html', 'sw.js', 'offline.json'): shutil.copy(L / f, KEEP / f)
env = dict(os.environ)
if out != L / 'index.html': env['NR_OUT'] = str(out)
subprocess.run([sys.executable, R / 'games-src/nightrun/parts/build.py'], env=env, check=True, stdout=subprocess.DEVNULL)
h = out.read_text('utf8'); m = re.search(r'<head(\s[^>]*)?>', h)
js = '<script id="newlook">{const U=new URL(location.href),q=U.searchParams;if(q.get("live")!=="0"){for(const [k,v] of [["street","new"],["sky","live"],["shot","1"],["shots","2"]])if(!q.has(k))q.set(k,v);history.replaceState(null,"",U)}}</script>'
out.write_text(h[:m.end()] + js + h[m.end():], 'utf8')
print(out, len(h))
