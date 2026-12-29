# What passes while the train rolls (firs, shore lamp, rocks), traced alone (trace side=2): each cut out, side by side. python3 passes.py <raw folder> <phone|laptop> <w> <h> <out> ; see make.sh. The places are those of passing() in scene.h
import json, sys, os
from PIL import Image
src, kind, w, h, out = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
im = Image.frombytes('RGBA', (w, h), open(os.path.join(src, kind + '-pass.rgba'), 'rb').read()); c = json.load(open(os.path.join(src, kind + '-pass.json')))['cam']; t = kind == 'phone'
def eye(p): d = [p[i] - c['o'][i] for i in range(3)]; q = lambda a: sum(d[i] * a[i] for i in range(3)); z = -q(c['z']); k = h / 2 / c['h'] / z; return w / 2 + q(c['x']) * k, h / 2 - q(c['y']) * k, k
P = [('fir', (-3.2 + i * 2 if t else -8 + i * 3.6), 3.3 if t else -1.2, -7.7 if t else -4.6, s) for i, s in enumerate((2.6, 3.5, 2.1, 3.1, 2.4))] + [(n, (-2.4 + i * 1.6 if t else -6 + i * 3.4), -.75 if t else -1, 2.3 if t else 3, s) for i, (n, s) in enumerate((('fir', .85 if t else 1), ('lamp', 1.05), ('rock', .4), ('rock', .3)))]
L, cuts, x = [], [], 0
for n, px, py, pz, s in P:
    e = eye((px, py, pz)); half = (s * .36 if n == 'fir' else .42 if n == 'lamp' else s * 1.7) * e[2]; b = [int(max(0, e[0] - half)), int(max(0, e[1] - (s * 1.08 + .1) * e[2])), int(min(w, e[0] + half)), int(min(h, e[1] + .28 * e[2]))]
    g = im.crop(b); g.putalpha(g.getchannel('A').point(lambda v: 0 if v < 6 else v)); q = g.getbbox(); g = g.crop(q); cuts.append((x, g)); L.append({'n': n, 'r': [x, 0, *g.size], 'f': [round(e[0] - b[0] - q[0], 1), round(e[1] - b[1] - q[1], 1)], 'k': round(e[2], 2), 'back': pz < 0}); x += g.width + 2
o = Image.new('RGBA', (x, max(g.height for _, g in cuts)))
for x, g in cuts: o.paste(g, (x, 0))
o.save(os.path.join(out, kind + '-pass.webp'), quality=82, method=5, alpha_quality=90); json.dump(L, open(os.path.join(out, kind + '-pass.json'), 'w'), separators=(',', ':')); print(kind, o.size, [i['r'][2:] for i in L])
