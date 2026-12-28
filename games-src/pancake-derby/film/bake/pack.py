"""pack.py frames art: finishes the set pictures, cuts poses and props into two sheets, writes film.json (sizes and places the page needs)."""
import sys, os, json, glob, hashlib, numpy as np
from PIL import Image, ImageFilter, ImageChops, ImageEnhance
src, art = sys.argv[1:3]; only = sys.argv[3] if len(sys.argv) > 3 else ''; os.makedirs(art, exist_ok=True); PX = 170; SPOT = dict(r=(200, 330), d=(130, 160), t=(130, 160), cup=(150, 260), n=(140, 150), c=(140, 150))
def bloom(im):   # the lens: bright things glow a little
    s = im.width / 1000; hot = im.point([max(0, int((i - 205) * 2.6)) for i in range(256)] * 3); return ImageChops.screen(im, hot.resize((im.width // 4, im.height // 4)).filter(ImageFilter.GaussianBlur(5 * s)).resize(im.size, Image.BICUBIC).point(lambda v: v * .34))
def grade(im):   # a touch more depth and colour, the same for the table and for everything that stands on it
    t = [i / 255 for i in range(256)]; t = [min(255, max(0, round(255 * (v + .42 * v * (1 - v) * (v - .40))))) for v in t]; return ImageEnhance.Color(im.point(t * 3)).enhance(1.17)
def cool(im, k):   # shade is lit by the sky: the darker, the bluer
    a = np.asarray(im, np.float32) / 255; l = a.mean(2, keepdims=True); return Image.fromarray((np.clip(a + (1 - l) ** 2 * k * np.array((-.030, .004, .060)), 0, 1) * 255 + .5).astype(np.uint8))
def air(im):   # dust in the low sun: soft beams from the upper left, gone before they reach the race; and the dark corners of a lens
    a = np.asarray(im, np.float32) / 255; h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w].astype(np.float32); u = x / w; v = y / w; d = v * .86 - u * .50; f = np.clip(1.10 - (u * .75 + v * 1.0), 0, 1) ** 1.6; b = sum(k * np.exp(-((d - c) / s) ** 2) for c, s, k in ((-.10, .045, 1.), (.045, .035, .7), (.17, .06, .85), (.31, .03, .45)))
    g = np.clip(f * (.10 + .30 * b), 0, .5)[..., None] * np.array((1., .74, .42)); a = 1 - (1 - a) * (1 - g); a *= (1 - .34 * np.clip(((u - .5) ** 2 + (y / h - .46) ** 2) / .5, 0, 1) ** 1.2)[..., None]; return grade(Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))).filter(ImageFilter.UnsharpMask(1.6, 55, 2))
for which, name in (('tall', 'phone'), ('wide', 'laptop')):
    for k in ('sun', 'shade'):
        f = f'{src}/{which}-{k}.png'
        if os.path.exists(f): im = air(cool(bloom(Image.open(f).convert('RGB')), 1. if k == 'sun' else 1.7)); im.save(f'{art}/{name}-{k}.webp', quality=88 if k == 'sun' else 74, method=6)
def pack(pics, width, out, q):
    x = y = rh = 0; R = {}; big = Image.new('RGBA', (width, 5000))
    for n in sorted(pics, key=lambda n: -pics[n][0].height):
        im, ax, ay = pics[n]
        if x + im.width > width: x = 0; y += rh + 3; rh = 0
        big.paste(im, (x, y)); R[n] = [x, y, im.width, im.height, ax, ay]; x += im.width + 3; rh = max(rh, im.height)
    big = big.crop((0, 0, width, y + rh)); big.save(out, quality=q, alpha_quality=92, method=5); return R
def cut(f, a): im = Image.open(f).convert('RGBA'); al = im.getchannel('A'); im = grade(im.convert('RGB')); im.putalpha(al); b = im.getchannel('A').point(lambda v: 255 if v > 5 else 0).getbbox(); return im.crop(b), a[0] - b[0], a[1] - b[1]
F = {}; S = {}
rac = {os.path.basename(f)[1:-4]: cut(f, SPOT['r']) for f in glob.glob(f'{src}/racers/r*.png') if '-face-' not in f}; F['sheet'] = pack(rac, 3600, f'{art}/racers.webp', 84) if rac else {}
pr = {}
for f in glob.glob(f'{src}/props/*.png'): n = os.path.basename(f)[:-4]; pr[n] = cut(f, SPOT.get(n) or SPOT[n[0]])
sj = json.load(open(f'{src}/shadows/shadow.json'))
for f in glob.glob(f'{src}/shadows/s*.png'): im = Image.open(f).convert('RGBA'); a = im.getchannel('A').filter(ImageFilter.GaussianBlur(2.6)); im = Image.new('RGBA', im.size); im.putalpha(a); pr['~' + os.path.basename(f)[:-4]] = (im, sj['ax'], sj['ay'])
R = pack(pr, 1800, f'{art}/props.webp', 86); F['shadow'] = dict(b=sj['b'], u=sj['u'], px=sj['px'], s={n[1:]: [*r[:4], -r[4], -r[5]] for n, r in R.items() if n[0] == '~'}); F['sheet'].update({n: r for n, r in R.items() if n[0] != '~'})
Image.open(f'{src}/steam.png').save(f'{art}/steam.webp', quality=70, method=6); F.update(px=PX, steam=dict(n=24, c=8, w=110, h=220))
for which, name in (('tall', 'phone'), ('wide', 'laptop')): F[name] = json.load(open(f'{src}/{which}.json'))
rd = lambda o: round(o, 4) if isinstance(o, float) else [rd(q) for q in o] if isinstance(o, list) else {k: rd(q) for k, q in o.items()} if isinstance(o, dict) else o
h = hashlib.md5(); [h.update(open(f, 'rb').read()) for f in sorted(glob.glob(f'{art}/*.webp'))]; F['v'] = h.hexdigest()[:8]; json.dump(rd(F), open(f'{art}/film.json', 'w'), separators=(',', ':')); print({f: os.path.getsize(f'{art}/{f}') // 1000 for f in sorted(os.listdir(art))})
for i in range(7):   # the faces on slips and buttons
    f = f'{src}/racers/r{i}-face-33.png'
    if os.path.exists(f): im = cut(f, (0, 0))[0]; al = im.getchannel('A'); im = ImageEnhance.Brightness(im.convert('RGB')).enhance(1.18); im.putalpha(al); s = max(im.size) + 2; o = Image.new('RGBA', (s, s)); o.paste(im, ((s - im.width) // 2, (s - im.height) // 2)); o.resize((176, 176), Image.LANCZOS).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'art', f'face-{i}.webp'), quality=88)
