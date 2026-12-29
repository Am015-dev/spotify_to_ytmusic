"""studio.py: runs studio.cpp and finishes its pictures (film curve, glow, dark corners), all by code. WORK is a folder outside the repo.
   geo WORK                       figure.json (../bake/export.js WORK/geo) -> numbers for studio.cpp
   set WORK tall|wide spp [off] [scale]     one table picture; off = the pass left out -> media goes to WORK/art
   water WORK tall|wide           after set: the water alone -> media goes to WORK/art
   land WORK games/test/rumpus-lamp/lamp    gives them to the test page
   fx WORK spp                    foam, crumbs, number discs, bases
   figs WORK ids spp [off] [poses] [keep]   every pose, both sides, shadow -> one sheet a figure in WORK/art and its numbers in WORK/art/lamp.json"""
import sys, os, json, subprocess, struct
import numpy as np
from PIL import Image, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); W = sys.argv[2]; ART = W + '/art'; BIN = W + '/studio'; os.makedirs(ART, exist_ok=True)
SHOT = dict(tall=(1360, 2225, 220, 680, 945), figs=(1256, 2225, 220, 628, 945), wide=(2048, 1152, 165, 1024, 705)); EXPO = 1.0
def build():
    src = max(os.path.getmtime(f'{H}/{f}') for f in ('studio.cpp', 'rt.h', 'set.h', 'figure.h'))
    if not os.path.exists(BIN) or os.path.getmtime(BIN) < src: subprocess.run(['g++', '-O3', '-march=native', '-ffast-math', '-fno-finite-math-only', '-pthread', '-std=c++20', '-o', BIN, H + '/studio.cpp'], check=True)
def curve(x, off=0):
    x = np.maximum(x, 0) * EXPO
    if off == 1: return np.clip(x, 0, 1) ** (1 / 2.2)   # without the film curve: cut off hard
    return np.clip(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0, 1) ** (1 / 2.2)
def blur(a, r):   # three box blurs, both ways
    r = max(1, int(r)); k = 2 * r + 1
    for ax in (0, 1):
        for _ in range(3): p = np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in range(3)], 'edge'); c = np.cumsum(p, ax, dtype=np.float64); a = (np.take(c, range(k, c.shape[ax]), ax) - np.take(c, range(0, c.shape[ax] - k), ax)) / k
    return a
def calm(a):   # single points that are far brighter than all around them are noise of the lamp, not light
    m = np.dstack([np.asarray(Image.fromarray(a[..., i], 'F').filter(ImageFilter.MedianFilter(3))) for i in range(3)]); l = a.max(2); q = m.max(2); return np.where((l > q * 2.2 + .05)[..., None], m, a)
def clean(c, al, steps=(1, 2), s=.06):   # speckle where little light falls: an edge keeping mean, laid on only where neighbouring points jump; fingerprints in the light stay
    r = lambda x, i, j: np.roll(x, (i, j), (0, 1)); mean = lambda x: sum(r(x, i, j) for i in (-1, 0, 1) for j in (-1, 0, 1)) / 9; o = c
    for d in steps:
        m = mean(o @ np.array([.3, .6, .1], np.float32)); t = o * 0; W = al * 0
        for i in range(-2, 3):
            for j in range(-2, 3): A = r(al, i * d, j * d); w = np.exp(-(i * i + j * j) / 4 - ((r(m, i * d, j * d) - m) / s) ** 2)[..., None] * A; t += r(o, i * d, j * d) * w; W += w
        o = np.where(W > 1e-4, t / np.maximum(W, 1e-4), o); s *= .7
    e = np.abs(c - o).mean(2) * (al[..., 0] > .5); k = np.clip((blur(np.repeat(e[..., None], 3, 2), 3)[..., :1] - .010) / .014, 0, 1); return c + (o - c) * k
