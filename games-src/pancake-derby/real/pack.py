"""pack.py work art [passes]: raw pictures of all.sh -> webp sheets and film.json (names, sizes and places the page needs), faces for the buttons"""
import sys, os, json, glob, re, hashlib, shutil, numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); import post
W, A = sys.argv[1:3]; os.makedirs(A, exist_ok=True); PX = 170; SPOT = dict(r=(210, 350), d=(130, 160), t=(130, 160), cup=(150, 260), crown=(100, 110), n=(140, 150), c=(140, 150))
LAY = dict(tall=dict(cup=[.95, -1.25], first=[-.85, -3.3], last=[.85, -3.3], out=[[-.66, round(-2.1 + .9 * i, 2)] for i in range(6)], steam=[-.2, .1, -3.6]), wide=dict(cup=[1.9, -1.0], first=[-1.6, .9], last=[1.2, .9], out=[[round(-2.3 + .62 * i, 2), -1.4] for i in range(6)], steam=[-2.2, .1, -1.1]))   # where cup, race cards and used dice lie on the pan
def cut(f):
    n = os.path.basename(f)[:-4]; a = SPOT.get(n) or SPOT[n[0]]; im = post.sprite(f); b = im.getchannel('A').point(lambda v: 255 if v > 5 else 0).getbbox(); return n, im.crop(b), a[0] - b[0], a[1] - b[1]
def sheet(pics, width, out, q):
    x = y = rh = 0; R = {}; big = Image.new('RGBA', (width, 9000))
    for n in sorted(pics, key=lambda n: -pics[n][0].height):
        im, ax, ay = pics[n]
        if x + im.width > width: x = 0; y += rh + 3; rh = 0
        big.paste(im, (x, y)); R[n] = [x, y, im.width, im.height, ax, ay]; x += im.width + 3; rh = max(rh, im.height)
    big.crop((0, 0, width, y + rh)).save(out, quality=q, alpha_quality=92, method=5); return R
def flat(j): f, o, k, q, *p = j; Image.fromarray((post.table(f, k, *p) * 255 + .5).astype(np.uint8)).save(o, quality=q, method=6)
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as ex:
        sets = []
        for l, n in (('tall', 'phone'), ('wide', 'laptop')):
            J = json.load(open(f'{W}/{l}.json'))
            for s in ('sun', 'shade'):
                f = f'{W}/set/{l}-{s}.raw'; k = np.fromfile(f, np.int32, 2)[0] / J['cam']['w']; sets.append((f, f'{A}/{n}-{s}.webp', float(k), 86 if s == 'sun' else 74))
        a = ex.map(flat, sets); R = list(ex.map(cut, glob.glob(f'{W}/racers/r*.raw'))); P = list(ex.map(cut, glob.glob(f'{W}/props/*.raw'))); list(a)
    F = dict(sheet=sheet({n[1:]: (i, x, y) for n, i, x, y in R if 'face' not in n}, 3600, f'{A}/racers.webp', 84)); pr = {n: (i, x, y) for n, i, x, y in P}; sj = json.load(open(f'{W}/shadow.json'))
    for f in glob.glob(f'{W}/shadows/*.raw'): a = post.load(f)[..., 3]; im = Image.new('RGBA', (150, 150)); im.putalpha(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2))); pr['~' + os.path.basename(f)[:-4]] = (im, 75, 105)
    Q = sheet(pr, 1800, f'{A}/props.webp', 88); F['shadow'] = dict(b=sj['b'], u=sj['u'], px=60, s={n[1:]: [*r[:4], -r[4], -r[5]] for n, r in Q.items() if n[0] == '~'}); F['sheet'].update({n: r for n, r in Q.items() if n[0] != '~'})
    F.update(px=PX, steam=dict(n=24, c=8, w=110, h=220), dir='real/', view=[32, 43, 46], rs=.97, half=.72, cs=1.25, ds=1.15)   # view: the two angles of the runners and where they change; rs, cs, ds: size of runners, cup, dice
    for l, n in (('tall', 'phone'), ('wide', 'laptop')): F[n] = {**json.load(open(f'{W}/{l}.json')), **LAY[l]}
    shutil.copy(os.path.join(H, '..', 'film', 'art', 'steam.webp'), A); h = hashlib.md5(); [h.update(open(f, 'rb').read()) for f in sorted(glob.glob(f'{A}/*.webp'))]; F['v'] = h.hexdigest()[:8]
    json.dump(F, open(f'{A}/film.json', 'w'), separators=(',', ':')); print({f: os.path.getsize(f'{A}/{f}') // 1000 for f in sorted(os.listdir(A))})
    for n, im, x, y in R:
        if 'face' in n: s = max(im.size) + 2; o = Image.new('RGBA', (s, s)); o.paste(im, ((s - im.width) // 2, (s - im.height) // 2)); o.resize((176, 176), Image.LANCZOS).save(f'{A}/face-{n[1]}.webp', quality=88)
