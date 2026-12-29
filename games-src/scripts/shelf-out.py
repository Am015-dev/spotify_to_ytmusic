#!/usr/bin/env python3
"""shelf-out.py <slug>: build of a table game whose own build.py writes a whole folder (its default is games/test/<slug>).
Page -> games-src/<slug>/<slug>.html (build-all.py stages it); every other file -> games/<slug>/. The test page is not touched."""
import os, pathlib, shutil, subprocess, sys, tempfile
S = pathlib.Path(__file__).resolve().parents[1]; slug = sys.argv[1]; D = S / slug; LIVE = S.parent / 'games' / slug
with tempfile.TemporaryDirectory() as t:
    T = pathlib.Path(t) / slug; T.mkdir()
    subprocess.run([sys.executable, 'build.py', str(T)], cwd=D, check=True, env={**os.environ, 'PD_LOOK': 'live'})   # PD_LOOK: Pancake Derby's newest look, as its real/publish.sh
    h = (T / 'index.html').read_text('utf8').replace('<meta name="robots" content="noindex">', '')
    if 'GXS.defs' not in h and 'S.defs' not in h:   # the test scenes (?scn=), before the game's own scripts
        i = h.index('<script', h.index('<body')); esc = lambda f: f.read_text('utf8').replace('</script', '<\\/script')
        h = h[:i] + '<script>\n' + esc(S / 'shell/gx-scenario.js') + '\n' + esc(D / 'src/scn.js') + '\n</script>\n' + h[i:]
    (D / (slug + '.html')).write_text(h, 'utf8'); (T / 'index.html').unlink()
    for f in list(T.rglob('pass-*.webp')) + list(T.rglob('passr-*.webp')): f.unlink()   # only for ?pass=N, a workshop view
    new = {f.relative_to(T) for f in T.rglob('*') if f.is_file()}
    for f in LIVE.rglob('*') if LIVE.exists() else []:   # a picture the game no longer has does not stay online
        r = f.relative_to(LIVE)
        if f.is_file() and str(r) not in ('index.html', 'offline.json') and r not in new: f.unlink()
    shutil.copytree(T, LIVE, dirs_exist_ok=True)
