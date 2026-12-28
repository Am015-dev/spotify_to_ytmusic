"""pack.py tall|wide frames art: finishes the set picture, cuts the poses into one sheet, writes the numbers the page needs."""
import sys, os, json, glob; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, post, scene
from PIL import Image, ImageFilter
which, src, art = sys.argv[1:4]; name = {'tall': 'phone', 'wide': 'laptop'}[which]; os.makedirs(art, exist_ok=True); cam = json.load(open(f'{src}/cam.json')); W, H = cam['w'], cam['ht']
if os.path.exists(f"{src}/set.exr") and "keep" not in sys.argv:
    a = post.load(f'{src}/set.exr'); gl = post.glowmap(a, post.load(f'{src}/haze.exr')); a[..., :3] = (a[..., :3] + gl) * post.vig(W, H); a[..., 3] = 1; np.savez_compressed(f'{src}/finish.npz', gl=gl.astype(np.float16)); post.curve(a, f'{src}/set.png')
    im = Image.open(f'{src}/set.png').convert('RGB'); lim = 345e3 if which == 'tall' else 690e3
    for q in range(92, 50, -3):
        im.save(f'{art}/{name}-set.webp', quality=q, method=6)
        if os.path.getsize(f'{art}/{name}-set.webp') < lim: break
T = [int(255 * (i / 255) ** .86 + .5) for i in range(256)] * 3 + list(range(256)); Image.open(f'{src}/front.png').convert('RGBA').point(T).save(f'{art}/{name}-front.webp', quality=82, method=6)
S = {}; [S.update(json.load(open(f))) for f in sorted(glob.glob(f'{src}/sprites*.json'))]; pics = {}
for n, i in S.items():
    f = np.asarray(Image.open(f'{src}/{n}.png').convert('RGBA').point(T), float) / 255
    if not i['a']:
        w, o = [np.asarray(Image.open(f'{src}/{n}.{k}.png').convert('RGB').point(T[:768]).filter(ImageFilter.GaussianBlur(1.2)), float).mean(2) + 6 for k in ('with', 'without')]; sh = np.clip(1 - w / o - .035, 0, .92); h, v = sh.shape; e = np.minimum.reduce([np.arange(v)[None] + 0 * sh, v - 1 - np.arange(v)[None] + 0 * sh, h - 1 - np.arange(h)[:, None] + 0 * sh, np.arange(h)[:, None] + 0 * sh]); sh *= np.clip(e / 12, 0, 1)
        si = Image.fromarray((np.dstack([0 * sh, 0 * sh, 0 * sh, sh]) * 255 + .5).astype(np.uint8)); sb = si.getchannel('A').point(lambda q: 255 if q > 8 else 0).getbbox() or (0, 0, 2, 2); pics[n + '~'] = si.crop(sb); i['sb'] = [i['b'][0] + sb[0], i['b'][1] + sb[1]]
    im = Image.fromarray((f * 255 + .5).astype(np.uint8)); b = im.point(lambda q: q if q > 6 else 0).getchannel('A').getbbox(); pics[n] = im.crop(b); i['b'] = [i['b'][0] + b[0], i['b'][1] + b[1]]
x = y = rh = 0; SW = 1600; out = Image.new('RGBA', (SW, 6000))
for n in sorted(pics, key=lambda n: -pics[n].height):
    p = pics[n]
    if x + p.width > SW: x = 0; y += rh + 2; rh = 0
    out.paste(p, (x, y)); S[n.strip('~')]['sr' if n[-1] == '~' else 'r'] = [x, y, p.width, p.height]; x += p.width + 2; rh = max(rh, p.height)
out.crop((0, 0, SW, y + rh)).save(f'{art}/{name}-figures.webp', quality=86, alpha_quality=90, method=6)
for i in S.values(): i.pop('a')
cam = {k: ([round(q, 5) for q in v] if isinstance(v, list) else v) for k, v in cam.items()}; d = dict(cam=cam, C=scene.PLAN[which]['C'], s=S)
if len(sys.argv) > 4 and sys.argv[4] != "keep": d['box'] = json.load(open(f'{sys.argv[4]}/box.json')); d['frames'] = 86
json.dump(d, open(f'{art}/{name}.json', 'w'), separators=(',', ':')); print({f: os.path.getsize(f'{art}/{f}') for f in sorted(os.listdir(art)) if os.path.isfile(f'{art}/{f}')})
