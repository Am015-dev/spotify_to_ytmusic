"""Makes film/street-clip-data.js: whole recorded blows and the whole recorded man who is thrown back, for play() in film/street-rag.js. One recording owns the whole body, legs included.
   python3 qa/clip-data.py <dir>/data/     source of the files and terms as in qa/walk-data.py. Prints for each clip: rows, contact, how long each foot carries"""
import sys, json, importlib
import numpy as np
D = sys.argv[1]; sys.path.insert(0, __file__.rsplit('/', 1)[0] if '/' in __file__ else '.'); sys.argv = ['x', D]; wd = importlib.import_module('walk-data')
LEG = .843; HZ = 30; u = lambda v: v / np.linalg.norm(v, axis=-1, keepdims=True); sm = lambda a, m=7: np.stack([np.convolve(np.pad(a[:, i], m // 2, 'edge'), np.ones(m) / m, 'valid') for i in range(a.shape[1])], 1)
def clip(c, t, a, b, hand=None):   # t = second of the touch, a before it, b after it. x = the way the fist goes, or the way he looks
    P, R = wd.load(c); k = int(t * 120); f = np.arange(k - int(a * 120), k + int(b * 120) + 1, 120 // HZ); hl = P['RightUpLeg'] - P['LeftUpLeg']
    X = (P[hand + 'Hand'] - P['Neck'])[k].copy() if hand else np.cross([0, 1, 0], hl[k - 12:k + 24]).mean(0); X[1] = 0; X = u(X); M = np.stack([X, [0, 1, 0], np.cross(X, [0, 1, 0])]); V = []
    for n in ('Hips', 'Spine1', 'Head'): V += [R[n][f] @ [0, 1, 0], R[n][f] @ [-1, 0, 0]]
    for s in ('Right', 'Left'): V += [u((P[s + j] - P[s + i])[f]) for i, j in (('Arm', 'ForeArm'), ('ForeArm', 'Hand'), ('UpLeg', 'Leg'), ('Leg', 'Foot'))] + [R[s + 'Foot'][f] @ [0, 0, 1]]
    leg = np.linalg.norm(P['RightUpLeg'] - P['RightLeg'], axis=1).mean() + np.linalg.norm(P['RightLeg'] - P['RightFoot'], axis=1).mean(); H = (P['RightUpLeg'] + P['LeftUpLeg']) / 2; o = []; fl = min(np.percentile(P[s + 'ToeBase'][:, 1], 3) for s in ('Right', 'Left')); ank = np.percentile(np.minimum(P['RightFoot'][:, 1], P['LeftFoot'][:, 1]), 3) - fl
    for s in ('Right', 'Left'):
        T = sm(P[s + 'ToeBase']); v = np.linalg.norm(np.gradient(T, axis=0), axis=1) * 120; on = (v < .50) & (T[:, 1] - fl < .09); q = ((T - H) / leg * LEG)[f] @ M.T; o.append((q[:, 0], q[:, 2], np.maximum(0, (T[f, 1] - fl) / leg * LEG), on[f]))
    g = ((H - H[k]) / leg * LEG)[f] @ M.T
    return {'src': c, 'at': t, 'hz': HZ, 'hit': int(round(a * HZ)), 'h': [round(float(v), 3) for v in (H[f, 1] - fl) / (leg + ank)], 'go': [[round(float(v[0]), 3), round(float(v[2]), 3)] for v in g],
            'f': [[round(float(x[i]), 3) if j < 3 else int(x[i]) for q in o for j, x in enumerate(q)] for i in range(len(f))], 'd': [[round(float(q), 3) for v in V for q in M @ v[i]] for i in range(len(f))]}
B = {'c1': clip('13_18', 24.19, .20, .50, 'Right'), 'c2': clip('14_01', 41.21, .20, .40, 'Left'), 'c3': clip('14_01', 44.71, .34, .50, 'Right'), 'h1': clip('17_10', 19.16, .04, .84), 'h2': clip('14_03', 39.52, .04, .76), 'h3': clip('14_03', 42.14, .04, .50)}; B['c2']['stop'] = 12   # his next right begins there
p = __file__.rsplit('qa/', 1)[0] + 'film/street-clip-data.js'
open(p, 'w', encoding='utf8').write('''// Whole recorded blows (c1 right, c2 left, c3 right) and the recorded man thrown back, catching himself in steps (h1, h2, h3), for play() in street-rag.js. Made by qa/clip-data.py, never by hand.
// SOURCE: Carnegie Mellon University motion capture database, mocap.cs.cmu.edu, takes named in src, second of the touch in at. "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217." Free for commercial projects (street-motion-data.js).
// d = directions as in ko() of qa/blow-data.py; h = height of the hip joints, standing = 1; go = way of the hips ahead, to the right (metres); f = right ball of the foot, left: ahead of the hips, to the right, height, 1 = it carries.
Object.assign(window.STREETBLOW=window.STREETBLOW||{},''' + json.dumps(B, separators=(',', ':')) + ');\n')
import os; print(p, os.path.getsize(p))
for n, q in B.items(): print(n, len(q['f']), 'hit', q['hit'], 'R', ''.join(str(r[3]) for r in q['f']), 'L', ''.join(str(r[7]) for r in q['f']), 'h', min(q['h']), max(q['h']), 'go', q['go'][-1])
