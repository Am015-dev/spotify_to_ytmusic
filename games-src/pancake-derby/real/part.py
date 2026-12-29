"""part.py work art: after a bake of the tables (and, if there, props/*.raw) alone: new table pictures into art/, single new props added to the sheet that is there. The rest of pack.py's work stays."""
import sys, os, json, glob, hashlib, numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageFilter
import pack, post
W, A = sys.argv[1:3]
if __name__ == '__main__':
    F = json.load(open(f'{A}/film.json')); jobs = []; F['half'] = .72
    for l, n in (('tall', 'phone'), ('wide', 'laptop')):
        J = json.load(open(f'{W}/{l}.json')); F[n].update(J); F[n].update(pack.LAY[l])   # a moved lens is fine: the runners are live, cup and dice are seen from between the old and the new height
        a = post.load(f'{W}/set/{l}-sun.raw'); F[n]['far'] = round(float(np.percentile(a[..., 10], 62)), 2)
        for s in ('sun', 'shade'): jobs.append((f'{W}/set/{l}-{s}.raw', f'{A}/{n}-{s}.webp', a.shape[1] / J['cam']['w'], 86 if s == 'sun' else 74)); jobs.append((f'{W}/set/{l}-{s}.raw', f'{A}/{n}-{s}-light.webp', a.shape[1] / J['cam']['w'], 88 if s == 'sun' else 80, True))
    with ProcessPoolExecutor(4) as ex: t = ex.map(pack.flat, jobs); P = list(ex.map(pack.cut, sorted(glob.glob(f'{W}/props/*.raw')))); list(t)
    for f in glob.glob(f'{W}/cooks/seat-*.raw'):
        im = post.sprite(f); b = im.getchannel('A').point(lambda v: 255 if v > 5 else 0).getbbox(); im = im.crop(b); s = max(im.size) + 2; o = Image.new('RGBA', (s, s)); o.paste(im, ((s - im.width) // 2, s - im.height)); o.resize((144, 144), Image.LANCZOS).save(f'{A}/' + os.path.basename(f)[:-4] + '.webp', quality=88)
    for f in glob.glob(f'{W}/plank/plank-*.raw'):   # the buttons: light wood, and the same board painted red
        im = post.sprite(f); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 128 else 0).getbbox()); c = np.asarray(im.convert('RGB').filter(ImageFilter.MedianFilter(3)), np.float32) / 255; al = im.getchannel('A'); n = os.path.basename(f)[6]
        for name, col in (('plank', c * (1.14, 1.12, 1.10)), ('red', c.mean(-1, keepdims=True) ** 1.15 * np.float32((1.32, .30, .20)))): o = Image.fromarray((np.clip(col, 0, 1) * 255).astype(np.uint8)); o.putalpha(al); o.save(f'{A}/{name}-{n}.webp', quality=84)
    same = [q for q in P if q[0] in F['sheet'] or q[0] == 'crown']
    if same:
        old = Image.open(f'{A}/props.webp').convert('RGBA'); x = 0; y = old.height + 3; rh = max(q[1].height for q in same); big = Image.new('RGBA', (old.width, y + rh * (1 + sum(q[1].width + 3 for q in same) // old.width) + 6)); big.paste(old, (0, 0))
        for n, im, ax, ay in same:
            if x + im.width > old.width: x = 0; y += rh + 3
            big.paste(im, (x, y)); F['sheet'][n] = [x, y, im.width, im.height, ax, ay]; x += im.width + 3
        big.save(f'{A}/props.webp', quality=88, alpha_quality=92, method=5)
    h = hashlib.md5(); [h.update(open(f, 'rb').read()) for f in sorted(glob.glob(f'{A}/*.webp'))]; F['v'] = h.hexdigest()[:8]; json.dump(F, open(f'{A}/film.json', 'w'), separators=(',', ':')); print({k: F[k]['far'] for k in ('phone', 'laptop')}, [q[0] for q in same])
