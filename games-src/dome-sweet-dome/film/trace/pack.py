"""pack.py frames art : finishes the pictures of trace.cpp and writes what the page loads: phone-/laptop-set, pieces (both sizes), glass, smallglass, toys (cards), film.json"""
import sys, os, json, glob; import numpy as np; from PIL import Image; from film import load, curve, glow, clean, blur, even
src, art = sys.argv[1:3]; only = sys.argv[3:]; os.makedirs(art, exist_ok=True); PPU = 150; HERE = os.path.dirname(os.path.abspath(__file__)); have = lambda n: os.path.exists(f'{src}/{n}.f4'); u8 = lambda a: Image.fromarray(np.clip(a * 255 + .5, 0, 255).astype(np.uint8))
save = lambda im, n, q, **k: im.save(f'{art}/{n}.webp', quality=q, method=6, **k)
def paint(a, e=1.):   # a piece on nothing: colour without the black of the empty
    c, al = a[..., :3], a[..., 3:]; c = clean(c); return u8(np.dstack([curve(c, e), al]))
def light(a, e=1., cap=1.):   # light and coverage in one picture: laid on with plain alpha
    c = curve(np.maximum(a[..., :3], 0), e); m = c.max(2) * cap; al = 1 - (1 - a[..., 3]) * (1 - m); return u8(np.dstack([np.clip(c / np.maximum(al, 1e-3)[..., None], 0, 1), al]))
fade = lambda h, w, n=8: np.clip(np.minimum.reduce([*np.broadcast_arrays(np.arange(h)[:, None], np.arange(h)[::-1][:, None], np.arange(w)[None], np.arange(w)[::-1][None])]) / n, 0, 1)
for n in ('phone', 'laptop'):
    if have('set-' + n):
        a = load(f'{src}/set-{n}.f4')[..., :3]; h, w = a.shape[:2]; a = clean(a, 2); soft = even(a); v = dict(phone=(-6.9, 6.2), laptop=(-7.6, 5.6))[n]; pp = 132 if n == 'phone' else 150; pp *= w / (1399 if n == 'phone' else 2730); uu = (np.arange(w) / pp + v[0])[None]; vv = (v[1] - np.arange(h) / pp)[:, None]; far = ((np.hypot(uu, vv) > 3.2) & ((vv > -1.2) | (np.abs(uu) > 3.7)) & (vv > -3.2)).astype(np.float32); far = blur(far, 6)[..., None]; ball = blur(((np.hypot(uu, vv) < 2.8) & (vv > -1.5) & (vv < 1.5)).astype(np.float32), 3)[..., None]; a = a * ball * .6 + soft * (1 - ball * .6); a = a * (1 - far) + blur(a, 3.0) * far; a = glow(a); rng = np.random.default_rng(3); c = curve(a) + rng.normal(0, .004, (h, w, 1)) ; save(u8(c), n + '-set', 74)
if have('glass'):
    a = blur(load(src + '/glass.f4'), .7); h, w = a.shape[:2]; k = w / 6.2; y, x = np.mgrid[0:h, 0:w]; oval = np.hypot((x / k - 3.1) / 1.46, (3.1 - y / k - 2.36) / .30); m = blur((oval < .86).astype(np.float32), 2.5)[..., None]; save(light(a * (1 - m) + blur(a, 7) * m), 'glass', 80, alpha_quality=90)   # the water's top: smooth, it has no grain
if have('smallglass'): save(light(load(src + '/smallglass.f4')), 'smallglass', 86, alpha_quality=90)
for k in (0, 1, 2, 3):   # wooden buttons and the board of the result: the groove round them fades into the table
    if have(f'board{k}'):
        a = curve(glow(clean(load(f'{src}/board{k}.f4')[..., :3])), (1.5, 1.2, 1.25, 1.5)[k]); h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w]; r = 26; m = 14; qx = np.abs(x - w / 2 + .5) - w / 2 + m + r; qy = np.abs(y - h / 2 + .5) - h / 2 + m + r; d = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r; al = np.clip(1 - (d - 2) / 11, 0, 1) ** 1.5
        save(u8(np.dstack([a, al])).resize((450, 270) if k != 2 else (1120, 760), Image.LANCZOS), f'board{k}', 80 if k != 2 else 72)
