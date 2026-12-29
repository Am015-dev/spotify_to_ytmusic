"""Makes film/street-blow-data.js: blows and a fall of recorded people (CMU motion capture database, terms in film/street-motion-data.js) in the words of PO (avenue-street-cast.js).
   python3 qa/blow-data.py <folder with 14_01.bvh 90_18.bvh 90_17.bvh 127_23.bvh 76_11.bvh> ; source of the files as in qa/walk-data.py. Lean, crouch and stance at the contact are pulled half way to the owner's own frames (film/street-keys-men.js)."""
import sys, os, re, json
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); D = sys.argv[1]; sys.argv = ['x', '']
import importlib; wd = importlib.import_module('walk-data'); wd.path = lambda c: D + '/' + c + '.bvh'
LEG = .843; KEYS = json.loads(re.search(r'\{kai:(.*)\}\);', open(H + '/../film/street-keys-men.js', encoding='utf8').read()).group(1)); STEP = 4   # 1/30 s
near = lambda a: (a + np.pi) % (2 * np.pi) - np.pi
def punch(c, t, hand, key, i):
    P, R = wd.load(c); n = len(P['Hips']); k = int(t * 120); v = (P[{'R': 'Right', 'L': 'Left'}[hand] + 'Hand'] - P['Neck'])[k].copy(); v[1] = 0; v /= np.linalg.norm(v); o = wd.chans(c, np.repeat(v[None], n, 0)); Z = np.cross(v, [0, 1, 0]); f = np.arange(k - 16, k + 41, STEP); q = {}
    arm = np.linalg.norm(P['RightArm'] - P['RightForeArm'], axis=1).mean() + np.linalg.norm(P['RightForeArm'] - P['RightHand'], axis=1).mean(); mid = (o['axR'] + o['axL']) / 2
    q['hx'] = -mid * LEG; q['hy'] = o['hh'] * LEG + .02 - .945; q['hp'] = o['hp']; q['yaw'] = near(o['hy']); q['sp'] = o['cp'] - .55 * o['hp']; q['sy'] = near(o['cy'] - o['hy']); q['np'] = o['np'] - .25 * q['sp']; q['ny'] = near(o['ny']) - .45 * q['yaw']; q['fr'] = (o['axR'] - mid) * LEG; q['fl'] = (o['axL'] - mid) * LEG
    for a, S in (('r', 'Right'), ('l', 'Left')):
        d = (P[S + 'Hand'] - P['Neck']) * .54 / arm; q[a + 'x'] = d @ v; q[a + 'y'] = d[:, 1]; q[a + 'z'] = d @ Z
    e = P['RightHand'] - P['RightForeArm']; q['w'] = np.clip(np.arctan2(e[:, 1], e @ v), -.6, 1.5); po = KEYS[key][i]['po']
    q = {a: b[f].copy() for a, b in q.items()}; j = 4; q['np'] = np.clip(q['np'] - q['np'].mean() - .10, -.5, .4); q['ny'] = np.clip(q['ny'], -.7, .7); fade = np.exp(-((np.arange(len(f)) - j) / 5.) ** 2)
    for a in ('hp', 'sp', 'hy'): q[a] += .5 * (po[a] - q[a][j]) * fade
    q['hp'] = np.maximum(q['hp'], .02)
    for a in ('fr', 'fl'): q[a][:] = q[a][j]   # the feet are set down for the blow at once: the game's own steps carry them
    q['sr'] = -o['cr'][f] * .5
    return {'src': c, 'at': t, 'hit': j, 'k': {a: [round(float(x), 3) for x in b] for a, b in q.items()}}
def fall(c, a, b, n=8, T=(0, .12, .25, .38, .50, .62, .75, .95)):   # the same rows as FALL in avenue-street-cast.js: hip height, way, lean of pelvis, chest, head
    P, R = wd.load(c); v = P['Hips'][int(b * 120)] - P['Hips'][int(a * 120)]; hl = P['RightUpLeg'][int(a * 120)] - P['LeftUpLeg'][int(a * 120)]; X = np.cross([0, 1, 0], hl); X[1] = 0; X /= np.linalg.norm(X); o = wd.chans(c, np.repeat(X[None], len(P['Hips']), 0)); f = [min(len(P['Hips']) - 1, int((a + t * (b - a) / .95) * 120)) for t in T]; U = lambda y: np.unwrap(y)
    r = {'h': np.maximum(.15, o['hh'] * LEG + .02), 'x': -(P['Hips'] @ X - P['Hips'][f[0]] @ X) / o['leg'] * LEG, 'p': U(o['hp']), 'c': U(o['cp']), 'n': U(o['np'])}; return {'src': c, 'k': {q: [round(float(x), 3) for x in y[f]] for q, y in r.items()}}
