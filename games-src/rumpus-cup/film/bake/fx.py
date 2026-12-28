"""fx.py frames art: crown of clay water (5 pictures), foam ring, crumbs, number discs, one small sheet"""
import sys, os, json, math, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np, lampkit as L, table as T, importlib; from lampkit import Kit; from PIL import Image
tr = importlib.import_module('try'); src, art = sys.argv[1:3]; os.makedirs(src, exist_ok=True); info = {}; tb = [int(255 * (i / 255) ** .86 + .5) for i in range(256)]; pics = {}
def one(name, make, y=0.):
    L.K.reset(); L.M._m.clear(); tr.setup(40, 100); sc = bpy.context.scene; r = sc.render; T.lamps(); T.lens('figs', False); r.film_transparent = True; c = T.cam('figs'); make(); r.use_border = r.use_crop_to_border = True; W, H = c['w'], c['ht']; b = [120, 330, 684, 880]; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = b[0] / W, b[2] / W, 1 - b[3] / H, 1 - b[1] / H
    r.image_settings.color_mode = 'RGBA'; r.filepath = f'{src}/{name}.png'; (os.environ.get('ONLY') and name not in os.environ['ONLY'] and os.path.exists(r.filepath)) or bpy.ops.render.render(write_still=True); im = Image.open(r.filepath).convert('RGBA').point(tb * 3 + list(range(256))); q = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox(); f = T.proj(c, (0, y, .1)); pics[name] = im.crop(q); info[name] = [0, 0, q[2] - q[0], q[3] - q[1], round(b[0] + q[0] - f[0], 1), round(b[1] + q[1] - f[1], 1)]; print(name, flush=True)
W1 = lambda: L.clay('#3f92d6', .8, .12, .2, name='sp')
def crown(u):
    def f():
        k = Kit(); m = W1(); R = random.Random(3); n = 9; r = .30 + .40 * u; h = [.30, .62, .74, .50, .20][int(u * 4.01)]
        for i in range(n):
            a = i / n * math.tau + R.uniform(-.12, .12); hh = h * R.uniform(.65, 1.2); q = lambda t: ((r + .30 * t * (1 + u)) * math.cos(a), hh * math.sin(min(1.57, t * 1.5)) - .5 * max(0, u - .4) * t * t, .1 + (r + .30 * t * (1 + u)) * math.sin(a) * .8)
            if hh > .12: k.tube([q(0), q(.4), q(.75), q(1)], [.19, .15, .11, .09], m, 12, 5); e = q(1); s = R.uniform(.12, .17); k.ball(e[0], e[1] + .02, e[2], s, s * 1.15, s, m)
            if u > .2 and R.random() > .4: s = R.uniform(.07, .11); t = 1.45 + .5 * u; e = q(t); k.ball(e[0], e[1] + .25 * (1 - u), e[2], s, s, s, m)
        k.ring(0, .02, .1, r + .06, .16, m, (math.pi / 2, 0, 0), sy=.8, n=30, k=9); L.K.melt(k, .026, 4, lambda p: .02 * L.fbm(p * 6, 3), None, m)
    return f
for i in range(5): one('splash%d' % i, crown(i / 4))
def foam(): k = Kit(); m = L.clay('#cfeaf5', .5, .2, .3, name='foam'); R = random.Random(4); [k.ball(.52 * math.cos(a), .01, .1 + .40 * math.sin(a), R.uniform(.08, .14), .05, R.uniform(.07, .11), m) for a in np.arange(20) * math.tau / 20]; L.K.melt(k, .024, 3, None, None, m)
one('foam', foam)
for i, c in enumerate(('#e9dcc0', '#cf8a5a', '#f2c04a')): one('crumb%d' % i, lambda: (lambda k: (k.lump(0, .5, .1, .06, .05, .055, L.clay(c, 0, name='cr'), .3, 3, 2., i), k.obj('c')))(Kit()), .5)
def stick(): k = Kit(); k.can(0, .40, .02, .055, .055, .95, L.M.wood('#a8703c', 'y', .6), n=14); k.obj('stick')   # a disc sits on a match stick
def disc(col): return lambda: (lambda k, m: (stick(), k.can(0, 1, .1, .5, .5, .16, m, (math.pi / 2 - T.PITCH, 0, 0), 48, .07), L.K.melt(k, .02, 4, lambda p: .022 * L.fbm(p * 3.1, 3), None, m)))(Kit(), L.clay(col, .7, .08, name='disc', k=.7))
for n, c in (('me', '#eda912'), ('his', '#7a3aa0'), ('won', '#7fc43a')): one('disc-' + n, disc(c), 1.)
def base(col):
    def f(): k = Kit(); m = L.clay(col, .8, .08, name='base', k=.8); k.lathe(0, T.RAFT, .1, [(.60, 0), (.63, .03), (.61, .075), (.55, .095), (0, .09)], m, n=44); L.K.melt(k, .022, 3, lambda p: .02 * L.fbm(p * 3.4, 3), None, m)
    return f
one('base-me', base('#e59a08'), T.RAFT); one('base-his', base('#7a3aa0'), T.RAFT)
x = y = rh = 0; big = Image.new('RGBA', (1000, 3000))
for n in sorted(pics, key=lambda n: -pics[n].height):
    q = pics[n]
    if x + q.width > 1000: x = 0; y += rh + 2; rh = 0
    big.paste(q, (x, y)); info[n][:2] = [x, y]; x += q.width + 2; rh = max(rh, q.height)
big = big.crop((0, 0, 1000, y + rh)); big.save(f'{art}/fx.webp', quality=86, method=6); info['u'] = 176; info['disc'] = pics['disc-me'].width; json.dump(info, open(f'{art}/fx.json', 'w')); print(big.size, os.path.getsize(f'{art}/fx.webp'))
