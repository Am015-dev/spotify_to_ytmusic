"""pack.py frames art: finishes the pictures and writes what the page loads. phone-/laptop- set and pieces (one size is loaded), glass, toys.webp (cards), film.json."""
import sys, os, json, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '../../../crumb-robbery/film/bake')]
import numpy as np, post; from PIL import Image, ImageFilter
from shelf import VIEW, screen, ground
src, art = sys.argv[1:3]; os.makedirs(art, exist_ok=True); T = [int(255 * (i / 255) ** .86 + .5) for i in range(256)]; T4 = T * 3 + list(range(256)); have = lambda n: os.path.exists(f'{src}/{n}')
def save(im, n, q, **k): im.save(f'{art}/{n}', quality=q, method=6, **k)
GLOW = 'viewinn thinkshed copybooth towerblock huts rustworks windowbox brickoven stove soup hamsters arrivals panicroom seconddome shredder'.split(); HAZE = .32; TP = [int(255 * (i / 255) ** .94 + .5) for i in range(256)] * 3 + list(range(256))   # pieces and cards: baked with the plain curve
def png(n):
    im = Image.open(f'{src}/{n}.png').convert('RGBA').point(TP); return im
for which, name in (('tall', 'phone'), ('wide', 'laptop')):
    if not have(f'set-{which}.exr') or 'pieces' in sys.argv: continue
    a = post.load(f'{src}/set-{which}.exr'); h, w = a.shape[:2]
    if have(f'part-{which}.exr'): q = post.load(f'{src}/part-{which}.exr'); x, y = json.load(open(f'{src}/part-{which}.json'))['at']; e = np.minimum(np.minimum(np.arange(q.shape[0]), np.arange(q.shape[0])[::-1])[:, None], np.minimum(np.arange(q.shape[1]), np.arange(q.shape[1])[::-1])[None]); m = np.clip(e / 10, 0, 1)[..., None]; z = a[y:y + q.shape[0], x:x + q.shape[1]]; z[:] = z * (1 - m) + q * m
    hz = post.load(f'{src}/haze-{which}.exr') if have(f'haze-{which}.exr') else np.zeros((8, 8, 4), np.float32); a[..., :3] = (a[..., :3] + post.glowmap(a, np.maximum(0, hz - np.percentile(hz[..., :3], 35)) * HAZE * 2)) * post.vig(w, h); a[..., 3] = 1; post.curve(a, f'{src}/set-{which}.png'); save(Image.open(f'{src}/set-{which}.png').convert('RGB'), f'{name}-set.webp', 94)
def light(n):   # light only, on black: the page adds it
    a = post.load(f'{src}/{n}.exr'); a[..., :3] += .5 * post.blur(np.clip(a[..., :3], 0, 6) * (a[..., :3].max(2, keepdims=True) > .9), 9); a[..., 3] = 1; post.curve(a, f'{src}/{n}.png'); b = np.asarray(Image.open(f'{src}/{n}.png').convert('RGB'), float); return Image.fromarray(np.clip((b - 5) * 1.02, 0, 255).astype(np.uint8)[:, ::-1])   # turned round: the bright window belongs on the lamp's side
if have('front.exr'):   # reflections live at the rim and at the top; the middle stays clear for the pieces
    im = light('front'); w, h = im.size; y, x = np.mgrid[0:h, 0:w]; u = x / w * 6.2 - 3.1; v = 3.1 - y / h * 5.3; q = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1)); r = np.hypot(u, v) / 3; m = np.maximum(q((r - .80) / .14), q((v - 1.1) / .7)); save(Image.fromarray((np.asarray(im) * m[..., None]).astype(np.uint8)), 'glass.webp', 88)
info = {}; [info.update(json.load(open(f))) for f in glob.glob(f'{src}/toys*.json') + [f'{src}/rivals.json', f'{src}/digits.json'] if os.path.exists(f)]; pics = {}; out = {}; info.pop('_foot', 0); foot = [float(q) for q in screen(0, ground(0, .1), .1)]
def shadow(n):
    w, o = [np.asarray(Image.open(f'{src}/{n}.{k}.png').convert('RGB').point(T * 3).filter(ImageFilter.GaussianBlur(.8)), float).mean(2) + 6 for k in ('with', 'without')]; s = np.clip(1 - w / o - .03, 0, .9); h, v = s.shape; x = np.arange(v)[None] + 0 * s; y = np.arange(h)[:, None] + 0 * s; s = s * np.clip(np.minimum.reduce([x, v - 1 - x, y, h - 1 - y]) / 5, 0, 1); return Image.fromarray((np.dstack([0 * s + 14, 0 * s + 8, 0 * s + 26, s * 255]) + .5).astype(np.uint8))