def setp(which, spp, off=0, scale=1.):
    build(); w, h = (int(SHOT[which][i] * scale + .5) for i in (0, 1)); raw = f'{W}/{which}{off}.raw'; subprocess.run([BIN, 'set', which, raw, str(scale), str(spp), str(off)], check=True)
    a = calm(np.fromfile(raw, np.float32).reshape(h, w, 4)[..., :3].copy()); far = np.fromfile(raw, np.float32).reshape(h, w, 4)[..., 3:]; a = a + (blur(a, 2 * scale + .5) - a) * np.clip(blur(np.repeat(far, 3, 2), 2)[..., :1] * 2 - 1, 0, 1); y, x = np.mgrid[0:h, 0:w]
    if off != 12: hot = np.clip(a - .9, 0, 9); a = a + .10 * blur(hot, w / 160) + .10 * blur(hot, w / 45) + .05 * blur(hot, w / 14)
    v = 1 - .55 * np.clip(((x / w - .5) / .75) ** 2 + ((y / h - (.38 if which == 'tall' else .5)) / .62) ** 2, 0, 1.3) ** 1.3; c = curve(a * v[..., None], off).astype(np.float32); one = np.ones_like(c[..., :1]); 
    if spp >= 60: c = c + (clean(c, one, (1,), .035) - c) * .6   # enough light samples: keep the grain of wood and water, no brush strokes
    else: c = clean(c, one)
    c = c + (clean(c, one, (2, 4), .05) - c) * np.clip(blur(np.repeat(far, 3, 2), 2)[..., :1] * 2 - 1, 0, 1); c = c + np.random.RandomState(1).normal(0, .008, c.shape[:2])[..., None]
    im = Image.fromarray((np.clip(c, 0, 1) * 255 + .5).astype(np.uint8)); n = which + (f'-{off}' if off else ''); im.save(f'{W}/{n}.png'); im.save(f'{ART}/{n}.webp', quality=78 if not off else 70, method=6); print(n, im.size, os.path.getsize(f'{ART}/{n}.webp') // 1024, 'KB')
def water(which):   # the water of a finished table picture alone, for the movement in ../lamp.js
    build(); w, h = SHOT[which][:2]; raw = f'{W}/{which}100.raw'; subprocess.run([BIN, 'set', which, raw, '1', '4', '100'], check=True, stdout=subprocess.DEVNULL); a = np.fromfile(raw, np.float32).reshape(h, w, 4)[..., 0]
    m = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(3)); im = Image.open(f'{W}/{which}.png').convert('RGB'); im.putalpha(m); b = m.getbbox(); im.save(f'{ART}/water-{which}.webp', quality=72, alpha_quality=60, method=6); print('water', which, b, os.path.getsize(f'{ART}/water-{which}.webp') // 1024, 'KB')
def land(art):   # hands the numbers and pictures of WORK/art to the test page
    import shutil; J = f'{art}/lamp.json'; D = json.load(open(J)); P = 17 * np.pi / 180; s, c = float(np.sin(P)), float(np.cos(P))
    for n in ('tall', 'wide'): w, h, u, cx, cy = SHOT[n]; D['cam'][n] = dict(o=[0, .3 + 10 * s, .1 + 10 * c], x=[1, 0, 0], y=[0, c, -s], z=[0, s, c], f=u * 10, c=[cx, cy], w=w, ht=h, **(dict(band=[160, 1440], see=985) if n == 'tall' else {}))
    for f in os.listdir(ART):
        if f.endswith('.webp') or f == 'fx.json': shutil.copyfile(f'{ART}/{f}', f'{art}/{f}')
    D.setdefault('off', {})
    for i in list(range(1, 13)) + [99]:
        if os.path.exists(f'{ART}/tall-{i}.webp'): D['off'][i] = dict(n=i, f=json.load(open(f'{ART}/lamp{i}.json')) if os.path.exists(f'{ART}/lamp{i}.json') else {})
    if os.path.exists(ART + '/lamp.json'): D['f'].update(json.load(open(ART + '/lamp.json')))
    json.dump(D, open(J, 'w'), separators=(',', ':'))
def geo():
    os.makedirs(W + '/bin', exist_ok=True)
    for n, f in enumerate(sorted(os.listdir(W + '/geo'))):
        d = json.load(open(f'{W}/geo/{f}')); a = d['at']; P = [(0, (0, 0, 0), d['body']), (1, (-a['arms'][0], a['arms'][1], a['arms'][2]), d['arms'][0]), (2, a['arms'], d['arms'][1])]
        if d.get('extra'): P.append((3, a['extra'], d['extra']))
        P += [(4 + i, q[:3], e) for i, (e, q) in enumerate(zip(d['eyes'], a['eyes']))]
        with open(f'{W}/bin/{f[:-5]}.bin', 'wb') as o:
            o.write(struct.pack('4i', len(P), a['hand'], f[:-5] in ('blocks', 'plank'), n + 1))
            for k, at, m in P: p = np.array(m['p'], np.float32).reshape(-1, 3); c = np.clip(np.array(m['c'], np.float32).reshape(-1, 3), 0, 1); t = np.array(m['i'], np.int32); o.write(struct.pack('3i3f', k, len(p), len(t) // 3, *at)); o.write(np.hstack([p, c]).astype(np.float32).tobytes()); o.write(t.tobytes())
ALL = 'stand att hold wind hit squash fly wet cheer card'.split(); BIG = ('att', 'hold')   # these two stand large on the raft and are kept at full size, the others at .72
AIR = ('fly', 'wet', 'card')
def tall(pics, w):   # how high the sheet becomes when it is w wide
    X = Y = R = 0
    for q in sorted(pics.values(), key=lambda q: -q.height):
        if X + q.width > w: X = 0; Y += R + 2; R = 0
        X += q.width + 2; R = max(R, q.height)
    return Y + R
def figs(ids, spp, off=0, poses=ALL, keep=''):   # keep: a folder with finished sheets, my own side is taken from there and only the rival's is rendered
    K_ = json.load(open(keep + '/lamp.json'))['f'] if keep else {}
    build(); os.makedirs(W + '/f', exist_ok=True); J = f'{ART}/lamp{off or ""}.json'
    for id in ids:
        jobs = [(p, s) for p in poses for s in (0, 1) if (p, s) != ('card', 0) and not (id in K_ and (p == 'card' or not s))]; tag = lambda p, s: f'{W}/f/{id}{off}.{p}{s}'
        [subprocess.run([BIN, 'fig', f'{W}/bin/{id}.bin', str(k), str(n), str(off)], input=''.join(f'{p} {s} {tag(p, s)}\n' for p, s in jobs if (p in BIG) == (k == 1)), text=True, check=True, stdout=subprocess.DEVNULL) for k, n in ((1, spp), (.72, max(9, spp * 2 // 3)))]; pics, out, hx, top = {}, {}, {}, 0; fx, fy = SHOT['figs'][3:]
        if id in K_: o = K_[id]; sheet = Image.open(f'{keep}/f-{id}.webp').convert('RGBA'); top = o['top']; hx.update({n: v for n, v in o['h'].items() if n.endswith('0')}); mine = {n: r for n, r in o['p'].items() if n.rstrip('~').endswith('0')}; out.update({n: list(r) for n, r in mine.items()}); pics.update({n: sheet.crop((r[0], r[1], r[0] + r[2], r[1] + r[3])) for n, r in mine.items()})
        for p, s in jobs:
            k = 1 if p in BIG else .72; x, y, w, h, sx, sy, sw, sh = map(int, open(tag(p, s) + '.txt').read().split()); a = np.fromfile(tag(p, s) + '.raw', np.float32).reshape(h, w, 4); al = a[..., 3:]; c = curve(calm(a[..., :3] / np.maximum(al, 1e-3)), off); c = clean(c, al)
            im = Image.fromarray((np.clip(np.dstack([c, al]), 0, 1) * 255 + .5).astype(np.uint8)); n = p + str(s); pics[n] = im; out[n] = [0, 0, w, h, round(x / k - fx, 1), round(y / k - fy, 1), round(1 / k, 3)]
            q = al[:max(4, h // 9), :, 0].sum(0); hx[n] = 0 if p == 'card' else int(round((float((q * np.arange(w)).sum() / q.sum()) + x) / k - fx))
            if s and p != 'card': hx[n] = -hx[p + '0']   # the rival's pennant is not his head
            if p == 'stand' and not s: top = max(top, (fy - y / k) / 220 / .956)
            if p not in AIR:
                q = np.clip(np.fromfile(tag(p, s) + '.sh', np.float32).reshape(sh, sw) * 1.12, 0, .93); X_, Y_ = np.meshgrid(np.arange(sw), np.arange(sh)); e = np.clip(np.minimum(X_, Y_) / 14., 0, 1) * np.clip((sh - 1 - Y_) / 14., 0, 1) * np.clip((sw - 1 - X_) / (.5 * sw), 0, 1)   # the long shadow of the low lamp fades out instead of being cut
                si = Image.fromarray((np.dstack([0 * q + 10, 0 * q + 6, 0 * q + 12, q * e * 255])).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)); b = si.getchannel('A').point(lambda v: 255 if v > 7 else 0).getbbox()
                if b: pics[n + '~'] = si.crop(b); out[n + '~'] = [0, 0, b[2] - b[0], b[3] - b[1], round((sx + b[0]) * 2 / k - fx, 1), round((sy + b[1]) * 2 / k - fy, 1), round(1 / k, 3)]
        card = pics.pop('card1', None); out.pop('card1', None); X = Y = R = 0; WI = min(range(700, 1500, 20), key=lambda w: w * tall(pics, w) if w >= max(q.width for q in pics.values()) else 9e9); big = Image.new('RGBA', (WI, 6000))
        for n in sorted(pics, key=lambda n: -pics[n].height):
            q = pics[n]
            if X + q.width > WI: X = 0; Y += R + 2; R = 0
            big.paste(q, (X, Y)); out[n][:2] = [X, Y]; X += q.width + 2; R = max(R, q.height)
        big = big.crop((0, 0, WI, Y + R)); f = f'{ART}/f-{id}' + (f'-{off}' if off else '') + '.webp'; big.save(f, quality=80, alpha_quality=85, method=6)
        if card: k = 236 / max(card.size); q = card.resize((int(card.width * k), int(card.height * k)), Image.LANCZOS); c = Image.new('RGBA', (240, 240)); c.paste(q, ((240 - q.width) // 2, 238 - q.height)); c.save(f'{ART}/c-{id}.webp', quality=84, method=6)
        D = json.load(open(J)) if os.path.exists(J) else {}; D[id] = dict(p=out, h=hx, u=220, top=round(top, 3)); json.dump(D, open(J, 'w'), separators=(',', ':')); print(id, big.size, os.path.getsize(f) // 1024, 'KB', flush=True)
def fx(spp):
    build(); os.makedirs(W + '/f', exist_ok=True); N = ['foam', 'crumb0', 'crumb1', 'crumb2', 'disc-me', 'disc-his', 'disc-won', 'base-me', 'base-his']; subprocess.run([BIN, 'fig', 'fx', '1', str(spp)], input=''.join(f'{n} 0 {W}/f/{n}\n' for n in N), text=True, check=True, stdout=subprocess.DEVNULL); info, pics = {}, {}; P = 17 * np.pi / 180; s, c = np.sin(P), np.cos(P); eye = np.array([0, .3 + 10 * s, .1 + 10 * c])
    for n in N:
        x, y, w, h = map(int, open(f'{W}/f/{n}.txt').read().split()[:4]); a = np.fromfile(f'{W}/f/{n}.raw', np.float32).reshape(h, w, 4); al = a[..., 3:]; d = np.array([0, dict(d=1, b=.3, c=.5)[n[0]] if n[0] in 'dbc' else 0, .1]) - eye; fy = 945 - (d[1] * c - d[2] * s) / -(d[1] * s + d[2] * c) * 2200; pics[n] = Image.fromarray((np.clip(np.dstack([curve(calm(a[..., :3] / np.maximum(al, 1e-3))), al]), 0, 1) * 255 + .5).astype(np.uint8)); info[n] = [0, 0, w, h, x - 628, round(y - fy, 1)]
    X = Y = R = 0; big = Image.new('RGBA', (1000, 3000))
    for n in sorted(N, key=lambda n: -pics[n].height):
        q = pics[n]
        if X + q.width > 1000: X = 0; Y += R + 2; R = 0
        big.paste(q, (X, Y)); info[n][:2] = [X, Y]; X += q.width + 2; R = max(R, q.height)
    big = big.crop((0, 0, 1000, Y + R)); big.save(f'{ART}/fx.webp', quality=84, method=6); info.update(u=220, disc=pics['disc-me'].width); json.dump(info, open(f'{ART}/fx.json', 'w')); print('fx', big.size)
if __name__ == '__main__':
    a = sys.argv
    if a[1] == 'geo': geo()
    if a[1] == 'land': land(a[3])
    if a[1] == 'set': setp(a[3], int(a[4]), int(a[5]) if len(a) > 5 else 0, float(a[6]) if len(a) > 6 else 1.)
    if a[1] == 'water': water(a[3])
    if a[1] == 'fx': fx(int(a[3]))
    if a[1] == 'figs': figs(a[3].split(','), int(a[4]), int(a[5]) if len(a) > 5 else 0, a[6].split(',') if len(a) > 6 else ALL, a[7] if len(a) > 7 else '')
