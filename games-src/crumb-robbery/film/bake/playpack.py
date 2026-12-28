"""playpack.py tall|wide N frames art: what play.py rendered -> set, front, lit places, figures in one sheet, and their numbers."""
import sys, os, json, glob; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, post
from PIL import Image, ImageFilter, ImageChops
which, N, src, art = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]; name = {'tall': 'phone', 'wide': 'laptop'}[which]; os.makedirs(art, exist_ok=True); cam = json.load(open(f'{src}/cam.json')); W, H = cam['w'], cam['ht']; has = lambda f: os.path.exists(f'{src}/{f}')
T = [int(255 * (i / 255) ** .86 + .5) for i in range(256)]; LIFT = T * 3 + list(range(256))
def eye(p): d = [p[i] - cam['o'][i] for i in range(3)]; q = lambda a: sum(d[i] * cam[a][i] for i in range(3)); z = -q('z'); k = H / 2 / cam['h'] / z; return W / 2 + q('x') * k, H / 2 - q('y') * k, k
def sheet(P, SW):
    x = y = rh = 0; im = Image.new('RGBA', (SW, 9000)); R = {}
    for n in sorted(P, key=lambda n: -P[n].height):
        p = P[n]
        if x + p.width > SW: x = 0; y += rh + 2; rh = 0
        im.paste(p, (x, y)); R[n] = [x, y, p.width, p.height]; x += p.width + 2; rh = max(rh, p.height)
    return im.crop((0, 0, SW, y + rh)), R
def small(im, path, lim, top=92):
    for q in range(top, 50, -3):
        im.save(path, quality=q, method=6)
        if os.path.getsize(path) < lim: return
def finish(f, gl): a = post.load(f'{src}/{f}.exr'); a = np.stack([np.asarray(Image.fromarray(a[..., c]).resize((W, H), Image.BICUBIC)) for c in range(4)], 2) if a.shape[1] != W else a; a[..., :3] = (np.maximum(a[..., :3], 0) + gl) * post.vig(W, H); a[..., 3] = 1; post.curve(a, f'{src}/{f}.png'); return Image.open(f'{src}/{f}.png').convert('RGB')
if has('set.exr'):
    a = post.load(f'{src}/set.exr'); gl = post.glowmap(a, post.load(f'{src}/haze.exr'))
    if gl.shape[1] != W: gl = np.stack([np.asarray(Image.fromarray(gl[..., c].astype(np.float32)).resize((W, H), Image.BICUBIC)) for c in range(3)], 2)
    small(finish('set', gl), f'{art}/{name}-set{N}.webp', 380e3 if which == 'tall' else 480e3); C = json.load(open(f'{src}/C.json')); lit = {}; L = {}
    for k in 'ir':
        if not has(f'lit{k}.exr'): print('no lit', k); continue
        im = finish('lit' + k, gl)
        for i, c in enumerate(C):
            x0, x1 = (-1.55, 1.55) if i else (-.12, 1.55); y0, y1, z0, z1, e = (.5, 2.0, .75, .75, 7) if k == 'i' else (2.0, 2.25, .85, -.8, 9); e = e * W // 1080
            q = [eye((c[0] + x, c[1] + y, c[2] + z)) for x in (x0, x1) for y, z in ((y0, z0), (y1, z1))]; b = [int(min(p[0] for p in q)) - e * 2, int(min(p[1] for p in q)) - e * 2, int(max(p[0] for p in q)) + e * 2, int(max(p[1] for p in q)) + e * 2]; b = [max(0, b[0]), max(0, b[1]), min(W, b[2]), min(H, b[3])]
            m = Image.new('L', (b[2] - b[0], b[3] - b[1])); m.paste(255, (e, e, m.width - e, m.height - e)); p = im.crop(b).convert('RGBA'); p.putalpha(m.filter(ImageFilter.GaussianBlur(e * .45))); L[f'{k}{i}'] = p; lit[f'{k}{i}'] = dict(b=b[:2])
    if L:
        im, R = sheet(L, 1600); im.save(f'{art}/{name}-lit{N}.webp', quality=84, method=6)
        for n in R: lit[n]['r'] = R[n]
    json.dump(dict(cam={k: ([round(q, 5) for q in v] if isinstance(v, list) else v) for k, v in cam.items()}, C=C, lit=lit), open(f'{art}/{name}-set{N}.json', 'w'), separators=(',', ':'))
if has('front.png'): im = Image.open(f'{src}/front.png').convert('RGBA'); (im if im.width == W else im.resize((W, H), Image.LANCZOS)).point(LIFT).save(f'{art}/{name}-front{N}.webp', quality=82, method=6)
S = {}; [S.update(json.load(open(f))) for f in sorted(glob.glob(f'{src}/figs*.json') + glob.glob(f'{src}/loot*.json'))]
if S:
    P = {}; big = json.load(open(f'{src}/without.json')); fuzz = lambda f: np.asarray(Image.open(f'{src}/{f}.png').convert('RGB').point(T * 3).filter(ImageFilter.GaussianBlur(1.4)), float).mean(2) + 6; none = {l: fuzz('without.' + l) for l in 'ir'}; J = {}
    for n, i in S.items():
        im = Image.open(f'{src}/{n}.png').convert('RGBA').point(LIFT); b = im.getchannel('A').point(lambda q: 255 if q > 6 else 0).getbbox(); x, y, k = eye(i['p']); im = im.crop(b)
        if i['l'] == 'i': g = [min(255, int(255 * 1.03 * (q / 255) ** .93 + .5)) for q in range(256)]; im = im.point(g * 3 + list(range(256)))   # faces under the roof must be readable at 60 px
        P[n] = im; J[n] = dict(o=[round(x - i['b'][0] - b[0], 1), round(y - i['b'][1] - b[1], 1)], k=round(k, 2))
        if has(n + '.with.png'):
            sh = np.clip(1 - fuzz(n + '.with') / none[i['l']] - .13, 0, .8) * 1.15; h, v = sh.shape; g = np.minimum(np.minimum(np.arange(v), v - 1 - np.arange(v))[None], np.minimum(np.arange(h), h - 1 - np.arange(h))[:, None]); sh = sh * np.clip(g / 16, 0, 1)
            yy, xx = np.mgrid[0:h, 0:v]; far = np.hypot((xx + big[i['l']][0] - x) / k, (yy + big[i['l']][1] - y) / k * 1.3); sh = sh * np.clip((1.05 - far) / .5, 0, 1)   # only near the feet: no noise from the rest of the car
            si = Image.fromarray((np.dstack([0 * sh, 0 * sh, 0 * sh, sh]) * 255 + .5).astype(np.uint8)); sb = si.getchannel('A').point(lambda q: 255 if q > 10 else 0).getbbox()
            if sb: P[n + '~'] = si.crop(sb); J[n]['so'] = [round(x - big[i['l']][0] - sb[0], 1), round(y - big[i['l']][1] - sb[1], 1)]
    im, R = sheet(P, 2048); im.save(f'{art}/{name}-fig.webp', quality=86, alpha_quality=90, method=6)
    for n in R: J[n.strip('~')]['sr' if n[-1] == '~' else 'r'] = R[n]
    json.dump(J, open(f'{art}/{name}-fig.json', 'w'), separators=(',', ':'))
print({f: os.path.getsize(f'{art}/{f}') for f in sorted(os.listdir(art)) if f.startswith(name)})