for n, i in info.items():
    if n == 'digit':
        for d in range(10):
            p = png(f'digit{d}')
            for q in (0, 1): c = p.crop((p.width * q // 2, 0, p.width * (q + 1) // 2, p.height)); b = c.getchannel('A').getbbox(); pics[f'd{d}{q}'] = (c.crop((b[0], 0, b[2], p.height)), 140); 
        out['digit'] = dict(b=i['b']); continue
    if n == 'rivalshadow': pics[n] = (shadow('rival'), 70); out[n] = dict(b=i['b']); continue
    pics[n] = (png(n), 140); o = out[n] = dict(b=i['b']); [o.__setitem__(k, i[k]) for k in ('foot', 'at', 'name', 'num', 'h', 'w') if k in i]
    f = np.asarray(pics[n][0], float); lamp = (f[..., 0] > 225) & (f[..., 1] > 185) & (f[..., 2] < 175) & (f[..., 2] > 40) & (f[..., 3] > 200)
    if n in GLOW and lamp.sum() > 60:   # halo of windows, bulbs, fires: light only, added by the page
        z = np.pad(lamp.astype(np.float32), 49); q = np.asarray(post._g(Image.fromarray(z), 5)) * .55 + np.asarray(post._g(Image.fromarray(z), 15)) * .75; q = np.clip(q, 0, 1); pics[n + '*'] = (Image.fromarray(np.dstack([0 * q + 255, 0 * q + 158, 0 * q + 66, q * 190]).astype(np.uint8)), 280)
    if 's' in i: pics[n + '~'] = (shadow(n), 70); o['s'] = i['s']
def sheet(name, ppu, SW):
    R = {}; x = y = rh = 0; im = Image.new('RGBA', (SW, 7000)); L = {n: p.resize((max(1, round(p.width * ppu / q * (.5 if '~' in n or 'shadow' in n else 1))), max(1, round(p.height * ppu / q * (.5 if '~' in n or 'shadow' in n else 1)))), Image.LANCZOS) for n, (p, q) in pics.items()}
    for n in sorted(L, key=lambda n: -L[n].height):
        p = L[n]
        if x + p.width > SW: x = 0; y += rh + 2; rh = 0
        im.paste(p, (x, y)); R[n] = [x, y, p.width, p.height]; x += p.width + 2; rh = max(rh, p.height)
    save(im.crop((0, 0, SW, y + rh)), f'{name}-pieces.webp', 86, alpha_quality=90); return R
J = dict(foot=foot, view={'phone': VIEW['tall']['box'], 'laptop': VIEW['wide']['box']}, p=out, r=dict(phone=sheet('phone', 92, 1100), laptop=sheet('laptop', 140, 1600)))
if have('rivalglass.exr'): save(light('rivalglass'), 'smallglass.webp', 80)
json.dump(json.loads(json.dumps(J), parse_float=lambda q: round(float(q), 4)), open(f'{art}/film.json', 'w'), separators=(',', ':'))
G = json.load(open(HERE + '/../../media/toys.json')); I = {}; [I.update(json.load(open(f))) for f in glob.glob(f'{src}/icons*.json')]
if len(I) == len(G):
    C = 256; im = Image.new('RGBA', (10 * C, (max(v[1] for v in G.values()) + 1) * C)); yy, xx = np.mgrid[0:C, 0:C]
    for n, (cx, cy) in G.items():
        i = I[n]; k = C / 2 / i['half']; fx, fy = 128 + i['foot'][0] * k, min(128 - i['foot'][1] * k, C - 22); edge = np.clip(np.minimum.reduce([xx, yy, C - 1 - xx, C - 1 - yy]) / 14, 0, 1); d = np.sqrt(((xx - fx - 10) / (i['w'] * k * .60 + 8)) ** 2 + ((yy - fy - 2) / max(12, i['d'] * k * .62)) ** 2); a = np.clip(1.08 - d, 0, 1) ** 1.3 * 105 * edge; s = Image.fromarray(np.dstack([0 * a + 40, 0 * a + 22, 0 * a + 16, a]).astype(np.uint8)); s.alpha_composite(png('icon-' + n)); im.paste(s, (cx * C, cy * C))
    save(im, 'toys.webp', 86, alpha_quality=90)
print({f: os.path.getsize(f'{art}/{f}') for f in sorted(os.listdir(art))})
