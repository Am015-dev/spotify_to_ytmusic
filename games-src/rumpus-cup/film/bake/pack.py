"""pack.py set frames art: finishes the two sets (glow, dark corners, film curve) | figs frames art: cuts every figure into one small sheet with its numbers | cards frames art: the picture on the cards"""
import sys, os, json, glob; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, '../../../crumb-robbery/film/bake')); sys.path.insert(0, H)
import numpy as np
from PIL import Image, ImageFilter
what, src, art = sys.argv[1:4]; os.makedirs(art, exist_ok=True); T = [int(255 * (i / 255) ** .86 + .5) for i in range(256)]; J = f'{art}/lamp.json'; D = json.load(open(J)) if os.path.exists(J) else dict(cam={}, f={})
if what == 'set':
    import post
    for n in ('tall', 'wide', 'title-tall', 'title-wide'):
        if not os.path.exists(f'{src}/set-{n}.exr'): continue
        a = post.load(f'{src}/set-{n}.exr'); h, w = a.shape[:2]; hot = np.clip(a[..., :3], 0, 20) * (a[..., :3].max(2, keepdims=True) > 1.5); gl = .05 * post.blur(hot, w / 90) + .035 * post.blur(hot, w / 22); y, x = np.mgrid[0:h, 0:w]; cy = .52; v = 1 - (.72 if 'tall' in n else .52) * np.clip(((x / w - .5) / (.95 if 'tall' in n else .62)) ** 2 + ((y / h - cy) / .62) ** 2, 0, 1.2) ** 1.2
        # the beam of the lamp in the dust of the room, light on light, before the film curve
        ax, ay, bx, by = (-.10 * w, .06 * h, .5 * w, .56 * h) if 'tall' in n else (.165 * w, .20 * h, .5 * w, .56 * h); L = np.hypot(bx - ax, by - ay); ux, uy = (bx - ax) / L, (by - ay) / L; t = ((x - ax) * ux + (y - ay) * uy) / L; s = ((y - ay) * ux - (x - ax) * uy) / L; be = np.exp(-(s / (.10 + .30 * np.clip(t, 0, 9))) ** 2 * 1.6) * np.clip(t * 7 - .35, 0, 1) * np.exp(-np.clip(t, 0, 9) * 3.2) * .26
        gl = gl + be[..., None] * np.array((1., .66, .36))
        a[..., :3] = (a[..., :3] * v[..., None] + gl); a[..., 3] = 1; post.curve(a, f'{src}/{n}.png'); im = Image.open(f'{src}/{n}.png').convert('RGB'); lim = 330e3 if 'tall' in n else 520e3
        for q in range(92, 50, -3):
            im.save(f'{art}/{n}.webp', quality=q, method=6)
            if os.path.getsize(f'{art}/{n}.webp') < lim: break
        D['cam'][n] = json.load(open(f'{src}/cam-{n}.json')); print(n, im.size, q, os.path.getsize(f'{art}/{n}.webp'))
if what == 'figs':
    fl = np.asarray(Image.open(f'{src}/_floor.png').convert('L').filter(ImageFilter.GaussianBlur(1)), float) + 4
    for p in sorted(glob.glob(f'{src}/*.json')):
        id = os.path.basename(p)[:-5]; d = json.load(open(p)); pics = {}; out = {}; fx, fy = d['foot']
        if os.path.exists(f'{art}/f-{id}.webp') and id in D['f'] and 'all' not in sys.argv: continue
        for n, i in d['p'].items():
            im = Image.open(f'{src}/{id}.{n}.png').convert('RGBA').point(T * 3 + list(range(256))); b = im.getchannel('A').point(lambda q: 255 if q > 5 else 0).getbbox(); pics[n] = im.crop(b); out[n] = [0, 0, b[2] - b[0], b[3] - b[1], round(i['b'][0] + b[0] - fx, 1), round(i['b'][1] + b[1] - fy, 1)]
            if 's' in i:
                s = i['s']; w = np.asarray(Image.open(f'{src}/{id}.{n}.sh.png').convert('L').filter(ImageFilter.GaussianBlur(1)), float) + 4; o = fl[s[1] // 2:s[1] // 2 + w.shape[0], s[0] // 2:s[0] // 2 + w.shape[1]]; w = w[:o.shape[0], :o.shape[1]]; sh = np.clip((1 - w / o - .07) * 1.32, 0, .95) * (o > 30); h, v = sh.shape; e = np.minimum.reduce([np.broadcast_to(np.arange(v)[None], sh.shape), np.broadcast_to(v - 1 - np.arange(v)[None], sh.shape), np.broadcast_to(np.arange(h)[:, None], sh.shape), np.broadcast_to(h - 1 - np.arange(h)[:, None], sh.shape)]); sh = sh * np.clip(e / 22, 0, 1); body = np.asarray(Image.fromarray((sh * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(2)), float) / 255; sh = np.minimum(sh, body * 1.6)   # the twine of the raft leaves thin lines
                si = Image.fromarray((np.dstack([0 * sh + 14, 0 * sh + 7, 0 * sh + 10, sh * 255]) + .5).astype(np.uint8)); b = si.getchannel('A').point(lambda q: 255 if q > 8 else 0).getbbox() or (0, 0, 2, 2); pics[n + '~'] = si.crop(b); out[n + '~'] = [0, 0, b[2] - b[0], b[3] - b[1], round(s[0] + b[0] * 2 - fx, 1), round(s[1] + b[1] * 2 - fy, 1)]
        card = pics.pop('card1', pics['stand1']); out.pop('card1', None)
        x = y = rh = 0; W = 1000; big = Image.new('RGBA', (W, 5000))
        for n in sorted(pics, key=lambda n: -pics[n].height):
            q = pics[n]
            if x + q.width > W: x = 0; y += rh + 2; rh = 0
            big.paste(q, (x, y)); out[n][:2] = [x, y]; x += q.width + 2; rh = max(rh, q.height)
        big.crop((0, 0, W, y + rh)).save(f'{art}/f-{id}.webp', quality=82, alpha_quality=88, method=6); D['f'][id] = dict(p=out, u=d['unit'], top=d['top'])
        q = card; k = 236 / max(q.size); q = q.resize((max(1, int(q.width * k)), max(1, int(q.height * k))), Image.LANCZOS); c = Image.new('RGBA', (240, 240)); c.paste(q, ((240 - q.width) // 2, 238 - q.height)); c.save(f'{art}/c-{id}.webp', quality=84, method=6)
        print(id, big.crop((0, 0, W, y + rh)).size, os.path.getsize(f'{art}/f-{id}.webp'), flush=True)
json.dump(D, open(J, 'w'), separators=(',', ':'))
