#!/usr/bin/env python3
"""python3 games-src/hoardbreakers/proof/live/page.py   renews games/test/hoardbreakers-new only; the live game is not touched. The short link shows the cave look without ?look=film."""
import os, pathlib, shutil, subprocess
R = pathlib.Path(__file__).resolve().parents[4]; H = R / 'games-src/hoardbreakers'; P = R / 'games-src/scripts/make-test-pages.py'; D = R / 'games/test/hoardbreakers-new'
g = {'__file__': str(P)}; exec(P.read_text('utf8').split("plain('overdrive-street'")[0], g)   # its head(): own saves, fault box, not indexed
subprocess.run(['python3', 'build.py'], cwd=H, env={**os.environ, 'HB_MODELS': str(D / 'models')}, check=True)
shutil.copytree(H / 'scan', D / 'models/scan', dirs_exist_ok=True)   # figures from Blender, rock from a scan
LOOK = '<script id="wornlook">{const U=new URL(location.href);if(!U.searchParams.has("look")){U.searchParams.set("look","film");history.replaceState(null,"",U)}}</script>'
h = g['head']((H / 'hoardbreakers.html').read_text('utf8')).replace(g['HEAD'], g['HEAD'] + LOOK, 1); assert LOOK in h
(D / 'index.html').write_text(h, 'utf8')
subprocess.run(['python3', R / 'games-src/orch/pages/fresh.py', 'hoardbreakers-new'], check=True); subprocess.run(['python3', R / 'games-src/scripts/stamp-copyright.py', D / 'index.html'], check=True)