info = {}; [info.update(json.load(open(f))) for f in glob.glob(src + '/info-*.json')]; pics = {}; out = {}; icons = {k[5:]: v for k, v in info.items() if k.startswith('icon-')}
SOME = os.environ.get('SOME', '').split()   # only these pieces, for a trial
for n, i in info.items():
    if n.startswith('icon-') or (SOME and n not in SOME): continue
    out[n] = i
    if n == 'digit':
        for d in range(10):
            p = paint(load(f'{src}/digit{d}.f4'), 1.5)
            for q in (0, 1): pics[f'd{d}{q}'] = p.crop((p.width * q // 2, 0, p.width * (q + 1) // 2, p.height))
        continue
    pics[n] = paint(load(f'{src}/{n}.f4'))
    if have(n + '~'): s = blur(load(f'{src}/{n}~.f4')[..., 3:], 1.)[..., 0]; s = np.clip((s - .03) * 1.35, 0, .90) * fade(*s.shape); pics[n + '~'] = u8(np.dstack([0 * s + .035, 0 * s + .03, 0 * s + .10, s]))
    if have(n + '+'): a = blur(load(f'{src}/{n}+.f4'), 6); a[..., 3] = 0; q = np.minimum(*[np.sin(np.linspace(0, np.pi, k)).reshape(v) ** 1.3 for k, v in ((a.shape[0], (-1, 1)), (a.shape[1], (1, -1)))]); a[..., :3] *= q[..., None]; pics[n + '+'] = light(a, 5.5)
    a = load(f'{src}/{n}.f4'); m = (a[..., :3].max(2) > 1.2) & (a[..., 0] > a[..., 2] * 6) & (a[..., 3] > .6)
    if '"' + n + '"' not in '"robot" "robot-mad" "crate"' and not n[1:2].isdigit() and n[:5] != 'rival' and m.sum() > 50: z = np.pad(np.where(m[..., None], np.minimum(a[..., :3], 3), 0), ((52, 52), (52, 52), (0, 0))); g = blur(z, 5) * .10 + blur(z, 16) * .26; pics[n + '*'] = light(np.dstack([g, 0 * g[..., 0]])).resize((z.shape[1] // 2, z.shape[0] // 2), Image.BOX)   # halo of its lamps
old = json.load(open(art + '/film.json')) if os.path.exists(art + '/film.json') else None
if pics and old and os.environ.get('KEEP'):   # only some were made anew: the others come out of the sheet that is there
    sheet = Image.open(art + '/pieces.webp').convert('RGBA'); [pics.setdefault(n, sheet.crop((x, y, x + w, y + h))) for n, (x, y, w, h) in old['r'].items() if n.split('~')[0] not in out]; [out.setdefault(n, v) for n, v in old['p'].items()]
if pics:
    R = {}; x = y = rh = 0; SW = 2048; im = Image.new('RGBA', (SW, 6000))
    for n in sorted(pics, key=lambda n: -pics[n].height):
        p = pics[n]
        if x + p.width > SW: x = 0; y += rh + 2; rh = 0
        im.paste(p, (x, y)); R[n] = [x, y, p.width, p.height]; x += p.width + 2; rh = max(rh, p.height)
    save(im.crop((0, 0, SW, y + rh)), 'pieces', 84, alpha_quality=88); old = json.load(open(HERE + '/../art/film.json')); json.dump(dict(foot=old['foot'], view=old['view'], p=out, r=R), open(art + '/film.json', 'w'), separators=(',', ':')); print('pieces', SW, y + rh, len(pics))
G = json.load(open(HERE + '/../../media/toys.json'))
if icons and (len(icons) == len(G) or os.environ.get('KEEP')) and not SOME:
    C = 256; im = Image.new('RGBA', (10 * C, (max(v[1] for v in G.values()) + 1) * C)); yy, xx = np.mgrid[0:C, 0:C]
    if len(icons) < len(G): im.paste(Image.open(art + '/toys.webp').convert('RGBA'), (0, 0))
    for n, (cx, cy) in G.items():
        if n not in icons: continue
        i = icons[n]; k = C / 2 / i['half']; fx, fy = 128 + i['foot'][0] * k, min(128 - i['foot'][1] * k, C - 22); d = np.sqrt(((xx - fx - 12) / (i['w'] * k * .60 + 8)) ** 2 + ((yy - fy - 2) / max(12, i['d'] * k * .62)) ** 2); a = np.clip(1.08 - d, 0, 1) ** 1.3 * .42 * fade(C, C, 14); s = u8(np.dstack([0 * a + .16, 0 * a + .09, 0 * a + .06, a])); s.alpha_composite(paint(load(f'{src}/icon-{n}.f4'), 1.25)); im.paste(s, (cx * C, cy * C))
    save(im, 'toys', 86, alpha_quality=90)
print({f: os.path.getsize(f'{art}/{f}') for f in sorted(os.listdir(art))})
