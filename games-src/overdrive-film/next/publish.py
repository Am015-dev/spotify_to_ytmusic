#!/usr/bin/env python3
"""Coordinator only (owner's yes, 28 Dec): builds next/*.js onto the original and puts it live in games/mainhattan-overdrive/index.html.
Way back: copy ../last-live/index.html and offline.json over the live ones. usage: python3 games-src/overdrive-film/next/publish.py [--write]"""
import pathlib, subprocess, sys
H = pathlib.Path(__file__).resolve().parent; R = H.parents[2]; ST = R / 'games-src/.staging/overdrive-next/index.html'
subprocess.run([sys.executable, H / 'build.py'], check=True)
h = ST.read_text('utf8')   # owner, 29 Dec 01:40: live = the look of the test page, nothing switched off
if '--write' in sys.argv:
    if subprocess.run([sys.executable, R / 'games-src/scripts/style-gate.py', '--publish', 'mainhattan-overdrive']).returncode: sys.exit(1)   # his faults first
    (R / 'games/mainhattan-overdrive/index.html').write_text(h, 'utf8'); subprocess.run([sys.executable, R / 'games-src/scripts/offline-manifest.py'], check=True)