def ko(c, a, b, hz=30):   # the whole body, for the muscles of street-rag.js: per row 18 directions of 3 numbers, x ahead y up z right: up and right of pelvis, chest, head; right then left: upper arm, forearm, thigh, shank, foot ahead; h = height of the hips over the standing height
    P, R = wd.load(c); k0 = int(a * 120); hl = P['RightUpLeg'][k0] - P['LeftUpLeg'][k0]; X = np.cross([0, 1, 0], hl); X[1] = 0; X /= np.linalg.norm(X); M = np.stack([X, [0, 1, 0], np.cross(X, [0, 1, 0])]); f = np.arange(k0, int(b * 120) + 1, 120 // hz); u = lambda v: v / np.linalg.norm(v, axis=1)[:, None]; V = []
    for n in ('Hips', 'Spine1', 'Head'): V += [R[n][f] @ [0, 1, 0], R[n][f] @ [-1, 0, 0]]
    for s in ('Right', 'Left'): V += [u((P[s + j] - P[s + i])[f]) for i, j in (('Arm', 'ForeArm'), ('ForeArm', 'Hand'), ('UpLeg', 'Leg'), ('Leg', 'Foot'))] + [R[s + 'Foot'][f] @ (R[s + 'Foot'][k0].T @ X)]   # the foot is flat at the first row
    fl = min(P['LeftToeBase'][:60, 1].min(), P['RightToeBase'][:60, 1].min()); h = P['Hips'][:, 1] - fl; return {'src': c, 'at': a, 'hz': hz, 'h': [round(float(v), 3) for v in h[f] / h[:60].mean()], 'd': [[round(float(q), 2) for v in V for q in M @ v[i]] for i in range(len(f))]}
def shove(c, a, b, hz=30):   # driven back: the body as in ko(), and f = right foot, left foot: ahead of the hips (metres), 1 = it carries
    K = ko(c, a, b, hz); P, R = wd.load(c); k0 = int(a * 120); hl = P['RightUpLeg'][k0] - P['LeftUpLeg'][k0]; X = np.cross([0, 1, 0], hl); X[1] = 0; X /= np.linalg.norm(X); f = np.arange(k0, int(b * 120) + 1, 120 // hz); leg = np.linalg.norm(P['RightUpLeg'] - P['RightLeg'], axis=1).mean() + np.linalg.norm(P['RightLeg'] - P['RightFoot'], axis=1).mean(); o = []
    for s in ('Right', 'Left'):
        T = P[s + 'ToeBase']; v = np.linalg.norm(np.gradient(T, axis=0), axis=1) * 120; o += [((P[s + 'Foot'] - P['Hips']) @ X / leg * LEG)[f], (np.convolve(v, np.ones(5) / 5, 'same') < .55)[f]]
    K['f'] = [[round(float(o[0][i]), 3), int(o[1][i]), round(float(o[2][i]), 3), int(o[3][i])] for i in range(len(f))]; K['go'] = [round(float((P['Hips'][j] - P['Hips'][k0]) @ X / leg * LEG), 3) for j in f]; return K
B = {'punch1': punch('14_01', 44.71, 'R', 'punch1', 0), 'punch2': punch('14_01', 41.21, 'L', 'punch2', 0), 'punch3': punch('14_01', 13.46, 'R', 'punch3', 1), 'fall': fall('90_18', .60, 1.35), 'ko': ko('90_18', .56, 1.16), 'ko2': ko('90_17', 3.00, 3.54), 'ko3': ko('127_23', .17, .92), 'ram': shove('76_11', 1.78, 3.02)}
p = H + '/../film/street-blow-data.js'
open(p, 'w', encoding='utf8').write('''// Recorded blows and a recorded fall for the people on foot, for avenue-street-cast.js. Made by qa/blow-data.py, never by hand.
// SOURCE: Carnegie Mellon University motion capture database, mocap.cs.cmu.edu, takes named in src, second of the contact in at. "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217." Free for commercial projects (street-motion-data.js).
// punch: k = the words of PO, a value every 1/30 s, hit = the row of the contact; lean and crouch there half way to the owner's frames. fall: backwards, rows as in FALL. ko: the same fall, whole body, for street-rag.js (ko() in blow-data.py says the order); ko2: a foot shoots away under him; ko3: headlong forwards, for who is struck from behind; ram: driven back in large steps (shove()).
window.STREETBLOW=''' + json.dumps(B, separators=(',', ':')) + ';\n'); print(os.path.getsize(p))
for a in ('punch1', 'punch2', 'punch3', 'fall'): print(a, {q: (y[B[a].get('hit', 0) - 4 if 0 else 0], y[B[a].get('hit', 3)], y[-1]) for q, y in B[a]['k'].items()})
print({q: B['fall']['k'][q] for q in B['fall']['k']})
