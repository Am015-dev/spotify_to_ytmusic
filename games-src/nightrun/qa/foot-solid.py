#!/usr/bin/env python3
"""The people on foot from the SIDE with their real skin, out of the bones foot-bones.js wrote (raw=<prefix>): what the camera behind Kai hides. Seconds, no browser. Needs numpy, PIL.
   python3 qa/foot-solid.py list <prefix>                                   acts and their seconds
   python3 qa/foot-solid.py <out.jpg> <row>[ <row>...]   row = <file without .bin>,<kind>,<first second>[,<gap .066>[,<id>[,<yaw of the camera, degrees 0>]]]   eight pictures a row; grey line = road, ticks = half metres"""
import json, sys
import numpy as np
from PIL import Image, ImageDraw
W = 236
def load(p):
    j = json.load(open(p + '.json')); a = np.fromfile(p + '.bin', np.float32).reshape(-1, W); return j, a
if __name__ == '__main__':
    if sys.argv[1] == 'list':
        import glob
        for f in sorted(glob.glob(sys.argv[2] + '-*.json')):
            j, a = load(f[:-5]); print(f)
            for i in np.unique(a[:, 1]):
                r = a[a[:, 1] == i]; out = []; s0 = None
                for q in r:
                    s = j['sts'][int(q[3])] + ('/ko' if q[10] > 1 else '/struck' if q[10] else '')
                    if s != s0: out.append('%s %.2f' % (s, q[4])); s0 = s
                print(' ', int(i), j['kinds'][int(r[0, 2])], ' '.join(out)[:1500])
        sys.exit()
    PW, PH, SC = 250, 330, 145; rows = sys.argv[2:]; im = Image.new('RGB', (PW * 8, PH * len(rows)), (236, 236, 232)); L = np.array([.35, .65, .68])
    for y, spec in enumerate(rows):
        s = spec.split(','); j, a = load(s[0]); gap = float(s[3]) if len(s) > 3 and s[3] else .066; r = a[a[:, 2] == j['kinds'].index(s[1])]
        if len(s) > 4 and s[4]: r = r[r[:, 1] == int(s[4])]
        else: r = r[r[:, 1] == r[np.argmin(abs(r[:, 4] - float(s[2]))), 1]]
        V = np.array(j['skin'][s[1]]['v'], np.float32).reshape(-1, 16); cam = np.radians(float(s[5])) if len(s) > 5 else 0
        for i in range(8):
            t = float(s[2]) + i * gap; q = r[np.argmin(abs(r[:, 4] - t))]; B = q[20:].reshape(18, 3, 4); p1 = np.c_[V[:, :3], np.ones(len(V))]
            f = lambda b, p: np.einsum('nij,nj->ni', B[b.astype(int)], p)
            w = V[:, 14:15]; w3 = np.where(V[:, 9] > 39, V[:, 15], 0)[:, None]; P = (f(V[:, 12], p1) * w + f(V[:, 13], p1) * (1 - w)) * (1 - w3) + f(V[:, 10], p1) * w3
            fa = q[8] + cam; c, n = np.cos(fa), np.sin(fa); X = (P[:, 0] * c + P[:, 2] * n) * q[9]; Z = (-P[:, 0] * n + P[:, 2] * c) * q[9]; Y = P[:, 1] * q[9] + q[6]
            T = np.stack([X, Y, Z], 1).reshape(-1, 3, 3); N = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9; vis = N[:, 2] > 0
            col = V[::3, 6:9]; b1 = V[::3, 12].astype(int); ox, oy = PW * i + PW * .5, PH * (y + 1) - 28; h = f(np.array([0.]), np.array([[0, .98, 0, 1.]]))[0]; hx = (h[0] * c + h[2] * n) * q[9]; tile = Image.new('RGB', (PW, PH), (236, 236, 232)); d = ImageDraw.Draw(tile); d.line([(0, PH - 28), (PW, PH - 28)], (120, 120, 120))
            wx = q[5] + hx
            for m in range(int(np.floor((wx - 1) * 2)), int((wx + 1) * 2) + 1): xx = PW * .5 + (m / 2 - wx) * SC; d.line([(xx, PH - 28), (xx, PH - 20)], (120, 120, 120), 2)
            side = np.where(np.isin(b1, [3, 4, 5, 9, 10, 11]), 1, np.where(np.isin(b1, [6, 7, 8, 12, 13, 14]), 2, 0)); base = np.array([[150, 150, 158], [84, 140, 96], [190, 96, 84]])[side]   # right side green, left side red
            sh = np.clip(.45 + .6 * (N @ L), .2, 1.1)[:, None]; C = np.clip(base * sh, 0, 255).astype(int); o = np.argsort(T[:, :, 2].mean(1))
            for k in o:
                if vis[k]: d.polygon([(PW * .5 + (T[k, e, 0] - hx) * SC, PH - 28 - T[k, e, 1] * SC) for e in range(3)], tuple(C[k]))
            hd = f(np.array([2.]), np.array([[0, 1.46, 0, 1.]]))[0]; d.text((6, PH - 16), '%.2f %s%s %d' % (q[4], j['sts'][int(q[3])], ['', ' struck', ' ko'][int(q[10])], round(np.degrees(np.arctan2((hd[0] - h[0]) * c + (hd[2] - h[2]) * n, hd[1] - h[1])))) + ' deg', (30, 30, 30)); im.paste(tile, (PW * i, PH * y))
    im.save(sys.argv[1], quality=88)
