#!/usr/bin/env python3
"""Coordinator only (owner's yes, 28 Dec): builds next/*.js onto the original and puts it live in games/mainhattan-overdrive/index.html.
Way back: copy ../vendor/original/index.html and offline.json over the live ones. usage: python3 games-src/overdrive-film/next/publish.py [--write]"""
import pathlib, subprocess, sys
H = pathlib.Path(__file__).resolve().parent; R = H.parents[2]; ST = R / 'games-src/.staging/overdrive-next/index.html'
subprocess.run([sys.executable, H / 'build.py'], check=True)
h = ST.read_text('utf8'); a = ".get('step') ?? 6)"; assert h.count(a) == 1
h = h.replace(a, ".get('step') ?? 1)")   # surfaces 2 to 6 cost a third more on the phone size: off until they are cheaper (?step=6 shows them)
ST.write_text(h, 'utf8')
if '--write' in sys.argv:
    (R / 'games/mainhattan-overdrive/index.html').write_text(h, 'utf8'); subprocess.run([sys.executable, R / 'games-src/scripts/offline-manifest.py'], check=True)
