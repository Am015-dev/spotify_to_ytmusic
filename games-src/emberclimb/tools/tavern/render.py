"""python render.py <kind> <out dir> [names ...]   kinds: tok, slab, fig, table, relic; pictures come out as PNG, pack.py turns them into webp"""
import sys, time; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from kit import *
kind, out, names = sys.argv[1], sys.argv[2], sys.argv[3:]; os.makedirs(out, exist_ok=True); FAST = os.environ.get('FAST'); K = float(os.environ.get('K', 1))
def go(name, f, w, h, cx, cz, elev, k, s=10, spp=96, light=1.0):
    t = time.time(); reset(24 if FAST else spp); f(); ground(); candlelight(s, light); shoot('%s/%s.png' % (out, name), w, h, cx, cz, elev, k * K); print('OK', name, round(time.time() - t, 1), flush=True)
if kind == 'tok':
    from tokens import *
    for n in names or TOK: f, w, h, cx, cz = TOK[n]; go(n, f, w, h, cx, cz, 48, 60, 4)
if kind == 'flat':
    from tokens import *
    for n in names or FLAT: f, w, h, k = FLAT[n]; go(n, f, w, h, .1, 0, 89, k, 14, light=1.45)
if kind == 'fig':
    import figures, foes
    for n in names or figures.FIG: w, h, cz = figures.SIZE.get(n, (11, 13, 5.3)); go(n, figures.FIG[n], w, h, .6, cz, 26, 42, 10, 48)
if kind == 'scene':
    import scene
    for n in names or scene.SCENE: t = time.time(); reset(40 if FAST else 64); scene.SCENE[n](out + '/' + n + '.png', K); print('OK', n, round(time.time() - t, 1), flush=True)
if kind == 'relic':
    import relics
    for n in names or relics.ALL: pot = n.startswith('pot-'); go(n, relics.ALL[n], 3.7 if pot else 4.9, 5.0 if pot else 4.9, .25, 1.75 if pot else 1.12, 42, 46, 4, 64)
