"""Kai and the man he strikes, side by side from the side, solid, straight out of the bones of qa/foot-bones.js raw=<file>. Nothing is played or drawn by the game; a second.
   python3 qa/foot-pair.py <raw-fists16> <out.png> list                 the seconds of the blows and of the men struck
   python3 qa/foot-pair.py <raw-fists16> <out.png> 5.20,7.33[,..] [gap=.05] [n=12]     a row for each second, first picture .10 s before it. Kai blue (right side dark), the others orange; under each picture the second"""
import sys, json, numpy as np
from PIL import Image, ImageDraw
raw, out, what = sys.argv[1:4]; gap = float(sys.argv[4]) if len(sys.argv) > 4 else .05; N = int(sys.argv[5]) if len(sys.argv) > 5 else 12
J = json.load(open(raw + '.json')); W = 236; a = np.fromfile(raw + '.bin', np.float32).reshape(-1, W); KN, ST = J['kinds'], J['sts']; t = a[:, 4]
if what == 'list':
    pr = {}; 
    for r in a:
        k, s = KN[int(r[2])], ST[int(r[3])]; key = r[1]; tag = s if k == 'kai' and 'punch' in s else ('hit' if k != 'kai' and r[13] < .02 else '') + ('ko' if r[10] > 1 else '')
        if tag and pr.get(key) != tag: print('%.2f %s %s %s x %.2f' % (r[4], k, s, tag, r[5]))
        pr[key] = tag
    sys.exit()
T = [float(x) for x in what.split(',')]; w, H, s = 170, 215, 92; Q = 2; im = Image.new('RGB', (w * N * Q, H * len(T) * Q), 'white'); d = ImageDraw.Draw(im); mir = lambda v: [v[0], v[1], -v[2]]
for j, t0 in enumerate(T):
    c0 = None
    for i in range(N):
        ti = t0 - .10 + i * gap; k = a[np.abs(t - ti).argmin()][0]; R = a[a[:, 0] == k]; R = [*R]; kai = [r for r in R if KN[int(r[2])] == 'kai'][0]; near = sorted((r for r in R if r is not kai and KN[int(r[2])] != 'kai' and not (r[10] > 1 and r[20 + 7] + .95 * r[20 + 5] < .45)), key=lambda r: abs(r[5] - kai[5]))[:1]
        if c0 is None: c0 = (kai[5] + near[0][5]) / 2 if near and abs(near[0][5] - kai[5]) < 2.2 else kai[5] + .4 * np.cos(kai[8])
        for r in near + [kai]:
            G = J['skin'][KN[int(r[2])]]['rig']; O = r[20:].reshape(18, 3, 4); C, Sn = np.cos(r[8]), np.sin(r[8]); me = r is kai
            def p(b, v):
                q = O[b] @ np.array([*v, 1]); return ((i * w + w / 2 + (r[5] + (q[0] * C + q[2] * Sn) * r[9] - c0) * s) * Q, (H * j + H - 20 - (r[6] + q[1] * r[9]) * s) * Q)
            def ln(P, c, th): d.line(P, fill=c, width=int(th * Q), joint='curve'); [d.ellipse([x - th * Q / 2, y - th * Q / 2, x + th * Q / 2, y + th * Q / 2], fill=c) for x, y in P]
            dark, lite, body, hd = ((20, 50, 130), (120, 160, 235), (55, 95, 190), (30, 60, 150)) if me else ((150, 70, 10), (240, 175, 110), (215, 120, 40), (170, 80, 20)); legs = lambda n: (lambda q, b: (ln([p(b, q(G['J'])), p(b + 1, q(G['K'])), p(b + 2, q(G['A']))], lite if n else dark, 9), ln([p(b + 2, q([-.05, .03, G['A'][2]])), p(b + 2, q([.18, .03, G['A'][2]]))], lite if n else dark, 5)))(mir if n else (lambda v: v), 12 if n else 9)
            arm = lambda n: (lambda q, b: ln([p(b, q(G['S'])), p(b + 1, q(G['E'])), p(b + 2, q(G['W'])), p(b + 2, [x + y * .1 for x, y in zip(q(G['W']), q(G['a']))])], lite if n else dark, 6))(mir if n else (lambda v: v), 6 if n else 3)
            far = 0 if (C > 0) != (0 > 1) else 1; f = 1 if C > 0 else 0   # looking right, his left side is the far one
            legs(f); arm(f); ln([p(0, [0, .97, 0]), p(1, G['waist']), p(1, [0, 1.38, 0])], body, 19); ln([p(1, [0, 1.40, 0]), p(2, G['neck'])], body, 9); x, y = p(2, [.02, G['neck'][1] + .13, 0]); d.ellipse([x - 9 * Q, y - 11 * Q, x + 9 * Q, y + 11 * Q], fill=hd); n = p(2, [.13, G['neck'][1] + .11, 0]); d.ellipse([n[0] - 3 * Q, n[1] - 3 * Q, n[0] + 3 * Q, n[1] + 3 * Q], fill=hd); legs(1 - f); arm(1 - f)
        d.text(((i * w + 6) * Q, (H * j + H - 15) * Q), '%.2f%s' % (ti, '  *' if abs(ti - t0) < gap / 2 else ''), fill=0)
    d.line([(0, (H * j + H - 20) * Q), (im.width, (H * j + H - 20) * Q)], fill=(140, 140, 140), width=2)
im.save(out)
