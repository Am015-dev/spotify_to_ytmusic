#!/usr/bin/env python3
"""measure.py <folder> <name> [name ...]: numbers of head maps <name>-head-c / -head-n (webp or png, 2048), by region of the face.
Colour = linear mean; spread and detail = log2 of the brightness in bands of 1, 2, 4, 8, 16, 32 points (1 point = .27 mm on the face); slope = the normal map in the same bands; gloss.
Two groups with a '/' between them are compared: measure.py <folder> a b c / A B C  ->  error of each number (used for the fit)."""
import sys, os, numpy as np
from PIL import Image
R = dict(forehead=(.43, .57, .165, .225), temple=(.365, .39, .20, .235), nose=(.487, .513, .285, .335), cheek=(.395, .45, .315, .355), under_eye=(.41, .445, .303, .311), lid=(.415, .445, .262, .268),
         lip_up=(.475, .525, .393, .400), lip_low=(.475, .525, .408, .418), chin=(.48, .52, .436, .45), jaw=(.33, .38, .40, .46), beard=(.42, .58, .48, .54), brow=(.415, .455, .238, .250), ear=(.245, .262, .30, .38), neck=(.34, .66, .60, .64), scalp=(.10, .24, .10, .26))
S = [1, 2, 4, 8, 16, 32]
def load(d, n, k):
    f = next(p for p in (os.path.join(d, '%s-head-%s.%s' % (n, k, e)) for e in ('png', 'webp')) if os.path.exists(p)); return Image.open(f).convert('RGB').crop((400, 150, 1450, 1360))
def bands(a):   # differences of ever wider blurs, by Fourier
    f = np.fft.rfft2(a); r = np.fft.fftfreq(a.shape[0])[:, None] ** 2 + np.fft.rfftfreq(a.shape[1])[None] ** 2; g = [np.ones_like(r)] + [np.exp(-2 * np.pi ** 2 * s * s * r) for s in S]
    return [np.fft.irfft2(f * (p - q), a.shape) for p, q in zip(g, g[1:])]
def numbers(d, n):
    c = (np.asarray(load(d, n, 'c'), np.float32) / 255) ** 2.2; m = np.asarray(load(d, n, 'n'), np.float32) / 255
    b = bands(np.log2(c @ np.float32([.3, .59, .11]) + .002)); sx, sy = bands(m[..., 0] * 2 - 1), bands(m[..., 1] * 2 - 1); o = {}
    for k, (x0, x1, y0, y1) in R.items():
        w = (slice(int(y0 * 2048) - 150, int(y1 * 2048) - 150), slice(max(0, int(x0 * 2048) - 400), int(x1 * 2048) - 400))
        o[k] = np.concatenate([c[w].mean((0, 1)), [x[w].std() for x in b], [np.hypot(x[w], y[w]).mean() for x, y in zip(sx, sy)], [m[w][..., 2].mean()]])
    return o
def show(t, o):
    print('%s\n%-10s %-20s| detail 1 2 4 8 16 32 points          | slope 1 2 4 8 16 32                 | gloss' % (t, 'region', 'colour r g b'))
    for k, v in o.items(): print('%-10s %s | %s | %s | %.2f' % (k, ' '.join('%.3f ' % x for x in v[:3]), ' '.join('%.3f' % x for x in v[3:9]), ' '.join('%.3f' % x for x in v[9:15]), v[15]))
if __name__ == '__main__':
    d, *n = sys.argv[1:]; i = n.index('/') if '/' in n else len(n); a = [numbers(d, x) for x in n[:i]]; b = [numbers(d, x) for x in n[i + 1:]]
    if not b:
        for x, o in zip(n, a): show(x, o)
    for x, p, q in zip(n, a, b):
        print('%s: ours against the reference. colour = distance in stops; detail, slope = ours / reference' % x); T = []
        for k in R:
            u, v = p[k], q[k]; e = np.abs(np.log2((v[:3] + .002) / (u[:3] + .002))).mean(); T.append((e, np.abs(np.log2((v[3:9] + .004) / (u[3:9] + .004))).mean(), np.abs(np.log2((v[9:15] + .004) / (u[9:15] + .004))).mean()))
            print('%-10s colour %.2f | detail %s | slope %s | gloss %+.2f' % (k, e, ' '.join('%5.2f' % r for r in v[3:9] / (u[3:9] + 1e-4)), ' '.join('%5.2f' % r for r in v[9:15] / (u[9:15] + 1e-4)), v[15] - u[15]))
        print('mean error in stops: colour %.2f  detail %.2f  slope %.2f' % tuple(np.mean(T, 0)))
