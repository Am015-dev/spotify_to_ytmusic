# Turns what trace wrote into the pictures of the page. python3 pack.py <folder with raw files> <phone|laptop> <w> <h> <out> ; see make.sh
import json, sys, os
from PIL import Image, ImageDraw, ImageFilter, ImageChops
src, kind, w, h, out = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]; os.makedirs(out, exist_ok=True); P = lambda n: os.path.join(src, kind + n)
raw = lambda n: Image.frombytes('RGBA', (w, h), open(P(n) + '.rgba', 'rb').read()); save = lambda i, n, q: i.save(os.path.join(out, kind + n + '.webp'), quality=q, method=5, alpha_quality=90)
A = json.load(open(P('') + '.json')); c = A['cam']; base = raw(''); save(base, '-set', 86)
def eye(p): d = [p[i] - c['o'][i] for i in range(3)]; q = lambda a: sum(d[i] * a[i] for i in range(3)); z = -q(c['z']); k = h / 2 / c['h'] / z; return w / 2 + q(c['x']) * k, h / 2 - q(c['y']) * k
mask = Image.frombytes('L', (w, h), open(P('') + '.mask', 'rb').read()); f = base.copy(); f.putalpha(ImageChops.multiply(mask, base.getchannel('A'))); save(f, '-front', 86)
if os.path.exists(P('') + '.part'):   # for the live light (src/live.js): how much of every dot is the lamp of its place, the moon, the rest; and its depth inside the car
    r, g, b, z = Image.frombytes('RGBA', (w, h), open(P('') + '.part', 'rb').read()).split(); Image.merge('RGB', (r, g, b)).save(os.path.join(out, kind + '-part.webp'), quality=62 if os.path.basename(out)[:1] == 'c' else 80, method=5); z.convert('RGB').save(os.path.join(out, kind + '-deep.webp'), quality=93, method=5); Image.frombytes('L', (w, h), open(P('') + '.car', 'rb').read()).convert('RGB').save(os.path.join(out, kind + '-car.webp'), lossless=True, method=5)   # which car the dot belongs to
if os.path.exists(P('-lit') + '.rgba'):   # every place alone in lamp light, cut out with a soft edge, side by side in one picture
    lit = raw('-lit').convert('RGB'); cuts = {}
    for i, C in enumerate(A['C']):
        a, b = (-.02, 1.5) if i == 0 else (-1.5, 1.5); q = lambda x, y, z: eye((C[0] + x, C[1] + y, C[2] + z))
        for n, pts in (('i%d' % i, [q(a, .48, .82), q(b, .48, .82), q(b, 2.02, .82), q(a, 2.02, .82)]), ('r%d' % i, [q(a - .1, 2.04, 1.0), q(b + .1, 2.04, 1.0), q(b + .1, 2.09, -.98), q(a - .1, 2.09, -.98)] if i < 99 else 0)):
            m = Image.new('L', (w, h)); d = ImageDraw.Draw(m); d.polygon(pts, fill=255); m = m.filter(ImageFilter.GaussianBlur(1.2)); bx = m.getbbox(); g = lit.crop(bx).convert('RGBA'); g.putalpha(m.crop(bx)); cuts[n] = (bx, g)
    x = y = row = 0; W = 1500; at = {}
    for n, (bx, g) in sorted(cuts.items(), key=lambda k: -k[1][1].height):
        if x + g.width > W: x, y, row = 0, y + row + 2, 0
        at[n] = (x, y); x += g.width + 2; row = max(row, g.height)
    o = Image.new('RGBA', (W, y + row))
    for n, (bx, g) in cuts.items(): o.paste(g, at[n])
    save(o, '-lit', 82); A['lit'] = {n: {'b': bx[:2], 'r': [*at[n], g.width, g.height]} for n, (bx, g) in cuts.items()}
else:   # only the base was made again: the lit places stay as they are
    try: A['lit'] = json.load(open(os.path.join(out, kind + '-set.json')))['lit']
    except (OSError, KeyError): pass
json.dump(A, open(os.path.join(out, kind + '-set.json'), 'w'), separators=(',', ':'))
